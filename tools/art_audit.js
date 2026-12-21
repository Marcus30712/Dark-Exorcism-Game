// 그림 검수: 조선퇴마록 소스와 견주어 (1) 똑같은 도트 격자 (2) 똑같은 그리기 함수를 찾아 적는다.
// 쓰임: NODE_PATH=<@babel 있는 곳>/node_modules node tools/art_audit.js <조선판 src/js> [우리 src/js]
const fs=require('fs'),path=require('path'),P=require('@babel/parser'),T=require('@babel/traverse').default;
const [,,JO,US='src/js']=process.argv;
function scan(dir){const grids=new Map(),fns=new Map();
 for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){const s=fs.readFileSync(path.join(dir,f),'utf8');const a=P.parse(s);
  const nameOf=p=>{let q=p;for(let i=0;i<6&&q;i++,q=q.parentPath){const n=q.node;if(n.type==='ObjectProperty'&&n.key)return (n.key.name||n.key.value)+'';if(n.type==='VariableDeclarator'&&n.id.name)return n.id.name;if(n.type==='CallExpression'&&n.arguments[0]&&n.arguments[0].type==='StringLiteral'&&q!==p)return n.arguments[0].value;}return '?';};
  T(a,{ArrayExpression(p){const e=p.node.elements;if(e.length<4||!e.every(x=>x&&x.type==='StringLiteral'&&/^[.\w]+$/.test(x.value)&&x.value.length>=4))return;const w=e[0].value.length;if(!e.every(x=>x.value.length===w))return;
    const k=e.map(x=>x.value).join('/');if(!/[.]/.test(k))return;grids.set(k,f+':'+p.node.loc.start.line+' '+nameOf(p));},
   SwitchCase(p){if(!p.node.test||p.node.test.type!=='StringLiteral')return;const src=s.slice(p.node.start,p.node.end).replace(/\s+/g,' ');if(/fillRect|fillStyle|drawImage/.test(src)&&src.length>120)fns.set('case '+p.node.test.value+' @'+f,src);},
   Function(p){const n=p.node;let nm=n.id&&n.id.name;if(!nm&&p.parent.type==='VariableDeclarator')nm=p.parent.id.name;if(!nm&&p.parent.type==='ObjectProperty')nm=p.parent.key.name||p.parent.key.value;if(!nm)return;const src=s.slice(n.start,n.end).replace(/\s+/g,' ');if(/fillRect|fillStyle|drawImage|\.arc\(/.test(src)&&src.length>150)fns.set(nm+' @'+f,src);}});}
 return {grids,fns};}
const J=scan(JO),U=scan(US);
const sameG=[...U.grids].filter(([k])=>J.grids.has(k)).map(([k,v])=>v);
const strip=s=>s.replace(/'[^']*'|"[^"]*"|`[^`]*`/g,"''");
const sameF=[],sameShape=[];for(const [k,v] of U.fns){const j=J.fns.get(k);if(!j)continue;if(j===v)sameF.push(k);else if(strip(j)===strip(v))sameShape.push(k);}
console.log(JSON.stringify({ourGrids:U.grids.size,sameGrids:sameG.length,ourDrawFns:U.fns.size,sameFns:sameF.length,sameShape:sameShape.length}));
if(process.env.LIST){console.log('## 같은 격자\n'+sameG.sort().join('\n'));console.log('## 같은 그리기 함수·갈래\n'+sameF.sort().join('\n'));console.log('## 색·글만 다른 함수\n'+sameShape.sort().join('\n'));}
