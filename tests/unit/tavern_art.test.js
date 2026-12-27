// v0.71 선술집 그림: 완성된 PNG를 쓰고, 마사의 얼굴이 어둡지 않다
const zlib=require('zlib');const fails=[];const ok=(c,m)=>{if(!c)fails.push(m);};
if(typeof TAV_PNG==='undefined')ok(false,'TAV_PNG 없음');
else{const b=Buffer.from(TAV_PNG,'base64');let i=8,w,h,d,P;const id=[];while(i<b.length){const n=b.readUInt32BE(i),t=b.toString('latin1',i+4,i+8),q=b.subarray(i+8,i+8+n);if(t==='IHDR'){w=q.readUInt32BE(0);h=q.readUInt32BE(4);d=q[8];}if(t==='PLTE')P=q;if(t==='IDAT')id.push(q);i+=12+n;}
 ok(w===168&&h===84&&d===8,'168×84칸 '+w+'x'+h);const r=zlib.inflateSync(Buffer.concat(id)),o=Buffer.alloc(w*h);
 for(let y=0;y<h;y++){const f=r[y*(w+1)];for(let x=0;x<w;x++){const a=x?o[y*w+x-1]:0,u=y?o[(y-1)*w+x]:0,c=x&&y?o[(y-1)*w+x-1]:0,p=a+u-c,pa=Math.abs(p-a),pb=Math.abs(p-u),pc=Math.abs(p-c);o[y*w+x]=r[y*(w+1)+1+x]+[0,a,u,(a+u)>>1,pa<=pb&&pa<=pc?a:pb<=pc?u:c][f];}}
 const L=(x,y)=>{const q=o[y*w+x]*3;return P[q]*.3+P[q+1]*.59+P[q+2]*.11;};const avg=(x0,y0,x1,y1)=>{let s=0,n=0;for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){s+=L(x,y);n++;}return s/n;};
 const face=avg(36,35,48,41),wall=avg(62,8,150,14);ok(face>165,'얼굴이 밝음 '+face.toFixed(0));ok(face-wall>80,'얼굴이 벽보다 훨씬 밝음 '+wall.toFixed(0));ok(new Set(o).size>=60,'색 수 '+new Set(o).size);
 showTavHost();ok($('#tavHost').src==='data:image/png;base64,'+TAV_PNG,'선술집 창에 이 그림을 띄움');}
ok(typeof tavHostPic==='undefined','옛 그리는 코드는 뺌');
console.log(fails.length?'FAIL tavern_art ('+fails.length+')\n - '+fails.join('\n - '):'PASS tavern_art');process.exitCode=fails.length?1:0;
