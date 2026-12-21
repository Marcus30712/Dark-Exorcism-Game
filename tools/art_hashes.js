// 조선판 소스에서 격자와 그리기 코드의 지문을 뽑아 둔다(검수 시험의 기준)
const fs=require('fs'),path=require('path'),crypto=require('crypto'),P=require('@babel/parser'),T=require('@babel/traverse').default;
const dir=process.argv[2],grids=[],fns={};const h=s=>crypto.createHash('sha1').update(s).digest('hex').slice(0,12);
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.js'))){const s=fs.readFileSync(path.join(dir,f),'utf8');const a=P.parse(s);
 T(a,{ArrayExpression(p){const e=p.node.elements;if(e.length<4||!e.every(x=>x&&x.type==='StringLiteral'&&/^[.\w]+$/.test(x.value)&&x.value.length>=4))return;const w=e[0].value.length;if(!e.every(x=>x.value.length===w))return;const k=e.map(x=>x.value).join('/');if(/[.]/.test(k))grids.push(h(k));},
  SwitchCase(p){if(!p.node.test||p.node.test.type!=='StringLiteral')return;const src=s.slice(p.node.start,p.node.end).replace(/\s+/g,' ');if(/fillRect|fillStyle|drawImage/.test(src)&&src.length>120)fns['case '+p.node.test.value]=h(src);},
  Function(p){const n=p.node;let nm=n.id&&n.id.name;if(!nm&&p.parent.type==='VariableDeclarator')nm=p.parent.id.name;if(!nm)return;const src=s.slice(n.start,n.end).replace(/\s+/g,' ');if(/fillRect|fillStyle|drawImage|\.arc\(/.test(src)&&src.length>150)fns[nm]=h(src);}});}
fs.writeFileSync(process.argv[3],JSON.stringify({from:'조선퇴마록 v22.8 fb6c3d4',grids:[...new Set(grids)],fns}));console.log('grids',new Set(grids).size,'fns',Object.keys(fns).length);
