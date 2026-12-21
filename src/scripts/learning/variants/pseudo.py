"""Deterministic Python -> language-neutral pseudocode renderer (pure AST walk, no guessing).
Raises Unsupported for constructs it cannot render faithfully."""
import ast

class Unsupported(Exception): pass

OPS = {ast.Add:'+',ast.Sub:'-',ast.Mult:'*',ast.Mod:'mod',ast.Pow:'^',ast.BitAnd:'AND',ast.BitOr:'OR',ast.BitXor:'XOR',ast.LShift:'<<',ast.RShift:'>>'}
CMP = {ast.Eq:'=',ast.NotEq:'≠',ast.Lt:'<',ast.LtE:'≤',ast.Gt:'>',ast.GtE:'≥',ast.In:'IN',ast.NotIn:'NOT IN',ast.Is:'IS',ast.IsNot:'IS NOT'}
FN = {'len':'length','sorted':'sorted','print':'PRINT','abs':'abs','sum':'sum','max':'max','min':'min','range':'range','int':'toInteger','str':'toString',
      'list':'list','set':'set','reversed':'reversed','enumerate':'enumerate','zip':'zip','bool':'toBoolean','pow':'power','divmod':'divmod'}
METH = {'append':'append','pop':'pop','add':'add','sort':'sort','reverse':'reverse','extend':'extend','insert':'insert','count':'count','get':'get','items':'entries','keys':'keys','values':'values','remove':'remove','index':'indexOf','join':'join','split':'split'}

def e(n):
    t = type(n)
    if t is ast.Constant:
        v = n.value
        if v is True: return 'true'
        if v is False: return 'false'
        if v is None: return 'null'
        if isinstance(v, str): return '"' + v.replace('"','\\"').replace('\n','\\n') + '"'
        return repr(v)
    if t is ast.Name: return n.id
    if t is ast.BinOp:
        if isinstance(n.op, ast.FloorDiv): return f'floor({e(n.left)} / {e(n.right)})'
        if isinstance(n.op, ast.Div): return f'({e(n.left)} / {e(n.right)})'
        if type(n.op) not in OPS: raise Unsupported('binop')
        return f'({e(n.left)} {OPS[type(n.op)]} {e(n.right)})'
    if t is ast.UnaryOp:
        o = {ast.USub:'-',ast.UAdd:'+',ast.Not:'NOT ',ast.Invert:'bitwise NOT '}[type(n.op)]
        return f'({o}{e(n.operand)})'
    if t is ast.BoolOp:
        return '(' + (' AND ' if isinstance(n.op, ast.And) else ' OR ').join(e(v) for v in n.values) + ')'
    if t is ast.Compare:
        s = e(n.left)
        for op, c in zip(n.ops, n.comparators): s += f' {CMP[type(op)]} {e(c)}'
        return f'({s})' if len(n.ops) > 1 else s
    if t is ast.IfExp: return f'({e(n.body)} IF {e(n.test)} ELSE {e(n.orelse)})'
    if t is ast.List: return '[' + ', '.join(e(x) for x in n.elts) + ']'
    if t is ast.Tuple: return '(' + ', '.join(e(x) for x in n.elts) + ')'
    if t is ast.Set: return '{' + ', '.join(e(x) for x in n.elts) + '}'
    if t is ast.Dict: return '{' + ', '.join(f'{e(k)}: {e(v)}' for k, v in zip(n.keys, n.values)) + '}'
    if t is ast.Subscript:
        return f'{e(n.value)}[{e(n.slice)}]'
    if t is ast.Slice:
        return f'{e(n.lower) if n.lower else ""}..{e(n.upper) if n.upper else ""}' + (f'..step {e(n.step)}' if n.step else '')
    if t is ast.Attribute: return f'{e(n.value)}.{n.attr}'
    if t is ast.Call:
        args = [e(a) for a in n.args] + [f'{k.arg}={e(k.value)}' for k in n.keywords if k.arg]
        if any(k.arg is None for k in n.keywords): raise Unsupported('**kwargs')
        if isinstance(n.func, ast.Name) and n.func.id == 'print': return 'PRINT ' + ', '.join(args) if args else 'PRINT'
        if isinstance(n.func, ast.Name):
            return f'{FN.get(n.func.id, n.func.id)}({", ".join(args)})'
        if isinstance(n.func, ast.Attribute):
            return f'{e(n.func.value)}.{METH.get(n.func.attr, n.func.attr)}({", ".join(args)})'
        raise Unsupported('call')
    if t in (ast.ListComp, ast.GeneratorExp, ast.SetComp):
        g = ''.join(f' FOR EACH {e(c.target)} IN {e(c.iter)}' + ''.join(f' IF {e(i)}' for i in c.ifs) for c in n.generators)
        b = '[' if t is ast.ListComp else '{' if t is ast.SetComp else '('
        return f'{b}{e(n.elt)}{g}{"]" if t is ast.ListComp else "}" if t is ast.SetComp else ")"}'
    if t is ast.Lambda: return f'({", ".join(a.arg for a in n.args.args)}) -> {e(n.body)}'
    if t is ast.Starred: return '*' + e(n.value)
    if t is ast.JoinedStr:
        return 'format(' + ', '.join(('"'+v.value+'"') if isinstance(v, ast.Constant) else e(v.value) for v in n.values) + ')'
    if t is ast.DictComp:
        g = ''.join(f' FOR EACH {e(c.target)} IN {e(c.iter)}' + ''.join(f' IF {e(i)}' for i in c.ifs) for c in n.generators)
        return '{' + f'{e(n.key)}: {e(n.value)}{g}' + '}'
    raise Unsupported(t.__name__)

