// node generate.js <seed> <word> <good switches> <decoy switches>
// Draws the word in windows, then scrambles it by flipping the good switches. Every switch flips one simple shape.
const FONT={
'א':'#...#/##..#/.#.#./..#../.#.#./#..##/#...#','ב':'####./...#./...#./...#./...#./...#./#####','ג':'.###./...#./...#./...#./..##./.#.#./#..#.','ד':'#####/...#./...#./...#./...#./...#./...#.',
'ה':'#####/....#/....#/#...#/#...#/#...#/#...#','ו':'##/.#/.#/.#/.#/.#/.#','ז':'###/.#./.#./.#./.#./.#./.#.','ח':'#####/#...#/#...#/#...#/#...#/#...#/#...#','ט':'#..##/#.#.#/#...#/#...#/#...#/#...#/#####',
'י':'##/.#/.#/../../../..','כ':'####./....#/....#/....#/....#/....#/####.','ל':'#..../#..../#####/....#/...#./..#../..#..','מ':'#.###/.#..#/#...#/#...#/#...#/#...#/#.###','נ':'.##/..#/..#/..#/..#/..#/###',
'ס':'#####/#...#/#...#/#...#/#...#/.#.#./..#..','ע':'#..#./#..#./#..#./#..#./.#.#./..##./###..','פ':'#####/#...#/##..#/....#/....#/....#/#####','צ':'#...#/#...#/.#.#./..#../...#./....#/#####','ק':'#####/....#/....#/#...#/#..#./#..#./#....',
'ר':'####./....#/....#/....#/....#/....#/....#','ש':'#.#.#/#.#.#/#.#.#/#.#.#/##..#/#...#/#####','ת':'#####/.#..#/.#..#/.#..#/.#..#/.#..#/##..#',
'ן':'##/.#/.#/.#/.#/.#/.#','ם':'#####/#...#/#...#/#...#/#...#/#...#/#####','ך':'#####/....#/....#/....#/....#/....#/....#','ף':'#####/#...#/##..#/....#/....#/....#/....#','ץ':'#...#/#...#/#..#./#.#../##.../#..../#....'};
const [s0,word,g0,b0]=process.argv.slice(2),G=+g0,N=G+ +b0;let seed=+s0;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));for(let i=0;i<9;i++)rnd();
// Letters run right to left, so the grid is drawn from the last letter to the first.
const L=[...word].reverse().map(c=>FONT[c].split('/')),H=13,W=L.reduce((a,l)=>a+l[0].length+1,-1)+4;
const T=Array(W*H).fill(0);let x0=2;for(const l of L){l.forEach((r,y)=>[...r].forEach((c,x)=>{if(c=='#')T[(y+3)*W+x0+x]=1}));x0+=l[0].length+1}
const make=f=>T.map((_,i)=>f(i%W,Math.floor(i/W))?1:0);
const SH={
 rect(){const w=ri(6,W-7),h=ri(5,9),x=ri(0,W-w),y=ri(0,H-h);return make((a,b)=>a>=x&&a<x+w&&b>=y&&b<y+h)},
 cols(){const k=ri(2,3),o=ri(0,k*2-1);return make(a=>(a+o)%(k*2)<k)},
 rows(){const k=ri(1,3),o=ri(0,k*2-1);return make((a,b)=>(b+o)%(k*2)<k)},
 diag(){const k=ri(2,4),o=ri(0,k*2-1),d=rnd()<.5?1:-1;return make((a,b)=>((a+d*b+o+60*k)%(k*2))<k)},
 disc(){const r=ri(4,6),x=ri(4,W-5),y=ri(3,H-4);return make((a,b)=>Math.hypot(a-x,b-y)<=r+.3)},
 ring(){const r=ri(5,6),x=ri(5,W-6),y=6;return make((a,b)=>{const d=Math.hypot(a-x,b-y);return d<=r+.4&&d>r-2})},
 half(){const m=(rnd()*1.6-.8),o=W/2+ri(-3,3),d=rnd()<.5;return make((a,b)=>(a-o>m*(b-6))==d)},
 checks(){const k=ri(2,3);return make((a,b)=>(Math.floor(a/k)+Math.floor(b/k))%2)},
 tri(){const x=ri(6,W-7),s=ri(8,14)/10,u=rnd()<.5;return make((a,b)=>Math.abs(a-x)<=(u?b:H-1-b)*s*.75)},
 cross(){const x=ri(4,W-6),y=ri(3,H-5);return make((a,b)=>(a>=x&&a<x+3)||(b>=y&&b<y+3))}};
const xor=(a,b)=>a.map((v,i)=>v^b[i]),sum=a=>a.reduce((p,q)=>p+q,0);
const independent=S=>{const rows=S.map(s=>[...s]);let r=0;for(let c=0;c<W*H&&r<rows.length;c++){const p=rows.findIndex((q,i)=>i>=r&&q[c]);if(p<0)continue;[rows[r],rows[p]]=[rows[p],rows[r]];rows.forEach((q,i)=>{if(i!=r&&q[c])rows[i]=xor(q,rows[r])});r++}return r==rows.length};
for(;;){
 const kinds=Object.keys(SH).sort(()=>rnd()-.5),good=kinds.slice(0,G),S=good.map(k=>SH[k]());
 // Half of the decoys copy the kind of a good switch but sit elsewhere, so the shape alone does not give it away.
 const dk=[];for(let i=G;i<N;i++){const k=(i-G)%2?kinds[i]:good[i-G];dk.push(k);S.push(SH[k]())}
 if(S.some(s=>sum(s)<W*H*.15||sum(s)>W*H*.62))continue;
 if(S.some((s,i)=>S.some((q,j)=>j<i&&Math.min(sum(xor(s,q)),W*H-sum(xor(s,q)))<W*H*.16)))continue;
 if(!independent(S))continue;
 const start=S.slice(0,G).reduce(xor,T),bad=sum(xor(start,T));if(bad<W*H*.38||bad>W*H*.62)continue;
 const order=S.map((_,i)=>i).sort(()=>rnd()-.5),str=a=>a.join('');
 console.error(word,W+'x'+H,good.join(),'|',dk.join());for(let y=0;y<H;y++)console.error([T,start].map(a=>a.slice(y*W,y*W+W).map(v=>v?'#':'.').join('')).join('   '));
 console.log(JSON.stringify({word,w:W,h:H,start:str(start),sw:order.map(i=>str(S[i])),good:order.map((i,n)=>i<G?n:-1).filter(n=>n>=0)}));break}
