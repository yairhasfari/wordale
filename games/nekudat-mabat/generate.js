// Hides three words in one dot cloud. node generate.js <secular-one-hebrew.woff2> <seed> <word> <word> <word>
const {chromium}=require('playwright'),fs=require('fs');
const [font,seed0,...words]=process.argv.slice(2);
let seed=+seed0;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;for(let i=0;i<9;i++)rnd();
const R=Math.PI/180,W=400,H=400;
const basis=([a,b])=>{a*=R;b*=R;const c=Math.cos,s=Math.sin;return{r:[c(a),0,s(a)],u:[s(a)*s(b),c(b),-c(a)*s(b)],d:[-s(a)*c(b),s(b),c(a)*c(b)]}};
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2],ang=(p,q)=>Math.acos(Math.max(-1,Math.min(1,dot(p,q))))/R;
(async()=>{const b=await chromium.launch(),p=await b.newPage();
await p.setContent(`<style>@font-face{font-family:S;src:url(data:font/woff2;base64,${fs.readFileSync(font).toString('base64')})}</style>`);
const masks=await p.evaluate(async({words,W,H})=>{await document.fonts.load('100px S','א');return words.map(w=>{const c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.font='100px S';
 let m=x.measureText(w);const k=Math.min(W*.96/(m.actualBoundingBoxLeft+m.actualBoundingBoxRight),H*.5/(m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));x.font=100*k+'px S';m=x.measureText(w);
 x.fillText(w,(W-(m.actualBoundingBoxRight-m.actualBoundingBoxLeft))/2,(H+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 const d=x.getImageData(0,0,W,H).data;return Array.from({length:W*H},(_,i)=>d[i*4+3]>128?1:0)})},{words,W,H});await b.close();
// Views: far apart from each other and from each other's mirror image.
let V;const far=(d,o,g)=>o.every(q=>{const t=ang(d,q);return t>g&&t<180-g});
for(;;){V=[0,1,2,3].map(i=>[Math.round(rnd()*360-180),Math.round(rnd()*(i==3?40:84)-(i==3?20:42))]);const D=V.map(v=>basis(v).d);if(D.every((d,i)=>far(d,D.slice(0,i),i==3?36:52)))break}
const B=V.map(basis),ink=(i,q)=>{const x=Math.floor((dot(q,B[i].r)+1)*W/2),y=Math.floor((dot(q,B[i].u)+1)*H/2);return x>=0&&y>=0&&x<W&&y<H&&masks[i][y*W+x]};
const pts=[];let solo=0;
words.forEach((_,i)=>{const area=masks[i].reduce((a,c)=>a+c,0),g=Math.sqrt(area/560);let k=0;
 for(let y=g/2;y<H;y+=g)for(let x=g/2;x<W;x+=g){const X=x+(rnd()-.5)*g*.7,Y=y+(rnd()-.5)*g*.7;if(!masks[i][Math.floor(Y)*W+Math.floor(X)])continue;
  const u=X*2/W-1,v=Y*2/H-1,o=[(i+1)%3,(i+2)%3];if(k++%2)o.reverse();let q,hit=false;
  for(const j of o){for(let t=0;t<80&&!hit;t++){const z=(rnd()*2-1);q=[0,1,2].map(n=>u*B[i].r[n]+v*B[i].u[n]+z*B[i].d[n]);hit=!!ink(j,q)}if(hit)break}
  if(!hit){solo++;const z=rnd()*1.2-.6;q=[0,1,2].map(n=>u*B[i].r[n]+v*B[i].u[n]+z*B[i].d[n])}
  pts.push(q)}});
for(let i=0;i<70;i++){let q;do q=[0,1,2].map(()=>rnd()*1.8-.9);while(Math.hypot(...q)>.9);pts.push(q)}
console.error(words.join(' '),'points',pts.length,'solo',solo,'views',JSON.stringify(V));
console.log(JSON.stringify({words,views:V.slice(0,3),start:V[3],pts:pts.flatMap(q=>[...q.map(c=>Math.round(c*500)),[0,1,2].reduce((m,i)=>m|(ink(i,q)?1<<i:0),0)])}))})()
