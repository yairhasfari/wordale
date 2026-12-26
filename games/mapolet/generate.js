// node generate.js <seed> <word> <letters to erase> <rows>. The word must have no final-form letters.
const fs=require('fs');const DICT=(process.env.HEBWORDS||__dirname+'/../../hebwords.js');
const D=new Set(fs.readFileSync(DICT,'utf8').match(/"([^"]*)"/)[1].trim().split(/\s+/));
const [s0,word,k,h]=process.argv.slice(2),K=+k,H=+h;let seed=+s0;const rnd=()=>(seed=(seed*48271)%2147483647)/2147483647,pick=a=>a[Math.floor(rnd()*a.length)];
const T=[...new Set(word)],pool=[...'אבגדהוזחטיכלמנסעפצקרשת'].filter(c=>!T.includes(c));
let best;const t0=Date.now();
while(Date.now()-t0<5000){
 const E=[];while(E.length<K){const c=pick(pool);E.includes(c)||E.push(c)}
 // Every letter on the board is either in the word or rubble, so each tap has a clear answer.
 const depth=[...word].map(()=>1+Math.floor(rnd()*3));depth[Math.floor(rnd()*word.length)]=0;
 // Columns are listed bottom to top.
 const cols=[...word].map((w,i)=>{const c=[];while(c.length<depth[i]){const e=pick(E);if(c[c.length-1]!=e)c.push(e)}c.push(w);while(c.length<H){const x=pick([...E,...T,...T]);if(c[c.length-1]!=x)c.push(x)}return c});
 if(E.some(e=>!cols.some((c,i)=>c.slice(0,depth[i]).includes(e))))continue;
 const L=[...new Set(cols.flat())],id=cols.map(c=>c.map(x=>L.indexOf(x)));let min=99,mins=0;const near=new Set,all=new Set;
 for(let m=0;m<1<<L.length;m++){let n=0;for(let q=m;q;q&=q-1)n++;const w=id.map(c=>{const j=c.find(j=>!(m>>j&1));return j==null?' ':L[j]}).join('');
  if(w==word){if(n<min){min=n;mins=1}else if(n==min)mins++}else if(D.has(w)){all.add(w);if(n<=K)near.add(w)}}
 if(min!=K||mins!=1)continue;
 // Good traps: letters of the word sitting low in other columns, and few accidental words.
 const traps=cols.reduce((a,c,i)=>a+c.slice(0,3).filter(x=>T.includes(x)&&x!=word[i]).length,0),score=traps*2+depth.reduce((a,b)=>a+b)-near.size*1.5;
 if(!best||score>best.score)best={score,word,erase:E,cols:cols.map(c=>c.join('')),other:[...all],near:[...near]};
}
console.error(best.score,best.erase.join(''),'near',best.near.join(' '),'other',best.other.length);for(let r=H-1;r>=0;r--)console.error([...best.cols].map(c=>c[r]).join(' '));
console.log(JSON.stringify({word:best.word,erase:best.erase.join(''),cols:best.cols,other:best.other}));
