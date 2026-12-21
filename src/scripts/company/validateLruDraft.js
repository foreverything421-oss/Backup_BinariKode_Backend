#!/usr/bin/env node
// Offline 4-language and oracle validation. Does not connect to any service.
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const crypto=require('node:crypto');
const {spawnSync}=require('node:child_process');
const {draft,scenarios,bruteOracle,fastOracle}=require('./drafts/lruCache.v1');

const work=fs.mkdtempSync(path.join(os.tmpdir(),'binarikode-lru-'));
const audit=path.join(__dirname,'../../../.local/company-audit/lru-validation.json');
const run=(command,args,input='',timeout=30000)=>{
  const r=spawnSync(command,args,{cwd:work,input,encoding:'utf8',timeout,maxBuffer:16*1024*1024});
  if(r.error||r.status!==0)throw Error(`${command} failed: ${(r.error?.message||r.stderr||'').slice(0,500)}`);
  return r.stdout;
};
function compile(language,source,starter=false){
  const dir=path.join(work,`${language}-${starter?'starter':'solution'}`);fs.mkdirSync(dir);
  const name=language==='java'?'Solution.java':language==='cpp'?'Solution.cpp':language==='c'?'Solution.c':'Solution.py';
  const file=path.join(dir,name);fs.writeFileSync(file,source);
  if(language==='java')run('javac',['--release','21',file]);
  if(language==='cpp')run('g++',['-std=c++17','-O2',file,'-o',path.join(dir,'solution')]);
  if(language==='c')run('gcc',['-std=c11','-O2',file,'-o',path.join(dir,'solution')]);
  if(language==='python')run('python3',['-m','py_compile',file]);
  return language==='java'?['java',['-cp',dir,'Solution']]:language==='python'?['python3',[file]]:[path.join(dir,'solution'),[]];
}
function wrongOracle(capacity,operations,mode){
  const cache=new Map(),out=[];
  for(const [op,key,value] of operations){
    if(op==='GET'){
      if(!cache.has(key))out.push('-1');
      else{const v=cache.get(key);out.push(String(v));if(mode!=='get-no-refresh'){cache.delete(key);cache.set(key,v);}}
    }else{
      if(mode==='put-no-refresh'&&cache.has(key)){cache.set(key,value);continue;}
      cache.delete(key);cache.set(key,value);
      if(cache.size>capacity)cache.delete(mode==='evict-most-recent'?[...cache.keys()].at(-2):cache.keys().next().value);
    }
  }
  return out.join('\n')+(out.length?'\n':'');
}
try{
  for(const [capacity,ops] of scenarios.slice(0,-2)){
    if(bruteOracle(capacity,ops)!==fastOracle(capacity,ops))throw Error('Independent oracles disagree');
  }
  const mutationResults={};
  for(const mode of ['get-no-refresh','put-no-refresh','evict-most-recent']){
    mutationResults[mode]=scenarios.some(([cap,ops],i)=>wrongOracle(cap,ops,mode)!==draft.testCases[i].expectedOutput);
    if(!mutationResults[mode])throw Error(`Mutant survived: ${mode}`);
  }
  const languageResults={};
  for(const language of ['python','java','cpp','c']){
    const [command,args]=compile(language,draft.referenceSolutions[language]);
    const [starterCommand,starterArgs]=compile(language,draft.starterCode[language],true);
    run(starterCommand,starterArgs,draft.testCases[0].input);
    for(let i=0;i<draft.testCases.length;i++){
      const actual=run(command,args,draft.testCases[i].input,i===draft.testCases.length-1?60000:30000);
      if(actual.trimEnd()!==draft.testCases[i].expectedOutput.trimEnd())throw Error(`${language} case ${i+1} mismatch`);
    }
    languageResults[language]={casesPassed:draft.testCases.length,starterCompiles:true};
  }
  const result={draftId:draft.masterQuestionId,status:'local_reference_and_starter_validated',
    testCases:draft.testCases.length,publicCases:draft.testCases.filter(x=>!x.isHidden).length,
    hiddenCases:draft.testCases.filter(x=>x.isHidden).length,
    maxOperations:Math.max(...scenarios.map(x=>x[1].length)),languageResults,mutationResults,
    testSuiteSha256:crypto.createHash('sha256').update(JSON.stringify(draft.testCases)).digest('hex')};
  fs.mkdirSync(path.dirname(audit),{recursive:true});fs.writeFileSync(audit,JSON.stringify(result,null,2)+'\n',{mode:0o600});
  console.log(JSON.stringify(result));
}finally{fs.rmSync(work,{recursive:true,force:true});}
