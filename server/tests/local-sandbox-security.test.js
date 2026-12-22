process.env.NODE_ENV = 'test';
const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const { runCodeDirect, getExecutionEngine } = require('../src/shared/services/judgeService');
const { closeJudgeQueue } = require('../src/shared/services/judgeQueue');
const { SUBMISSION_STATUS } = require('../src/shared/utils/constants');

after(async () => {
  await closeJudgeQueue(true);
});

const LANG_PROGRAMS = {
  python: {
    ok: 'print(int(input()) * 2)',
    wrong: 'print(999)',
    compileErr: 'def broken(:\n  pass',
    runtimeErr: 'raise ZeroDivisionError("boom")',
    infiniteLoop: 'while True:\n  pass',
    excessiveOutput: 'while True:\n  print("A" * 4096)',
    forkBomb: 'import os\nfor _ in range(100):\n  try:\n    os.fork()\n  except Exception:\n    break',
    readHostEnv: 'import os\nprint(open("/etc/shadow").read() if os.path.exists("/etc/shadow") else "NO_SHADOW")',
    netTest: 'import socket\ns=socket.socket()\ns.settimeout(1)\ns.connect(("1.1.1.1", 80))',
    envLeak: 'import os\nprint(os.environ.get("JWT_SECRET", "CLEAN"))\nprint(os.environ.get("MONGODB_URI", "CLEAN"))',
  },
  cpp: {
    ok: '#include <iostream>\nusing namespace std;\nint main(){ int x; cin >> x; cout << x * 2 << endl; return 0; }',
    compileErr: 'int main() { missing_semicolon }',
    runtimeErr: 'int main() { int *p = nullptr; return *p; }',
    infiniteLoop: 'int main() { while(1){} return 0; }',
  },
  c: {
    ok: '#include <stdio.h>\nint main(){ int x; scanf("%d", &x); printf("%d\\n", x * 2); return 0; }',
    compileErr: 'int main() { bad syntax }',
    runtimeErr: 'int main() { return 1 / 0; }',
    infiniteLoop: 'int main() { while(1){} return 0; }',
  },
  java: {
    ok: 'import java.util.*;\npublic class Solution { public static void main(String[] args) { Scanner sc = new Scanner(System.in); System.out.println(sc.nextInt() * 2); } }',
    compileErr: 'public class Solution { bad }',
    runtimeErr: 'public class Solution { public static void main(String[] args) { throw new RuntimeException("boom"); } }',
    infiniteLoop: 'public class Solution { public static void main(String[] args) { while(true){} } }',
  },
};

test('execution engine reports local_sandbox when bwrap is active', async () => {
  const engine = await getExecutionEngine();
  assert.equal(engine, 'local_sandbox');
});

for (const lang of ['python', 'cpp', 'c', 'java']) {
  test(`${lang}: correct, compile error, runtime error, and infinite loop TLE`, async () => {
    const t0 = Date.now();
    const okRes = await runCodeDirect(LANG_PROGRAMS[lang].ok, lang, '21', 3000);
    const totalMs = Date.now() - t0;
    assert.equal(okRes.status, SUBMISSION_STATUS.ACCEPTED);
    assert.equal(okRes.stdout.trim(), '42');
    console.log(`[BENCH ${lang}] compile=${okRes.compileTimeMs}ms exec=${okRes.executionTimeMs}ms total=${totalMs}ms`);

    const ceRes = await runCodeDirect(LANG_PROGRAMS[lang].compileErr, lang, '21', 3000);
    assert.equal(ceRes.status, lang === 'python' ? SUBMISSION_STATUS.RUNTIME_ERROR : SUBMISSION_STATUS.COMPILE_ERROR);

    const reRes = await runCodeDirect(LANG_PROGRAMS[lang].runtimeErr, lang, '21', 3000);
    assert.equal(reRes.status, SUBMISSION_STATUS.RUNTIME_ERROR);

    const tleRes = await runCodeDirect(LANG_PROGRAMS[lang].infiniteLoop, lang, '21', 1000);
    assert.equal(tleRes.status, SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED);
  });
}

test('sandbox blocks host filesystem, network, env secrets, excessive output, fork bombs, and oversized source', async () => {
  const fsRes = await runCodeDirect(LANG_PROGRAMS.python.readHostEnv, 'python', '', 2000);
  assert.equal(fsRes.status, SUBMISSION_STATUS.ACCEPTED);
  assert.equal(fsRes.stdout.trim(), 'NO_SHADOW');

  const netRes = await runCodeDirect(LANG_PROGRAMS.python.netTest, 'python', '', 2000);
  assert.equal(netRes.status, SUBMISSION_STATUS.RUNTIME_ERROR);

  const envRes = await runCodeDirect(LANG_PROGRAMS.python.envLeak, 'python', '', 2000);
  assert.equal(envRes.status, SUBMISSION_STATUS.ACCEPTED);
  assert.deepEqual(envRes.stdout.trim().split('\n'), ['CLEAN', 'CLEAN']);

  const outRes = await runCodeDirect(LANG_PROGRAMS.python.excessiveOutput, 'python', '', 3000);
  assert.ok(outRes.stdout.length <= 256 * 1024 + 50);

  const forkRes = await runCodeDirect(LANG_PROGRAMS.python.forkBomb, 'python', '', 2000);
  assert.ok([SUBMISSION_STATUS.ACCEPTED, SUBMISSION_STATUS.RUNTIME_ERROR, SUBMISSION_STATUS.TIME_LIMIT_EXCEEDED].includes(forkRes.status));

  await assert.rejects(
    () => runCodeDirect('x = "' + 'a'.repeat(70 * 1024) + '"', 'python', '', 2000),
    { statusCode: 400 }
  );
});