def block(body, ind, out):
    for s in body: stmt(s, ind, out)

def stmt(s, ind, out):
    p = '  ' * ind; t = type(s)
    def w(x): out.append(p + x)
    if t is ast.Expr:
        if isinstance(s.value, ast.Constant): return  # docstring
        w(e(s.value))
    elif t is ast.Assign:
        w(' ← '.join([e(x) for x in s.targets] + [e(s.value)]))
    elif t is ast.AugAssign:
        o = s.op; tg = e(s.target)
        sym = {ast.FloorDiv:'div'}.get(type(o)) or OPS.get(type(o)) or ('/' if isinstance(o, ast.Div) else None)
        if not sym: raise Unsupported('augop')
        w(f'{tg} ← {tg} {sym} {e(s.value)}')
    elif t is ast.If:
        w(f'IF {e(s.test)} THEN'); block(s.body, ind + 1, out)
        o = s.orelse
        while len(o) == 1 and isinstance(o[0], ast.If):
            w(f'ELSE IF {e(o[0].test)} THEN'); block(o[0].body, ind + 1, out); o = o[0].orelse
        if o: w('ELSE'); block(o, ind + 1, out)
        w('END IF')
    elif t is ast.For:
        if s.orelse: raise Unsupported('for-else')
        it = s.iter
        if isinstance(it, ast.Call) and isinstance(it.func, ast.Name) and it.func.id == 'range' and not it.keywords:
            a = it.args
            lo, hi, st = ('0', e(a[0]), None) if len(a) == 1 else (e(a[0]), e(a[1]), e(a[2]) if len(a) == 3 else None)
            w(f'FOR {e(s.target)} FROM {lo} UP TO (BUT NOT INCLUDING) {hi}' + (f' STEP {st}' if st else '') + ' DO')
        else: w(f'FOR EACH {e(s.target)} IN {e(it)} DO')
        block(s.body, ind + 1, out); w('END FOR')
    elif t is ast.While:
        w(f'WHILE {e(s.test)} DO'); block(s.body, ind + 1, out); w('END WHILE')
        if s.orelse: w('IF the loop ended without BREAK THEN'); block(s.orelse, ind + 1, out); w('END IF')
    elif t is ast.FunctionDef:
        w(f'FUNCTION {s.name}({", ".join(a.arg for a in s.args.args)})'); block(s.body, ind + 1, out); w('END FUNCTION')
    elif t is ast.Return: w('RETURN' + (f' {e(s.value)}' if s.value else ''))
    elif t is ast.Break: w('BREAK')
    elif t is ast.Continue: w('CONTINUE')
    elif t is ast.Pass: w('(do nothing)')
    elif t is ast.Global: w('(shared variable' + ('s' if len(s.names) > 1 else '') + ': ' + ', '.join(s.names) + ')')
    elif t is ast.Nonlocal: w('(shared from enclosing function: ' + ', '.join(s.names) + ')')
    elif t in (ast.Import, ast.ImportFrom): return
    elif t is ast.Delete: w('REMOVE ' + ', '.join(e(x) for x in s.targets))
    elif t is ast.Try:
        w('TRY'); block(s.body, ind + 1, out)
        for h in s.handlers:
            w('ON ERROR' + (f' ({e(h.type)})' if h.type else '')); block(h.body, ind + 1, out)
        if s.finalbody: w('FINALLY'); block(s.finalbody, ind + 1, out)
        w('END TRY')
    elif t is ast.Raise: w('RAISE ' + (e(s.exc) if s.exc else ''))
    elif t is ast.Assert: w(f'ASSERT {e(s.test)}')
    elif t is ast.ClassDef:
        w(f'CLASS {s.name}'); block(s.body, ind + 1, out); w('END CLASS')
    else: raise Unsupported(t.__name__)

def render(code):
    tree = ast.parse(code); out = []
    block(tree.body, 0, out)
    return '\n'.join(out)
