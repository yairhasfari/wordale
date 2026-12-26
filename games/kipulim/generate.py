# python3 generate.py <secular-one-hebrew.woff2> <seed> <word> <folds> <pieces per letter>
# Breaks a word into shards and unfolds a sheet around it, so that exactly <folds> folds bring the shards back together.
import sys,json,random,time
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon,MultiPoint,box
from shapely.ops import voronoi_diagram,unary_union
from shapely import affinity
font,seed,word,K,PER=sys.argv[1],int(sys.argv[2]),sys.argv[3],int(sys.argv[4]),int(sys.argv[5])
R=random.Random(seed);W0,H0=4,2
f=TTFont(font);gs=f.getGlyphSet();cmap=f.getBestCmap()
def glyph(ch):
    pen=DecomposingRecordingPen(gs);gs[cmap[ord(ch)]].draw(pen);rings=[];cur=[]
    for op,a in pen.value:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op in('qCurveTo','curveTo'):
            p=[cur[-1],*a]
            if op=='qCurveTo':
                q=[p[0]]
                for i in range(1,len(p)-1):
                    q.append(p[i])
                    if i<len(p)-2:q.append(((p[i][0]+p[i+1][0])/2,(p[i][1]+p[i+1][1])/2))
                q.append(p[-1]);segs=[q[i:i+3] for i in range(0,len(q)-2,2)]
            else:segs=[p]
            for s in segs:
                for t in np.linspace(0,1,7)[1:]:
                    pts=[np.array(v,float) for v in s]
                    while len(pts)>1:pts=[(1-t)*u+t*v for u,v in zip(pts,pts[1:])]
                    cur.append(tuple(pts[0]))
        elif op in('closePath','endPath'):rings.append(cur)
    g=Polygon()
    for r in rings:g=g.symmetric_difference(Polygon(r).buffer(0))
    return g,gs[cmap[ord(ch)]].width
# Hebrew runs right to left, so the first letter sits at the right.
x=0;L=[]
for ch in reversed(word):
    g,w=glyph(ch);L.append(affinity.translate(g,x,0));x+=w
b=unary_union(L).bounds;k=min((W0-.24)/(b[2]-b[0]),(H0-.3)/(b[3]-b[1]))
def fit(g):
    g=affinity.translate(g,-(b[0]+b[2])/2,-(b[1]+b[3])/2);return affinity.translate(affinity.scale(g,k,-k,origin=(0,0)),W0/2,H0/2)
L=[fit(g) for g in L]
def shards(g,n):
    x0,y0,x1,y1=g.bounds;P=[]
    from shapely.geometry import Point
    while len(P)<300:
        p=(R.uniform(x0,x1),R.uniform(y0,y1))
        if g.contains(Point(p)):P.append(p)
    P=np.array(P);C=P[[R.randrange(300) for _ in range(n)]]
    for _ in range(12):
        lab=((P[:,None]-C[None])**2).sum(2).argmin(1);C=np.array([P[lab==i].mean(0) if (lab==i).any() else C[i] for i in range(n)])
    return [s for c in voronoi_diagram(MultiPoint(C),envelope=box(-9,-9,20,20)).geoms if not (s:=c.intersection(g)).is_empty]
def verts(s):return [p for q in getattr(s,'geoms',[s]) if q.geom_type=='Polygon' for p in q.exterior.coords]
def fold(st,side,n):
    w,h,F=st;out=[]
    for (a,b,c,d,sx,tx,sy,ty) in F:
        # The facet a..c by b..d of the sheet sits at sx*x+tx, sy*y+ty.
        if side in'LR':
            cr=n if side=='L' else w-n;m=(cr-tx)*sx
            for u,v in((a,min(c,m)),(max(a,m),c)):
                if v-u<1e-9:continue
                mid=sx*(u+v)/2+tx;fl=mid<cr if side=='L' else mid>cr
                off=-n if side=='L' else 0
                out.append((u,b,v,d,*((-sx,2*cr-tx+off) if fl else (sx,tx+off)),sy,ty))
        else:
            cr=n if side=='T' else h-n;m=(cr-ty)*sy
            for u,v in((b,min(d,m)),(max(b,m),d)):
                if v-u<1e-9:continue
                mid=sy*(u+v)/2+ty;fl=mid<cr if side=='T' else mid>cr
                off=-n if side=='T' else 0
                out.append((a,u,c,v,sx,tx,*((-sy,2*cr-ty+off) if fl else (sy,ty+off))))
    return (w-n,h,out) if side in'LR' else (w,h-n,out)
