'use strict';
// 本編を起動せずに構文木を読み、式は実行せずそのまま残す。
const acorn = require('acorn');
const key = p => p.key.name ?? p.key.value;
const get = (o,k) => o?.properties?.find(p => p.key && key(p) === k)?.value;
const string = n => n?.type === 'Literal' && typeof n.value === 'string';
const vals = a => a?.elements.map(v => v?.value) || [];
function visit(n, fn, path=[]) {
  if (!n?.type || fn(n,path) === false) return;
  for (const c of Object.values(n)) {
    if (Array.isArray(c)) c.forEach(v => visit(v,fn,path.concat(n)));
    else if (c?.type) visit(c,fn,path.concat(n));
  }
}
function source(src, known=()=>undefined) {
  const ast = acorn.parse(src, {ecmaVersion:'latest', locations:true});
  const raw = n => n ? src.slice(n.start,n.end) : '';
  const compact = n => raw(n).replace(/\s*\n\s*/g,' ');
  // 章が確定した枝だけをたどる。未確定の式は本文と同様に実行しない。
  function test(n) {
    const text=compact(n), fixed=known(text);
    if (typeof fixed==='boolean') return fixed;
    if (n.type==='UnaryExpression' && n.operator==='!') {
      const v=test(n.argument);
      if (typeof v==='boolean') return !v;
    }
    if (n.type==='LogicalExpression' && n.operator!=='??') {
      const a=test(n.left), b=test(n.right), and=n.operator==='&&';
      if (typeof a==='boolean') return a===and ? b : a;
      if (typeof b==='boolean') return b===and ? a : b;
    }
    return text;
  }
  function context(n,path) {
    const top = path.find(v => ['VariableDeclarator','AssignmentExpression','FunctionDeclaration'].includes(v.type));
    const calls = path.filter(v => v.type === 'CallExpression');
    const step = calls.find(v => raw(v.callee) === 'step')?.arguments[0];
    const scope = raw(top?.id || top?.left);
    const keys = path.filter(v => v.type === 'Property').map(key);
    const cond = [];
    let visible=true;
    function requireBranch(n,positive) {
      const v=test(n);
      if (typeof v==='boolean') {
        if (v!==positive) visible=false;
      } else cond.push(positive?v:'!('+v+')');
    }
    const nodes = path.concat(n);
    path.forEach((v,i) => {
      const child = nodes[i+1];
      if (v.type === 'IfStatement' || v.type === 'ConditionalExpression') {
        if (child !== v.test) requireBranch(v.test,child===v.consequent);
      }
      if (v.type === 'LogicalExpression' && child === v.right && v.operator !== '??')
        requireBranch(v.left,v.operator==='&&');
      if (v.type === 'BlockStatement') {
        for (const prev of v.body) {
          if (prev === child) break;
          const end = prev.consequent;
          if (prev.type === 'IfStatement' && !prev.alternate &&
              (end.type === 'ReturnStatement' || end.body?.at?.(-1)?.type === 'ReturnStatement'))
            requireBranch(prev.test,false);
        }
      }
      if (v.type === 'MemberExpression' && child.type === 'ObjectExpression')
        cond.push(compact(v.property)+' = '+key(nodes[i+2]));
    });
    const array = path.findLast(v => v.type === 'ArrayExpression');
    return {top,scope,step,keys,calls,array,cond,visible,group:get(step,'id')?.value};
  }
  // 条件式と辞書参照のみ展開。その他の式を台本の | や改行と誤認しない。
  function variants(e) {
    if (string(e)) return [{text:e.value,cond:[]}];
    if (e.type === 'ConditionalExpression') {
      const test = compact(e.test);
      return [e.consequent,e.alternate].flatMap((b,i) => variants(b).map(v =>
        ({text:v.text,cond:[i?'!('+test+')':test,...v.cond]})));
    }
    if (e.type === 'MemberExpression' && e.object.type === 'ObjectExpression')
      return e.object.properties.flatMap(p => variants(p.value).map(v =>
        ({text:v.text,cond:[compact(e.property)+' = '+key(p),...v.cond]})));
    return [{text:'$'+'{'+raw(e)+'}',cond:[]}];
  }
  function parts(n, local={}) {
    const data = [], expressions=[];
    const skeleton = string(n) ? n.value : n.quasis.map((q,i) => {
      let e = n.expressions[i];
      if (e?.type==='ConditionalExpression') {
        const branch=test(e.test);
        if (typeof branch==='boolean') e=branch?e.consequent:e.alternate;
      }
      if (e) {
        expressions[i]=string(e) && e!==n.expressions[i] ? e.value : '$'+'{'+raw(e)+'}';
        data[i]=variants(Object.hasOwn(local,raw(e)) ? local[raw(e)] : e);
      }
      return q.value.cooked + (e ? '\uE000'+i+'\uE001' : '');
    }).join('');
    function expand(line) {
      let out = [{text:line,cond:[]}];
      for (const [m,i] of line.matchAll(/\uE000(\d+)\uE001/g))
        out = out.flatMap(a => data[i].map(b => ({
          text:a.text.replace(m,()=>b.text), cond:a.cond.concat(b.cond)
        })));
      return out;
    }
    const rawLines = raw(n).split('\n');
    const origins = rawLines.flatMap((s,i) => Array(1+(s.match(/\\n/g)||[]).length).fill(n.loc.start.line+i));
    const rows = [];
    skeleton.split('\n').forEach((line,i) => {
      line = line.trim();
      if (!line) return;
      if (rows.length && !/^(@|\uE000)/.test(line) && !line.includes('|')) rows.at(-1).content += '\n'+line;
      else rows.push({content:line,line:origins[i] ?? n.loc.start.line});
    });
    return {skeleton, rows:rows.flatMap(r => expand(r.content).map(v=>({...v,line:r.line}))),
      text:skeleton.replace(/\uE000(\d+)\uE001/g,(_,i)=>expressions[i])};
  }
  return {ast,raw,compact,context,parts};
}
module.exports = {source,visit,key,get,string,vals};
