"""Deterministic Python -> Java / C++ / C lowering for a strict, statically-typeable subset.
Anything outside the subset raises Unsupported (the caller then falls back to pseudocode). The caller EXECUTES the result and
only keeps it when its output equals the Python output, so a translation bug can never reach a student."""
import ast
from pseudo import Unsupported

KW = set('abstract assert boolean break byte case catch char class const continue default do double else enum extends final finally float for goto if implements import instanceof int interface long native new package private protected public return short static strictfp super switch synchronized this throw throws transient try void volatile while true false null auto register signed unsigned template typename namespace using union struct main string vector list map set in out at put lst rep fdiv fmod ipow fmtI fmtB fmtL fmtLL sl has sortedL revL sumL maxL minL cnt'.split())
INT, BOOL, STR, L, LL = 'int', 'bool', 'str', 'L', 'LL'
JT = {INT: 'long', BOOL: 'boolean', STR: 'String', L: 'ArrayList<Long>', LL: 'ArrayList<ArrayList<Long>>', None: 'void'}
CT = {INT: 'long long', BOOL: 'bool', STR: 'string', L: 'vector<long long>', LL: 'vector<vector<long long>>', None: 'void'}
CC = {INT: 'long long', BOOL: 'int', None: 'void'}
HEAD = {'java': 'import java.util.*;\n\npublic class Main {', 'cpp': '#include <bits/stdc++.h>\nusing namespace std;\n', 'c': '#include <stdio.h>\n'}
# helpers that are NOT shown to students; each use is announced in the prompt via NOTES
HIDDEN = {'cpp': {'fmtL': 'string fmtL(const vector<long long>& a) { string s = "["; for (size_t i = 0; i < a.size(); i++) { if (i) s += ", "; s += to_string(a[i]); } return s + "]"; }',
                  'fmtLL': 'string fmtLL(const vector<vector<long long>>& a) { string s = "["; for (size_t i = 0; i < a.size(); i++) { if (i) s += ", "; s += fmtL(a[i]); } return s + "]"; }'}}
NOTES = {'fmtL': 'fmtL(v) returns the vector as text like [1, 2, 3].', 'fmtLL': 'fmtLL(v) returns the nested vector as text like [[1, 2], [3]].'}

def unp(c):
    if c.startswith('(') and c.endswith(')'):
        d = 0
        for i, ch in enumerate(c):
            d += ch == '('; d -= ch == ')'
            if d == 0 and i < len(c) - 1: return c
        return c[1:-1]
    return c