def solved(st,S):
    g=None
    for V,(sx,tx,sy,ty) in S:
        for (a,b,c,d,fx,ux,fy,uy) in st[2]:
            if any(a+1e-4<x<c-1e-4 and b+1e-4<y<d-1e-4 for x,y in V):
                if fx!=sx or fy!=sy:return False
                o=(ux-tx,uy-ty)
                if g is None:g=o
                elif g!=o:return False
    return True
def moves(st):
    return [(s,n) for s in'LRTB' for n in range(1,int((st[0] if s in'LR' else st[1])//2)+1)]
def shortest(st,S,m,path=()):
    if solved(st,S):return [path]
    return [] if not m else [r for s,n in moves(st) for r in shortest(fold(st,s,n),S,m-1,path+((s,n),))]
t0=time.time()
while True:
    assert time.time()-t0<50,'no puzzle found, try another seed'
    P=[[s,1,0,1,0] for g in L for s in shards(g,PER)];x0,y0,x1,y1=0,0,W0,H0;F=[];ok=True
    axes=['LR','TB']*2;axes=axes[:K] if R.random()<.5 else axes[1:K+1]
    for ax in axes:
        side=R.choice(ax);w=x1-x0 if ax=='LR' else y1-y0;n=R.randint(max(2,(w+1)//2),w);moved=0;tot=0
        for p in P:
            s,sx,tx,sy,ty=p;a,b_,c,d=s.bounds;tot+=s.area
            e={'L':(x0,c<=x0+n-.02),'R':(x1,a>=x1-n+.02),'T':(y0,d<=y0+n-.02),'B':(y1,b_>=y1-n+.02)}[side]
            if e[1] and R.random()<.6:
                moved+=s.area
                # p maps sheet to target, so the newest mirror is applied first.
                if ax=='LR':p[0]=affinity.scale(s,-1,1,origin=(e[0],0));p[1],p[2]=-sx,sx*2*e[0]+tx
                else:p[0]=affinity.scale(s,1,-1,origin=(0,e[0]));p[3],p[4]=-sy,sy*2*e[0]+ty
        ok&=.3<moved/tot<.7
        if side=='L':x0-=n
        if side=='R':x1+=n
        if side=='T':y0-=n
        if side=='B':y1+=n
        F.insert(0,(side,n))
    if not ok:continue
    P=[(affinity.translate(s,-x0,-y0),sx,tx+sx*x0,sy,ty+sy*y0) for s,sx,tx,sy,ty in P]
    w,h=x1-x0,y1-y0
    if max(w,h)>8:continue
    S=[(verts(p[0]),p[1:]) for p in P];st=(w,h,[(0,0,w,h,1,0,1,0)])
    if shortest(st,S,K-1):continue
    sol=shortest(st,S,K);assert tuple(F) in sol
    break
def path(s):
    s=s.simplify(.004);return ''.join('M'+'L'.join(f'{x:.3f} {y:.3f}' for x,y in r.coords[:-1])+'Z' for q in getattr(s,'geoms',[s]) if q.geom_type=='Polygon' for r in (q.exterior,*q.interiors))
print(word,w,h,'folds',F,'ways',len(sol),'pieces',len(P),file=sys.stderr)
print(json.dumps({'word':word,'w':w,'h':h,'folds':F,'pieces':[{'d':path(p[0]),'t':[round(v) for v in p[1:]]} for p in P]},ensure_ascii=False))
