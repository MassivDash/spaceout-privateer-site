// Reads `const` values out of GDScript source: literals, arrays, dictionaries, Color/Vector calls, references to
// other consts (same file or `ClassName.CONST`) and + - * / on numbers. Anything else throws, so a catalog that
// changes shape stops the sync instead of producing partial data.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

export class GdError extends Error {}

const CALLS = {
  Color: (a) => ({ r: a[0], g: a[1], b: a[2], a: a[3] ?? 1 }),
  Vector2: (a) => [a[0], a[1]],
  Vector2i: (a) => [a[0], a[1]],
  Vector3: (a) => [a[0], a[1], a[2]],
};

function tokenize(src, file) {
  const tokens = [];
  let i = 0;
  let line = 1;
  while (i < src.length) {
    const c = src[i];
    if (c === '\n') { line++; i++; continue; }
    if (c === ' ' || c === '\t' || c === '\r') { i++; continue; }
    if (c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
    if (c === '"' || c === "'") {
      let j = i + 1;
      let s = '';
      while (j < src.length && src[j] !== c) {
        if (src[j] === '\\') { s += JSON.parse(`"${src.slice(j, j + 2)}"`); j += 2; continue; }
        if (src[j] === '\n') line++;
        s += src[j++];
      }
      tokens.push({ t: 'str', v: s, line });
      i = j + 1;
      continue;
    }
    const num = /^(\d+\.\d*|\.\d+|\d+)(e[+-]?\d+)?/i.exec(src.slice(i, i + 40));
    if (num) { tokens.push({ t: 'num', v: Number(num[0]), line }); i += num[0].length; continue; }
    const id = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i, i + 200));
    if (id) { tokens.push({ t: 'id', v: id[0], line }); i += id[0].length; continue; }
    const op = src.slice(i, i + 2) === ':=' ? ':=' : c;
    tokens.push({ t: 'op', v: op, line });
    i += op.length;
  }
  tokens.push({ t: 'eof', v: '', line });
  return tokens.map((tok) => ({ ...tok, file }));
}

/** Index of GDScript files by `class_name`, for resolving `ClassName.CONST`. */
export function indexClasses(srcDir) {
  const classes = new Map();
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      if (statSync(p).isDirectory()) walk(p);
      else if (name.endsWith('.gd')) {
        const m = /^class_name\s+(\w+)/m.exec(readFileSync(p, 'utf8'));
        if (m) classes.set(m[1], p);
      }
    }
  };
  walk(srcDir);
  return classes;
}

export class GdProject {
  constructor(gameDir) {
    this.gameDir = gameDir;
    this.classes = indexClasses(join(gameDir, 'src'));
    this.files = new Map();
  }

  file(path) {
    if (!this.files.has(path)) this.files.set(path, new GdFile(this, path));
    return this.files.get(path);
  }

  classFile(className) {
    const path = this.classes.get(className);
    if (!path) throw new GdError(`unknown class ${className}`);
    return this.file(path);
  }

  /** The value of `const name` in the file at `path` (relative to the game dir). */
  constant(path, name) {
    return this.file(join(this.gameDir, path)).constant(name);
  }
}

class GdFile {
  constructor(project, path) {
    this.project = project;
    this.path = path;
    this.rel = relative(project.gameDir, path);
    this.tokens = tokenize(readFileSync(path, 'utf8'), this.rel);
    this.values = new Map();
  }

  constant(name) {
    if (this.values.has(name)) return this.values.get(name);
    const start = this.tokens.findIndex(
      (tok, k) => tok.t === 'id' && tok.v === name && this.tokens[k - 1]?.v === 'const' && this.tokens[k - 1]?.t === 'id',
    );
    if (start < 0) throw new GdError(`${this.rel}: no const ${name}`);
    let k = start + 1;
    if (this.tokens[k].v === ':=') k++;
    else if (this.tokens[k].v === ':') {
      k++;
      while (this.tokens[k].v !== '=') k++;
      k++;
    } else if (this.tokens[k].v === '=') k++;
    else throw new GdError(`${this.rel}: const ${name} has no value`);
    const parser = new Parser(this, k);
    const value = parser.expr();
    this.values.set(name, value);
    return value;
  }
}

class Parser {
  constructor(file, pos) {
    this.file = file;
    this.toks = file.tokens;
    this.pos = pos;
  }

  peek() { return this.toks[this.pos]; }
  next() { return this.toks[this.pos++]; }
  fail(msg, tok = this.peek()) { throw new GdError(`${this.file.rel}:${tok.line}: ${msg}`); }
  expect(v) {
    const tok = this.next();
    if (tok.v !== v) this.fail(`expected "${v}", got "${tok.v}"`, tok);
  }

  expr() {
    let left = this.term();
    while (this.peek().t === 'op' && (this.peek().v === '+' || this.peek().v === '-')) {
      const op = this.next().v;
      left = this.arith(op, left, this.term());
    }
    return left;
  }

  term() {
    let left = this.unary();
    while (this.peek().t === 'op' && (this.peek().v === '*' || this.peek().v === '/')) {
      const op = this.next().v;
      left = this.arith(op, left, this.unary());
    }
    return left;
  }

  arith(op, a, b) {
    if (typeof a !== 'number' || typeof b !== 'number') this.fail(`"${op}" on non-numbers`);
    return op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
  }

  unary() {
    if (this.peek().v === '-') { this.next(); return this.arith('-', 0, this.unary()); }
    return this.atom();
  }

  atom() {
    const tok = this.next();
    if (tok.t === 'num' || tok.t === 'str') return tok.v;
    if (tok.v === '(') { const v = this.expr(); this.expect(')'); return v; }
    if (tok.v === '[') return this.list(']', () => this.expr());
    if (tok.v === '{') {
      const out = {};
      this.list('}', () => {
        const key = this.expr();
        if (typeof key !== 'string' && typeof key !== 'number') this.fail('dictionary key is not a string or number');
        this.expect(':');
        out[key] = this.expr();
      });
      return out;
    }
    if (tok.t === 'id') {
      if (tok.v === 'true') return true;
      if (tok.v === 'false') return false;
      if (tok.v === 'null') return null;
      if (this.peek().v === '(') {
        const call = CALLS[tok.v];
        if (!call) this.fail(`unsupported call ${tok.v}()`, tok);
        this.next();
        const args = this.list(')', () => this.expr());
        if (args.some((a) => typeof a !== 'number')) this.fail(`${tok.v}() with non-number arguments`, tok);
        return call(args);
      }
      if (this.peek().v === '.') {
        this.next();
        const member = this.next();
        if (member.t !== 'id') this.fail('expected a name after "."', member);
        return this.file.project.classFile(tok.v).constant(member.v);
      }
      return this.file.constant(tok.v);
    }
    return this.fail(`unexpected "${tok.v}"`, tok);
  }

  list(close, item) {
    const out = [];
    while (this.peek().v !== close) {
      const v = item();
      if (v !== undefined) out.push(v);
      if (this.peek().v === ',') this.next();
      else if (this.peek().v !== close) this.fail(`expected "," or "${close}"`);
    }
    this.next();
    return out;
  }
}