class Tr:
    def __init__(s, lang):
        s.lang = lang; s.vars = {'': {}}; s.funcs = {}; s.scope = ''; s.out = []; s.ind = 1; s.pre = []; s.final = False; s.globals = set(); s.tmp = 0; s.ret = None; s.fdefs = []; s.helpers = set(); s.helpers = set()

    # ---- types
    def key(s, name):
        if s.scope and name in s.globals_decl: return ''
        if s.scope == '' or name in s.vars.get(s.scope, {}): return s.scope
        return '' if name in s.vars[''] else s.scope
    def vtype(s, name): return s.vars.get(s.key(name), {}).get(name)
    def setv(s, name, t):
        if t is None: return
        k = s.key(name); cur = s.vars.setdefault(k, {}).get(name)
        if cur is not None and cur != t: raise Unsupported('type conflict ' + name)
        s.vars[k][name] = t
    def id_(s, n): return n + '_v' if (n in KW or n.startswith('_')) else n

    # ---- expressions: return (code, type)
    def cond(s, n):
        c, t = s.ex(n)
        if t == BOOL: return c
        if t == INT: return f'({c} != 0)'
        raise Unsupported('cond type')
    def ex(s, n):
        t = type(n); L_ = s.lang
        if t is ast.Constant:
            v = n.value
            if isinstance(v, bool): return (('true' if v else 'false'), BOOL)
            if isinstance(v, int): return (f'{v}L' if L_ == 'java' else f'{v}LL' if L_ == 'cpp' else f'{v}LL', INT)
            if isinstance(v, str):
                if L_ == 'c': return ('"' + v.replace('\\', '\\\\').replace('"', '\\"') + '"', STR)
                return ('"' + v.replace('\\', '\\\\').replace('"', '\\"') + '"', STR)
            raise Unsupported('const')
        if t is ast.Name:
            ty = s.vtype(n.id)
            if ty is None and s.final: raise Unsupported('untyped ' + n.id)
            return (s.id_(n.id), ty)
        if t is ast.BinOp:
            a, ta = s.ex(n.left); b, tb = s.ex(n.right); o = n.op
            if isinstance(o, ast.Mult) and ta == L and tb == INT and L_ != 'c' and isinstance(n.left, ast.List) and len(n.left.elts) == 1:
                el = s.ex(n.left.elts[0])[0]
                return ((f'new ArrayList<>(Collections.nCopies((int) {b}, {el}))' if L_ == 'java' else f'vector<long long>({b}, {el})'), L)
            if isinstance(o, ast.Add) and ta == STR and tb == STR and L_ != 'c': return (f'({a} + {b})', STR)
            if isinstance(o, ast.Add) and ta == L and tb == L and L_ != 'c': raise Unsupported('list concat')
            if (ta is None or tb is None) and not s.final: return ('0', INT)
            if ta != INT or tb != INT: raise Unsupported('binop types')
            fm = 'fmod_' if L_ != 'java' else 'fmod'
            m = {ast.Add: '+', ast.Sub: '-', ast.Mult: '*', ast.BitAnd: '&', ast.BitOr: '|', ast.BitXor: '^', ast.LShift: '<<', ast.RShift: '>>'}
            if type(o) in m: return (f'({a} {m[type(o)]} {b})', INT)
            if isinstance(o, ast.FloorDiv): return ((f'Math.floorDiv({a}, {b})' if L_ == 'java' else f'({a} / {b})'), INT)
            if isinstance(o, ast.Mod): return ((f'Math.floorMod({a}, {b})' if L_ == 'java' else f'({a} % {b})'), INT)
            if isinstance(o, ast.Pow):
                if L_ == 'c': raise Unsupported('pow in C')
                return ((f'(long) Math.pow({a}, {b})' if L_ == 'java' else f'(long long) pow({a}, {b})'), INT)
            raise Unsupported('op')
        if t is ast.UnaryOp:
            a, ta = s.ex(n.operand)
            if isinstance(n.op, ast.Not): return (f'(!{s.cond(n.operand)})', BOOL)
            if ta != INT and (ta is not None or s.final): raise Unsupported('unary')
            return ({ast.USub: f'(-{a})', ast.UAdd: a, ast.Invert: f'(~{a})'}[type(n.op)], INT)
        if t is ast.BoolOp:
            return ('(' + (' && ' if isinstance(n.op, ast.And) else ' || ').join(s.cond(v) for v in n.values) + ')', BOOL)
        if t is ast.Compare:
            parts = []; left, tl = s.ex(n.left)
            for op, c in zip(n.ops, n.comparators):
                r, tr = s.ex(c)
                if isinstance(op, (ast.In, ast.NotIn)):
                    if tr != L or tl != INT or L_ == 'c': raise Unsupported('in')
                    parts.append(('' if isinstance(op, ast.In) else '!') + (f'{r}.contains({left})' if L_ == 'java' else f'(find({r}.begin(), {r}.end(), {left}) != {r}.end())'))
                else:
                    sym = {ast.Eq: '==', ast.NotEq: '!=', ast.Lt: '<', ast.LtE: '<=', ast.Gt: '>', ast.GtE: '>='}[type(op)]
                    if tl in (INT, BOOL) and tr in (INT, BOOL) or (tl is None or tr is None) and not s.final: parts.append(f'({left} {sym} {r})')
                    elif tl == STR and tr == STR and sym in ('==', '!=') and L_ != 'c':
                        parts.append(f'{"!" if sym == "!=" else ""}{left}.equals({r})' if L_ == 'java' else f'({left} {sym} {r})')
                    else: raise Unsupported('compare types')
                left, tl = r, tr
            return (parts[0] if len(parts) == 1 else '(' + ' && '.join(parts) + ')', BOOL)
        if t is ast.IfExp:
            c = s.cond(n.test); a, ta = s.ex(n.body); b, tb = s.ex(n.orelse)
            if ta != tb and s.final: raise Unsupported('ifexp')
            return (f'({c} ? {a} : {b})', ta)
        if t is ast.List:
            if L_ == 'c': raise Unsupported('list in C')
            if not n.elts: return ('LIST_EMPTY', None)
            items = [s.ex(x) for x in n.elts]; tys = {i[1] for i in items}
            if tys == {INT}:
                return ((('new ArrayList<>(List.of(' if L_ == 'java' else 'vector<long long>{') + ', '.join(i[0] for i in items) + ('))' if L_ == 'java' else '}')), L)
            if tys == {L}: return ((('new ArrayList<>(List.of(' if L_ == 'java' else 'vector<vector<long long>>{') + ', '.join(i[0] for i in items) + ('))' if L_ == 'java' else '}')), LL)
            if not s.final: return ('LIST_EMPTY', None)
            raise Unsupported('list elts')
        if t is ast.Subscript:
            a, ta = s.ex(n.value)
            if isinstance(n.slice, ast.Slice):
                raise Unsupported('slice')
                sl = n.slice
                lo, hi = (s.ex(sl.lower)[0] if sl.lower else '0'), (s.ex(sl.upper)[0] if sl.upper else '0')
                b = 'true' if L_ == 'java' else 'true'
                return (f'sl({a}, {lo}, {hi}, {"true" if sl.lower else "false"}, {"true" if sl.upper else "false"})', L)
            i, ti = s.ex(n.slice)
            if ti not in (INT, None): raise Unsupported('index')
            if L_ == 'c': raise Unsupported('C subscript')
            if isinstance(n.slice, ast.UnaryOp) and isinstance(n.slice.op, ast.USub) and isinstance(n.slice.operand, ast.Constant): idx = f'{a}.size() - {n.slice.operand.value}'
            elif isinstance(n.slice, (ast.Name, ast.Constant)): idx = i
            else: idx = f'({i})'
            if L_ == 'java' and not (isinstance(n.slice, ast.UnaryOp)): idx = f'(int) {idx}' if not isinstance(n.slice, ast.Constant) else idx.rstrip('L')
            if L_ == 'java' and isinstance(n.slice, ast.UnaryOp): idx = f'{a}.size() - {n.slice.operand.value}'
            if ta == L: return ((f'{a}.get({idx})' if L_ == 'java' else f'{a}[{idx}]'), INT)
            if ta == LL: return ((f'{a}.get({idx})' if L_ == 'java' else f'{a}[{idx}]'), L)
            if ta is None and not s.final: return ('0', None)
            raise Unsupported('subscript')
        if t is ast.Call:
            f = n.func
            if isinstance(f, ast.Name):
                nm = f.id
                if n.keywords and nm != 'print': raise Unsupported('kw')
                if nm == 'len':
                    a, ta = s.ex(n.args[0])
                    if ta in (L, LL): return (f'{a}.size()' if L_ == 'java' else f'(int) {a}.size()', INT)
                    if ta == STR and L_ == 'java': return (f'{a}.length()', INT)
                    if ta is None and not s.final: return ('0', INT)
                    raise Unsupported('len')
                if nm in ('sum', 'max', 'min', 'abs', 'sorted', 'reversed') or nm in s.funcs or nm in ('int', 'bool'):
                    args = [s.ex(x) for x in n.args]
                    if nm == 'abs': return ((f'Math.abs({args[0][0]})' if L_ == 'java' else f'abs({args[0][0]})' if L_ == 'cpp' else f'({args[0][0]} < 0 ? -{args[0][0]} : {args[0][0]})'), INT)
                    if nm in ('max', 'min'):
                        if len(args) == 1 and args[0][1] == L and L_ != 'c': return ((f'Collections.{nm}({args[0][0]})' if L_ == 'java' else f'*{nm}_element({args[0][0]}.begin(), {args[0][0]}.end())'), INT)
                        if len(args) >= 2 and all(a[1] in (INT, None) for a in args):
                            if L_ == 'c':
                                if len(args) != 2 or not all(x[0].replace('_', 'a').isalnum() for x in args): raise Unsupported('C maxmin')
                                return (f'({args[0][0]} {">" if nm == "max" else "<"} {args[1][0]} ? {args[0][0]} : {args[1][0]})', INT)
                            fn = {'java': f'Math.{nm}', 'cpp': f'{nm}<long long>'}[L_]
                            code = args[0][0]
                            for a in args[1:]: code = f'{fn}({code}, {a[0]})'
                            return (code, INT)
                        raise Unsupported('maxmin')
                    if nm == 'sum' and len(args) == 1 and args[0][1] == L and L_ != 'c': return ((f'{args[0][0]}.stream().mapToLong(Long::longValue).sum()' if L_ == 'java' else f'accumulate({args[0][0]}.begin(), {args[0][0]}.end(), 0LL)'), INT)
                    if nm == 'reversed' : raise Unsupported('reversed')
                    if nm in s.funcs:
                        fd = s.funcs[nm]
                        if len(args) != len(fd['params']): raise Unsupported('arity')
                        for p, (c_, t_) in zip(fd['params'], args):
                            if t_ is not None: s.setv_in(nm, p, t_)
                        return (f'{nm}_f(' + ', '.join(a[0] for a in args) + ')', fd.get('ret'))
                    raise Unsupported('call ' + nm)
                raise Unsupported('call ' + nm)
            if isinstance(f, ast.Attribute) and L_ != 'c':
                a, ta = s.ex(f.value); m = f.attr
                if ta in (L, LL) and m == 'pop' and not n.args:
                    pre = f'at({a}, -1)'
                    s.pre.append(f'{a}.remove({a}.size() - 1);' if L_ == 'java' else f'{a}.pop_back();')
                    raise Unsupported('pop expr')
                if ta == L and m == 'count' and len(n.args) == 1: return ((f'Collections.frequency({a}, {s.ex(n.args[0])[0]})' if L_ == 'java' else f'count({a}.begin(), {a}.end(), {s.ex(n.args[0])[0]})'), INT)
            raise Unsupported('call attr')
        raise Unsupported(t.__name__)

    def setv_in(s, fn, p, t):
        cur = s.vars.setdefault(fn, {}).get(p)
        if cur is not None and cur != t: raise Unsupported('param conflict')
        s.vars[fn][p] = t

    # ---- statements
    def w(s, x): s.out.append('  ' * s.ind + x)
    def flush_pre(s):
        pass
    def decl_default(s, t):
        L_ = s.lang
        if t == INT: return '0'
        if t == BOOL: return 'false'
        if t == STR: return '""'
        if L_ == 'java': return f'new {JT[t]}()'
        return None
    def tyname(s, t): return {'java': JT, 'cpp': CT, 'c': CC}[s.lang][t]
    def decls(s, scope, skip=()):
        for name, t in s.vars.get(scope, {}).items():
            if name in skip: continue
            if t is None: raise Unsupported('untyped var ' + name)
            if t in (L, LL, STR) and s.lang == 'c': raise Unsupported('C types')
            d = s.decl_default(t)
            pre = 'static ' if (s.lang == 'java' and scope == '') else ''
            s.w(f'{pre}{s.tyname(t)} {s.id_(name)}' + (f' = {d}' if d else '') + ';')

    def assign_to(s, target, code, t):
        if isinstance(target, ast.Name):
            nm = target.id
            if code == 'LIST_EMPTY':
                vt = s.vtype(nm)
                if vt is None and s.final: raise Unsupported('empty list type')
                code = {'java': f'new {JT.get(vt)}()', 'cpp': f'{CT.get(vt)}()'}.get(s.lang, '')
                if vt is None: return
            else: s.setv(nm, t)
            s.w(f'{s.id_(nm)} = {unp(code)};')
        elif isinstance(target, ast.Subscript):
            a, ta = s.ex(target.value); i, _ = s.ex(target.slice)
            if ta not in (L, LL) or s.lang == 'c': raise Unsupported('store')
            idx = f'(int) {i}' if s.lang == 'java' and not isinstance(target.slice, ast.Constant) else (i.rstrip('L') if s.lang == 'java' else i)
            if isinstance(target.slice, ast.UnaryOp): idx = f'{a}.size() - {target.slice.operand.value}'
            s.w(f'{a}.set({idx}, {code});' if s.lang == 'java' else f'{a}[{idx}] = {code};')
        else: raise Unsupported('target')

    def block(s, body):
        s.ind += 1
        for st in body: s.stmt(st)
        s.ind -= 1

    def stmt(s, n):
        t = type(n); L_ = s.lang
        if t is ast.Assign:
            if len(n.targets) != 1: raise Unsupported('chain')
            tg = n.targets[0]
            if isinstance(tg, ast.Tuple):
                if not isinstance(n.value, ast.Tuple) or len(tg.elts) != len(n.value.elts) or any(not isinstance(x, ast.Name) for x in tg.elts): raise Unsupported('tuple assign')
                tmps = []
                for k, v in enumerate(n.value.elts):
                    c, ty = s.ex(v); s.tmp += 1; nm = f'tmp{s.tmp}_t'
                    if ty != INT and (ty is not None or s.final): raise Unsupported('tuple types')
                    s.w(f'{s.tyname(INT)} {nm} = {c};'); tmps.append((nm, ty))
                for x, (nm, ty) in zip(tg.elts, tmps): s.setv(x.id, ty); s.w(f'{s.id_(x.id)} = {nm};')
                return
            if isinstance(n.value, ast.ListComp): return s.listcomp(tg, n.value)
            c, ty = s.ex(n.value); s.assign_to(tg, c, ty)
        elif t is ast.AugAssign:
            tg = n.target; v = ast.BinOp(left=tg if not isinstance(tg, ast.Subscript) else tg, op=n.op, right=n.value)
            if isinstance(tg, ast.Name) and type(n.op) in (ast.Add, ast.Sub, ast.Mult):
                c2, ty2 = s.ex(n.value)
                if ty2 == INT or (ty2 is None and not s.final):
                    s.setv(tg.id, INT); s.w(f'{s.id_(tg.id)} {({ast.Add: "+", ast.Sub: "-", ast.Mult: "*"})[type(n.op)]}= {unp(c2)};'); return
            c, ty = s.ex(v); s.assign_to(tg, c, ty)
        elif t is ast.Expr:
            v = n.value
            if isinstance(v, ast.Constant): return
            if isinstance(v, ast.Call) and isinstance(v.func, ast.Name) and v.func.id == 'print': return s.print_(v)
            if isinstance(v, ast.Call) and isinstance(v.func, ast.Attribute) and L_ != 'c':
                a, ta = s.ex(v.func.value); m = v.func.attr
                if ta in (L, LL) and m == 'append' and len(v.args) == 1:
                    c, ty = s.ex(v.args[0])
                    if ta == L and ty not in (INT, None) or ta == LL and ty not in (L, None): raise Unsupported('append type')
                    if ta is None: raise Unsupported('append untyped')
                    s.w(f'{a}.add({c});' if L_ == 'java' else f'{a}.push_back({c});'); return
                if ta in (L, LL) and m == 'pop' and not v.args:
                    s.w(f'{a}.remove({a}.size() - 1);' if L_ == 'java' else f'{a}.pop_back();'); return
                if ta == L and m == 'sort' and not v.args and not v.keywords:
                    s.w(f'Collections.sort({a});' if L_ == 'java' else f'sort({a}.begin(), {a}.end());'); return
                if ta == L and m == 'reverse' and not v.args:
                    s.w(f'Collections.reverse({a});' if L_ == 'java' else f'reverse({a}.begin(), {a}.end());'); return
                raise Unsupported('method ' + m)
            c, ty = s.ex(v); s.w(f'{c};')
        elif t is ast.If:
            s.w(f'if ({unp(s.cond(n.test))}) {{'); s.block(n.body)
            o = n.orelse
            while len(o) == 1 and isinstance(o[0], ast.If):
                s.w(f'}} else if ({unp(s.cond(o[0].test))}) {{'); s.block(o[0].body); o = o[0].orelse
            if o: s.w('} else {'); s.block(o)
            s.w('}')
        elif t is ast.While:
            if n.orelse: raise Unsupported('while-else')
            s.w(f'while ({unp(s.cond(n.test))}) {{'); s.block(n.body); s.w('}')
        elif t is ast.For:
            if n.orelse or not isinstance(n.target, ast.Name): raise Unsupported('for form')
            tv = s.id_(n.target.id); it = n.iter
            if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'range' and not it.keywords and 1 <= len(it.args) <= 3:
                a = [s.ex(x) for x in it.args]
                if any(x[1] not in (INT, None) for x in a): raise Unsupported('range types')
                s.setv(n.target.id, INT)
                lo, hi, st = ('0', a[0][0], '1') if len(a) == 1 else (a[0][0], a[1][0], a[2][0] if len(a) == 3 else '1')
                if len(a) == 3:
                    if not isinstance(it.args[2], (ast.Constant, ast.UnaryOp)): raise Unsupported('dynamic step')
                    neg = (isinstance(it.args[2], ast.UnaryOp)) or it.args[2].value < 0
                    s.tmp += 1; hv = f'hi{s.tmp}_t'
                    s.w(f'{s.tyname(INT)} {hv} = {hi};')
                    s.w(f'for ({tv} = {lo}; {tv} {">" if neg else "<"} {hv}; {tv} += {st}) {{')
                else:
                    s.tmp += 1; hv = f'hi{s.tmp}_t'
                    s.w(f'{s.tyname(INT)} {hv} = {hi};')
                    s.w(f'for ({tv} = {lo}; {tv} < {hv}; {tv}++) {{')
                s.block(n.body); s.w('}')
            else:
                if L_ == 'c': raise Unsupported('C for-each')
                a, ta = s.ex(it)
                if ta not in (L, LL): raise Unsupported('iter type')
                s.setv(n.target.id, INT if ta == L else L)
                s.tmp += 1; iv = f'i{s.tmp}_t'
                s.w(f'for (int {iv} = 0; {iv} < (int) {a}.size(); {iv}++) {{')
                s.ind += 1; s.w(f'{tv} = {a}.get({iv});' if L_ == 'java' else f'{tv} = {a}[{iv}];'); s.ind -= 1
                s.block(n.body); s.w('}')
        elif t is ast.Break: s.w('break;')
        elif t is ast.Continue: s.w('continue;')
        elif t is ast.Pass: pass
        elif t is ast.Global: pass
        elif t is ast.Return:
            if n.value is None: s.w('return;'); return
            c, ty = s.ex(n.value)
            if ty is not None: s.ret_types.add(ty)
            s.w(f'return {unp(c)};')
        else: raise Unsupported(t.__name__)

    def listcomp(s, tg, lc):
        if s.lang == 'c' or len(lc.generators) != 1: raise Unsupported('listcomp')
        g = lc.generators[0]
        if not isinstance(g.target, ast.Name): raise Unsupported('lc target')
        # [elt for v in range/list (if cond)] lowered to a loop appending into the target
        elt_c, elt_t = None, None
        s.tmp += 1; acc = f'acc{s.tmp}_t'
        # type of result is inferred from element
        s.setv(g.target.id, INT)
        elt_c, elt_t = s.ex(lc.elt)
        if elt_t is None and not s.final: elt_t = INT
        if elt_t == INT: rt, ac_t = L, JT[L] if s.lang == 'java' else CT[L]
        elif elt_t == L: rt, ac_t = LL, JT[LL] if s.lang == 'java' else CT[LL]
        else: raise Unsupported('lc elt type')
        new = f'new {ac_t}()' if s.lang == 'java' else f'{ac_t}()'
        s.w(f'{ac_t} {acc} = {new};')
        body = ast.If(test=ast.BoolOp(op=ast.And(), values=g.ifs) if len(g.ifs) > 1 else g.ifs[0], body=[], orelse=[]) if g.ifs else None
        loop = ast.For(target=g.target, iter=g.iter, body=[ast.Pass()], orelse=[])
        # emit the loop manually so the append statement can use the already-typed element expression
        s.out.append('\x00')  # marker replaced below
        start = len(s.out) - 1
        s.stmt(loop)
        # find the loop header (last line before closing) and inject the append
        close = len(s.out) - 1  # the closing brace of the for
        inner = '  ' * (s.ind + 1)
        add = f'{acc}.add({elt_c});' if s.lang == 'java' else f'{acc}.push_back({elt_c});'
        if g.ifs: add = f'if ({s.cond(body.test)}) {{ {add} }}'
        s.out.insert(close, inner + add)
        del s.out[start]
        s.assign_to(tg, acc, rt)

    def print_(s, call):
        end = '\\n'; L_ = s.lang
        for k in call.keywords:
            if k.arg == 'end' and isinstance(k.value, ast.Constant): end = k.value.value.replace('\n', '\\n')
            else: raise Unsupported('print kw')
        parts = []
        for a in call.args:
            if isinstance(a, ast.Tuple): raise Unsupported('tuple print')
            c, ty = s.ex(a)
            if L_ == 'c':
                if ty == STR and isinstance(a, ast.Constant): parts.append(('s', c))
                elif ty == INT: parts.append(('d', c))
                elif ty == BOOL: parts.append(('b', c))
                else: raise Unsupported('C print type')
            else:
                if ty == BOOL: parts.append(('x', f'({c} ? "True" : "False")'))
                elif ty in (L, LL) and L_ == 'cpp': s.helpers.add('fmtL' if ty == L else 'fmtLL'); parts.append(('x', f'{"fmtL" if ty == L else "fmtLL"}({c})'))
                elif ty == STR: parts.append(('x', c))
                elif L_ == 'cpp': parts.append(('x', c))
                else: parts.append(('x', c))
                if ty is None and s.final: raise Unsupported('print untyped')
        if L_ == 'c':
            fmt = ' '.join('%lld' if k == 'd' else '%s' for k, _ in parts) + end
            args = ', '.join((f'(long long)({c})' if k == 'd' else f'({c}) ? "True" : "False"' if k == 'b' else c) for k, c in parts)
            s.w(f'printf("{fmt}"' + (f', {args}' if parts else '') + ');')
        else:
            if L_ == 'java':
                expr = ' + " " + '.join(c if i else (c if all(not k for k in []) else c) for i, (_, c) in enumerate(parts)) if parts else '""'
                if parts and not any(c.startswith('"') for _, c in parts[:1]) : expr = '"" + ' + expr
                s.w(f'System.out.print({expr} + "{end}");' if end != '\\n' else f'System.out.println({expr});')
            else:
                expr = ' << " " << '.join(c for _, c in parts) if parts else '""'
                s.w(f'cout << {expr} << "{end}";')

    # ---- program
    def run(s, tree):
        L_ = s.lang
        s.globals_decl = set()
        s.ret_types = set()
        for final in (False, False, True):
            s.final = final; s.out = []; s.tmp = 0
            s.fdefs = []
            main_stmts = []
            s.funcs = {}
            for n in tree.body:
                if isinstance(n, ast.FunctionDef):
                    if n.args.defaults or n.args.vararg or n.args.kwarg or n.decorator_list: raise Unsupported('fn args')
                    s.funcs[n.name] = {'params': [a.arg for a in n.args.args], 'node': n, 'ret': s.vars.get('__ret', {}).get(n.name)}
                elif isinstance(n, (ast.Import, ast.ImportFrom)): raise Unsupported('import')
                elif isinstance(n, ast.ClassDef): raise Unsupported('class')
                else: main_stmts.append(n)
            body_out = []
            fn_out = []
            for name, fd in s.funcs.items():
                n = fd['node']; s.scope = name; s.ret_types = set()
                s.globals_decl = {x for st in ast.walk(n) if isinstance(st, ast.Global) for x in st.names}
                s.vars.setdefault(name, {})
                for p in fd['params']: s.vars[name].setdefault(p, None)
                s.out = []; s.ind = 1
                for st in n.body: s.stmt(st)
                body = s.out
                if len(s.ret_types) > 1: raise Unsupported('mixed returns')
                rt = next(iter(s.ret_types), None)
                s.vars.setdefault('__ret', {})[name] = rt; fd['ret'] = rt
                pt = [s.vars[name].get(p) for p in fd['params']]
                if final and (any(t is None for t in pt)): raise Unsupported('param untyped')
                s.out = []; s.ind = 1; s.decls(name, skip=set(fd['params'])); dec = s.out
                sig = ', '.join(f'{s.tyname(t)} {s.id_(p)}' for t, p in zip(pt, fd['params'])) if final else ''
                rtn = s.tyname(rt) if final else ''
                prefix = 'static ' if s.lang == 'java' else ''
                fn_out.append(f'{prefix}{rtn} {name}_f({sig}) {{' if final else '')
                fn_out += dec + body
                if final and rt is not None: fn_out.append('  ' + {'java': 'throw new RuntimeException();', 'cpp': 'return {};', 'c': 'return 0;'}[s.lang] if False else '')
                fn_out.append('}')
            s.scope = ''; s.globals_decl = set(); s.out = []; s.ind = 1
            for st in main_stmts: s.stmt(st)
            main_out = s.out
        s.out = []; s.ind = 0 if s.lang != 'java' else 1
        if s.funcs:
            s.decls(''); glob = s.out
        else:
            glob = []; s.ind = 1; s.decls(''); main_out = s.out + main_out
            if L_ == 'java': main_out = [x.replace('static ', '', 1) for x in main_out]
        body = glob + fn_out
        mh = {'java': 'public static void main(String[] args) {', 'cpp': 'int main() {', 'c': 'int main(void) {'}[L_]
        body = body + [mh] + main_out + (['}', '}'] if L_ == 'java' else ['}'])
        hidden = [HIDDEN['cpp'][h] for h in ('fmtL', 'fmtLL') if h in s.helpers] if L_ == 'cpp' else []
        notes = [NOTES[h] for h in ('fmtL', 'fmtLL') if h in s.helpers]
        display = HEAD[L_] + '\n' + '\n'.join(b for b in body if b.strip() != '')
        full = HEAD[L_] + '\n' + '\n'.join(hidden + [b for b in body if b.strip() != ''])
        return {'display': display + '\n', 'full': full + '\n', 'notes': notes}

def lower(code, lang):
    t = Tr(lang)
    return t.run(ast.parse(code))
