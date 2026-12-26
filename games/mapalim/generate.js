const fs=require('fs');const D=new Set(fs.readFileSync(__dirname+'/../../hebwords.js','utf8').match(/"([^"]*)"/)[1].trim().split(/\s+/));
let seed=+process.argv[2]||1;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647;
const mats=n=>{const o=[];(function f(i,a){if(i>=n-1){o.push(a);return}f(i+1,[...a]);f(i+2,[...a,i])})(0,[]);return o};
const run=(g,s,n)=>{let p=[...Array(n).keys()],w=p.map(c=>g[0][c]);s.forEach((m,r)=>{m.forEach(i=>{p=p.map(c=>c==i?i+1:c==i+1?i:c)});p.forEach((c,b)=>w[b]+=g[r+1][c])});return w};
function gen(words){const n=words.length,M=mats(n).filter(m=>m.length);let best;
for(let t=0;t<400;t++){const W=[...words].sort(()=>rnd()-.5);const s=[0,1,2,3].map(()=>M[Math.floor(rnd()*M.length)]);
let p=[...W.keys()];const g=[W.map(w=>w[0]).join('')];
s.forEach((m,r)=>{m.forEach(i=>{p=p.map(c=>c==i?i+1:c==i+1?i:c)});const row=[];p.forEach((c,b)=>row[c]=W[b][r+1]);g.push(row.join(''))});
const A=mats(n);let sols=0;const dec=new Set;
for(const a of A)for(const b of A)for(const c of A)for(const d of A){const w=run(g,[a,b,c,d],n);const ok=w.filter(x=>D.has(x));ok.forEach(x=>words.includes(x)||dec.add(x));if(ok.length==n)sols++}
if(sols==1&&s.flat().length>=(n==4?5:6)&&(!best||dec.size>best.dec.length&&dec.size<4))best={g,s,W,dec:[...dec]}}return best}
console.log(JSON.stringify(gen(['וואפל','נודלס','ביסלי','סופלה'])));console.log(JSON.stringify(gen(['ברווז','קופיף','עלוקה','שממית','סוסון'])));
