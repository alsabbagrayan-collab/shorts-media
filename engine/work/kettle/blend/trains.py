# Detailed trains modelled in Blender (bpy): bevelled plates, rivets, louvres, fans, pipes, brake gear; AO baked with Cycles into vertex colours.
# Run: python3 trains.py [out.bin]   Coordinates are the scene's own (x across, y up, z forward, metres). Original designs, no real railway's livery.
import bpy,sys,json,math,numpy as np
PI=math.pi;OUT=sys.argv[1] if len(sys.argv)>1 else 'trains.bin'
rng=np.random.default_rng(5)
def rot(rx=0,ry=0,rz=0):
    c,s=math.cos,math.sin
    X=np.array([[1,0,0],[0,c(rx),-s(rx)],[0,s(rx),c(rx)]]);Y=np.array([[c(ry),0,s(ry)],[0,1,0],[-s(ry),0,c(ry)]]);Z=np.array([[c(rz),-s(rz),0],[s(rz),c(rz),0],[0,0,1]])
    return X@Y@Z
AX={'x':rot(0,0,-PI/2),'y':np.eye(3),'z':rot(PI/2,0,0)}
class Model:
    def __init__(s):s.b={};s.g='main'
    def put(s,V,F,mat,bev=0.,ink=0,smooth=1):
        k=(s.g,mat,round(bev,4),ink);b=s.b.setdefault(k,[[],[],0]);b[0].append(np.asarray(V,float));b[1]+= [[i+b[2] for i in f] for f in F];b[2]+=len(V)
    def box(s,c,d,mat,r=None,bev=.01,ink=0):
        x,y,z=[q/2 for q in d];V=np.array([[-x,-y,-z],[x,-y,-z],[x,y,-z],[-x,y,-z],[-x,-y,z],[x,-y,z],[x,y,z],[-x,y,z]])
        if r is not None:V=V@rot(*r).T
        s.put(V+np.array(c),[[0,3,2,1],[4,5,6,7],[0,1,5,4],[2,3,7,6],[1,2,6,5],[0,4,7,3]],mat,min(bev,min(d)*.32),ink)
    def lathe(s,c,prof,ax,mat,seg=24,r=None,bev=0,ink=0,caps=True):   # prof: [(radius, along axis)]
        V=[];n=len(prof)
        for a in range(seg):
            t=a/seg*2*PI
            for q,h in prof:V.append([q*math.cos(t),h,q*math.sin(t)])
        F=[]
        for a in range(seg):
            for i in range(n-1):A=a*n+i;B=((a+1)%seg)*n+i;F.append([A,A+1,B+1,B])
        if caps:
            F.append([a*n for a in range(seg)]);F.append([a*n+n-1 for a in range(seg)][::-1])
        V=np.array(V)@(AX[ax] if isinstance(ax,str) else ax).T
        if r is not None:V=V@rot(*r).T
        s.put(V+np.array(c),F,mat,bev,ink)
    def cyl(s,c,q,h,ax,mat,seg=24,r2=None,r=None,bev=.008,ink=0):
        b=min(bev,q*.3,h*.3);r2=q if r2 is None else r2;s.lathe(c,[(q-b,-h/2),(q,-h/2+b),(r2,h/2-b),(max(r2-b,.001),h/2)],ax,mat,seg,r,0,ink)
    def tube(s,P,q,mat,seg=8,ink=0,sub=1):
        P=np.array(P,float)
        if sub>1:   # catmull-rom
            Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[]
            for i in range(1,len(Q)-2):
                for k in range(sub):
                    t=k/sub;a,b,c,d=Q[i-1:i+3];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
            P=np.array(o+[P[-1]])
        T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1)[:,None]+1e-9;u=np.array([0,1,0.]) if abs(T[0][1])<.9 else np.array([1.,0,0]);V=[];n=len(P)
        for i in range(n):
            u=u-T[i]*(u@T[i]);u/=np.linalg.norm(u)+1e-9;w=np.cross(T[i],u)
            for a in range(seg):V.append(P[i]+q*(math.cos(a/seg*2*PI)*u+math.sin(a/seg*2*PI)*w))
        F=[[i*seg+a,i*seg+(a+1)%seg,(i+1)*seg+(a+1)%seg,(i+1)*seg+a] for i in range(n-1) for a in range(seg)]+[list(range(seg))[::-1],[(n-1)*seg+a for a in range(seg)]]
        s.put(V,F,mat,0,ink)
    def torus(s,c,R,q,ax,mat,seg=28,sg2=8,r=None):
        s.lathe(c,[(R+q*math.cos(a/sg2*2*PI),q*math.sin(a/sg2*2*PI)) for a in range(sg2+1)],ax,mat,seg,r,caps=False)
    def dome(s,c,q,ax,sg,mat,h=.55,seg=6):   # rivet / bolt head pointing along +-axis
        i='xyz'.index(ax);R=np.zeros((3,3));o=[j for j in range(3) if j!=i];V=[]
        for f,hh in((1,0),(.72,h*.72)):
            for a in range(seg):
                p=[0,0,0];p[o[0]]=q*f*math.cos(a/seg*2*PI);p[o[1]]=q*f*math.sin(a/seg*2*PI);p[i]=sg*q*hh;V.append(p)
        p=[0,0,0];p[i]=sg*q*h;V.append(p);F=[]
        for a in range(seg):b=(a+1)%seg;F+=[[a,b,seg+b,seg+a],[seg+a,seg+b,2*seg]]
        s.put(np.array(V)+np.array(c),F,mat,0,0)
    def coil(s,c,R,h,q,mat,turns=5):
        s.tube([[c[0]+R*math.cos(t*2*PI*turns),c[1]-h/2+h*t,c[2]+R*math.sin(t*2*PI*turns)] for t in np.linspace(0,1,turns*12)],q,mat,6)
    # riveted plate on a side wall (x = +-X), painted with the body colours
    def plate(s,sd,X,z0,z1,y0,y1,mat,t=.013,riv=.15,rm=None,inset=.05,rq=.018):
        s.box([sd*(X+t/2-.004),(y0+y1)/2,(z0+z1)/2],[t+.008,y1-y0,z1-z0],mat,bev=.007)
        if riv:
            x=sd*(X+t);m=rm or mat
            nz=max(1,round((z1-z0-2*inset)/riv));ny=max(1,round((y1-y0-2*inset)/riv))
            for i in range(nz+1):
                z=z0+inset+(z1-z0-2*inset)*i/nz
                for y in(y0+inset,y1-inset):s.dome([x,y,z],rq,'x',sd,m)
            for i in range(1,ny):
                y=y0+inset+(y1-y0-2*inset)*i/ny
                for z in(z0+inset,z1-inset):s.dome([x,y,z],rq,'x',sd,m)
    def louvre(s,sd,X,z0,z1,y0,y1,n,mat,back='dark',fr=.045):
        zc=(z0+z1)/2;L=z1-z0;s.box([sd*(X+.004),(y0+y1)/2,zc],[.014,y1-y0,L],back,bev=0)
        for y in(y0,y1):s.box([sd*(X+.02),y,zc],[.05,fr,L+fr],mat,bev=.01)
        for z in(z0,z1):s.box([sd*(X+.02),(y0+y1)/2,z],[.05,y1-y0+fr,fr],mat,bev=.01)
        for i in range(n):s.box([sd*(X+.022),y0+(i+.55)*(y1-y0)/n,zc],[.052,.012,L],mat,r=(0,0,sd*.75),bev=.003)
    def fan(s,c,q,rim='steel'):
        x,y,z=c;s.lathe(c,[(q*1.1,-.1),(q*1.1,.02),(q*1.05,.07),(q*.98,.07),(q*.96,.0),(q*.96,-.1)],'y',rim,36);s.cyl([x,y-.06,z],q*.96,.04,'y','dark',30)
        for i in range(8):s.box([x+math.cos(i*PI/4)*q*.5,y-.015,z+math.sin(i*PI/4)*q*.5],[q*.86,.012,q*.24],'iron',r=(0,-i*PI/4,0),bev=.004)
        s.cyl([x,y+.01,z],q*.2,.1,'y','iron',18)
        for f in(.36,.56,.76,.93):s.torus([x,y+.065,z],q*f,.011,'y',rim,30,6)
        for i in range(6):s.tube([[x+math.cos(i*PI/6)*q,y+.068,z+math.sin(i*PI/6)*q],[x-math.cos(i*PI/6)*q,y+.068,z-math.sin(i*PI/6)*q]],.011,rim,6)
        for i in range(12):s.dome([x+math.cos(i*PI/6)*q*1.03,y+.07,z+math.sin(i*PI/6)*q*1.03],.018,'y',1,rim)
    def horn(s,c,l,mat='brass'):s.lathe(c,[(.03,-.1),(.05,-.08),(.05,.0),(.028,.04),(.032,l*.55),(.05,l*.8),(.085,l*.95),(.115,l),(.1,l),(.03,l*.86)],rot(PI/2,0,0),mat,20)
    def hose(s,x,z,sg=1):
        for dx in(-.09,.03,.15):s.tube([[x+dx,1.24,z],[x+dx,1.2,z+.14],[x+dx*1.1,.98,z+.22],[x+dx*1.2,.8,z+.13]],.024,'rubber',8,sub=6);s.cyl([x+dx,1.25,z+.02],.036,.05,'z','brass',10);s.box([x+dx*1.2,.78,z+.12],[.05,.09,.06],'red',bev=.012)
    def coupler(s,z,sg):
        s.box([0,1.12,z+sg*.18],[.22,.24,.55],'iron',bev=.02,ink=1);s.box([0,1.12,z+sg*.52],[.36,.3,.18],'iron',bev=.035,ink=1);s.box([-.15,1.12,z+sg*.68],[.12,.28,.22],'iron',bev=.035);s.box([.12,1.12,z+sg*.66],[.1,.24,.15],'steel',bev=.03);s.cyl([.14,1.12,z+sg*.62],.06,.36,'y','steel',14)
        s.tube([[-1.15,1.02,z+sg*.05],[-.3,1.02,z+sg*.05],[-.12,1.16,z+sg*.3]],.018,'steel',8);s.box([0,1.12,z],[.62,.5,.06],'steel',bev=.012)
        for x in(-.25,.25):
            for y in(.95,1.29):s.dome([x,y,z+sg*.03],.03,'z',sg,'steel')
    def plow(s,z,mat,alt=None,w=1.5,y0=.34,y1=1.26):
        nu,nv=22,10
        for sd in(-1,1):
            for m in(mat,alt):
                if m is None:continue
                V=[];F=[]
                for i in range(nu+1):
                    for j in range(nv+1):
                        u,v=i/nu,j/nv;V.append([sd*u*w,y0+(y1-y0)*v-.05*u*(1-v),z+.52*(1-u)**1.15+.16*(1-math.sin(v*PI*.5))-.0])
                for i in range(nu):
                    for j in range(nv):
                        if alt and (int((i/nu*w*2.6+j/nv*(y1-y0)*2.6))%2==0)!=(m==mat):continue
                        a=i*(nv+1)+j;f=[a,a+nv+1,a+nv+2,a+1];F.append(f if sd>0 else f[::-1])
                s.put(V,F,m,0,0)
                V2=np.array(V)-np.array([0,0,.05]);s.put(V2,[f[::-1] for f in F],m,0,1)
            for i in range(9):
                u=.06+i*.112;s.dome([sd*u*w,y1-.07,z+.52*(1-u)**1.15+.02],.022,'z',1,'steel')
            s.tube([[sd*u*w,y1,z+.52*(1-u)**1.15-.02] for u in np.linspace(0,1,14)],.028,'steel',8);s.tube([[sd*u*w,y0-.05*u,z+.52*(1-u)**1.15+.15] for u in np.linspace(0,1,14)],.034,'steel',8)
            for u in(.3,.7):s.box([sd*u*w,(y0+y1)/2,z+.52*(1-u)**1.15-.12],[.05,.8,.25],'iron',bev=.01)
        s.box([0,(y0+y1)/2,z+.56],[.07,y1-y0,.1],'steel',r=(.0,PI/4,0),bev=.015)
    def truck(s,zc,ax,wr=.5):
        for sd in(-1,1):
            x=sd*1.14;L=ax[-1]-ax[0]
            s.box([x,1.17,zc],[.15,.2,L+1.05],'black',bev=.03,ink=1)
            for a,b in zip(ax,ax[1:]):
                m=zc+(a+b)/2;s.box([x,.98,m],[.13,.2,(b-a)*.42],'black',bev=.03,ink=1);s.box([x,1.09,m],[.13,.12,(b-a)*.62],'black',bev=.03)
                for dz in(-.13,.13):s.coil([sd*1.25,1.06,m+dz],.075,.3,.018,'steel',5)
                s.box([sd*1.25,1.235,m],[.2,.04,.5],'iron',bev=.01);s.box([sd*1.25,.885,m],[.2,.04,.5],'iron',bev=.01)
                for dz in(-.2,.2):
                    for y in(.96,1.17):s.dome([sd*1.225,y,m+dz*1.0],.02,'x',sd,'steel')
            for a in ax:
                z=zc+a;s.box([sd*1.17,.93,z],[.18,.34,.36],'iron',bev=.03,ink=1);s.cyl([sd*1.29,.93,z],.135,.09,'x','steel',22,bev=.02);s.cyl([sd*1.345,.93,z],.06,.05,'x','iron',14)
                for q in range(6):s.dome([sd*1.335,.93+.1*math.sin(q*PI/3),z+.1*math.cos(q*PI/3)],.017,'x',sd,'brass')
                for dz in(-.21,.21):s.box([sd*1.13,.9,z+dz],[.14,.42,.05],'black',bev=.012)
                s.box([sd*.8,.96,z+wr+.05],[.13,.34,.07],'iron',r=(-.12,0,0),bev=.015);s.box([sd*.8,1.2,z+wr+.02],[.06,.3,.06],'steel',bev=.01)
                s.tube([[sd*.98,1.25,z-wr*.55],[sd*.95,.9,z-wr*.8],[sd*.85,.58,z-wr*.72]],.02,'steel',8,sub=5)
            z=zc+ax[-1]+.42;s.cyl([sd*1.27,1.17,z],.085,.34,'z','brass',18,bev=.02);s.cyl([sd*1.27,1.17,z-.24],.022,.2,'z','steel',8);s.tube([[sd*1.27,1.25,z+.1],[sd*1.27,1.36,z+.02],[sd*1.18,1.42,z-.25]],.016,'copper',7,sub=5)
            z=zc+ax[0]-.42;s.cyl([sd*1.27,1.17,z],.085,.34,'z','brass',18,bev=.02);s.cyl([sd*1.27,1.17,z+.24],.022,.2,'z','steel',8)
            s.tube([[sd*1.22,1.29,zc-L/2-.4],[sd*1.22,1.29,zc+L/2+.4]],.016,'copper',7)
        s.box([0,1.1,zc],[1.9,.24,L*.62 if L>2 else .7],'dark',bev=.03)
        for a in ax:s.cyl([0,.96,zc+a],.09,1.55,'x','steel',14)
    def wheel(s):
        s.g='wheel'
        for o in(1,-1):pass
        s.lathe([0,0,0],[(.09,-.13),(.13,-.12),(.13,-.07),(.2,-.045),(.38,-.045),(.415,-.075),(.5,-.075),(.5,.045),(.535,.052),(.535,.08),(.4,.08),(.37,.05),(.2,.05),(.13,.075),(.13,.12),(.09,.13)],'x','steel',40)
        for sd in(-1,1):
            for q in range(8):s.lathe([sd*.05,.29*math.sin(q*PI/4),.29*math.cos(q*PI/4)],[(.05,-.006),(.05,.006)],'x','dark',14)
            for q in range(8):s.dome([sd*.12,.108*math.sin(q*PI/4+.2),.108*math.cos(q*PI/4+.2)],.013,'x',sd,'iron')
        s.g='main'
# rounded-box cross sections lofted along z; returns ring so bands and shells share the same profile
def ring(w,y0,y1,r,o=0.):
    r=min(r,w-.01,(y1-y0)/2-.01);W,H=w-r,(y1-y0)/2-r;cy=(y0+y1)/2;P=[]
    arc=lambda cx,c2,a0:[P.append([cx+math.cos(a0+i/8*PI/2)*(r+o),c2+math.sin(a0+i/8*PI/2)*(r+o)]) for i in range(9)]
    seg=lambda a,b,n:[P.append([a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n]) for i in range(1,n)]
    arc(W,cy+H,0);seg([W,y1+o],[-W,y1+o],8);arc(-W,cy+H,PI/2);seg([-w-o,cy+H],[-w-o,cy-H],16);arc(-W,cy-H,PI);seg([-W,y0-o],[W,y0-o],4);arc(W,cy-H,PI*1.5);seg([w+o,cy-H],[w+o,cy+H],16)
    return np.array(P)
def loft(M,zs,f,mat,o=0.,keep=None,ink=0,caps=True):
    R=[ring(*f(z),o) for z in zs];n=len(R[0]);V=np.vstack([np.c_[r,np.full(n,z)] for r,z in zip(R,zs)]);F=[]
    for k in range(len(zs)-1):
        for i in range(n):
            q=[k*n+i,k*n+(i+1)%n,(k+1)*n+(i+1)%n,(k+1)*n+i]
            if keep is None or all(keep(V[j]) for j in q):F.append(q)
    if caps and keep is None:F+=[list(range(n))[::-1],[(len(zs)-1)*n+i for i in range(n)]]
    M.put(V,F,mat,0,ink)
def band(M,z,w,f,mat,o=.018,ymin=3.6,riv=0):
    k=lambda v:v[1]>ymin;loft(M,[z-w/2,z-w/2+.008,z+w/2-.008,z+w/2],f,mat,o,k)
    if riv:
        for p in ring(*f(z),o)[::3]:
            if p[1]>ymin and abs(p[0])<f(z)[0]*.86:M.dome([p[0],p[1],z],.014,'y',1,mat)
def roofrail(M,x,y,z0,z1,mat='steel'):
    M.tube([[x,y,z0],[x,y,z1]],.016,mat,8)
    for z in np.linspace(z0,z1,max(2,round((z1-z0)/.9)+1)):M.tube([[x,y,z],[x*.985,y-.07,z]],.014,mat,6)

# ================= HER streamliner, No. 8
A=Model()
def fA(z):
    if z<=-7:t=(-7-z)/.2;return(1.45-.12*t*t,1.25+.07*t,4.35-.12*t*t,.55)
    if z<=4.08:return(1.45,1.25,4.35,.55)
    if z<=5.02:t=(z-4.08)/.94;return(1.45-.02*t,1.25,4.35-1.05*t,.55-.02*t)
    t=min(1,(z-5.02)/2.16);return(1.43*max(.02,1-t**2.7)**.44,1.25+.55*t**5,1.86+1.44*max(.0005,1-t**2.5)**.5,.55+.12*t)
zs=list(np.arange(-7.2,-7,.05))+list(np.arange(-7,4.05,.17))+[4.08]+list(np.linspace(4.12,5.02,8))+[5.02+2.16*(1-(1-i/26)**1.7) for i in range(1,27)]
loft(A,zs,fA,'paint',ink=1)
P=[(-6.95,-6.36),(-6.28,-4.92),(-4.84,-3.3),(-3.22,-1.86),(-1.78,-.8),(-.72,.5),(.58,1.62)]
for sd in(-1,1):
    for i,(a,b) in enumerate(P):
        A.plate(sd,1.45,a,b,2.52,3.72,'paint');A.plate(sd,1.45,a,b,1.42,2.45,'paint')
    A.plate(sd,1.45,2.7,4.0,1.42,2.6,'paint')
    for z in(-5.6,-4.07,-2.54):A.louvre(sd,1.458,z-.52,z+.52,2.68,3.56,11,'orangeD')
    for z in(-5.6,-2.54,1.1):   # hatches with hinges and latch
        A.plate(sd,1.46,z-.3,z+.3,1.52,2.0,'paint',t=.022,riv=0)
        for dz in(-.2,.2):A.cyl([sd*1.487,2.0,z+dz],.016,.1,'z','steel',8)
        A.box([sd*1.497,1.6,z],[.02,.05,.1],'steel',bev=.006);A.tube([[sd*1.49,1.62,z-.05],[sd*1.525,1.62,z-.04],[sd*1.525,1.62,z+.04],[sd*1.49,1.62,z+.05]],.009,'steel',6)
    # drip rail, belt mouldings
    A.box([sd*1.475,3.76,-1.45],[.05,.035,11.1],'steel',bev=.01);A.box([sd*1.468,2.485,-1.45],[.028,.03,11.1],'yellow',bev=.008);A.box([sd*1.46,1.38,-1.45],[.03,.04,11.1],'steel',bev=.01)
    # porthole
    A.lathe([sd*1.462,3.12,-1.3],[(.30,-.01),(.30,.03),(.315,.045),(.36,.045),(.385,.025),(.39,-.01)],rot(0,0,-sd*PI/2),'brass',36);A.cyl([sd*1.468,3.12,-1.3],.3,.02,'x','glass',30)
    for q in range(12):A.dome([sd*1.505,3.12+.338*math.sin(q*PI/6),-1.3+.338*math.cos(q*PI/6)],.015,'x',sd,'brass')
    # cab door with window, kick plate, handle, handrails, ladder
    A.box([sd*1.452,2.72,2.15],[.05,2.04,.8],'orangeD',bev=.02);A.box([sd*1.48,3.3,2.15],[.03,.62,.56],'steel',bev=.012);A.box([sd*1.486,3.3,2.15],[.03,.52,.46],'glow',bev=.004);A.box([sd*1.48,1.95,2.15],[.02,.36,.64],'steel',bev=.008);A.box([sd*1.48,2.5,2.15],[.02,.5,.56],'orangeD',bev=.012)
    for y in(1.95,2.7,3.5):A.cyl([sd*1.485,y,2.53],.02,.14,'y','steel',10)
    A.lathe([sd*1.48,2.62,1.87],[(.05,0),(.05,.012),(.02,.02),(.02,.05),(.042,.06),(.046,.08),(.02,.095)],rot(0,0,-sd*PI/2),'brass',16)
    for z in(1.70,2.6):
        A.tube([[sd*1.45,3.74,z],[sd*1.57,3.7,z],[sd*1.57,1.5,z],[sd*1.45,1.44,z]],.026,'steel',10,sub=4)
        for y in(3.72,1.46):A.cyl([sd*1.465,y,z],.05,.03,'x','steel',12)
        for y in(2.6,):A.box([sd*1.51,y,z],[.12,.03,.03],'steel',bev=.006)
    for z in(1.83,2.47):A.box([sd*1.6,.98,z],[.05,1.1,.05],'steel',bev=.012);A.box([sd*1.52,1.5,z],[.2,.05,.05],'steel',bev=.01)
    for i in range(4):
        y=.5+i*.32;A.box([sd*1.58,y,2.15],[.27,.025,.6],'steel',bev=.006)
        for q in range(7):A.box([sd*1.58,y+.017,1.9+q*.083],[.25,.014,.014],'iron',bev=.003)
    # cab side window: frame, gasket, sash, sill, sunshade, mirror
    for y in(3.68,2.72):A.box([sd*1.475,y,3.35],[.07,.09,1.06],'cream',bev=.018)
    for z in(2.83,3.35,3.87):A.box([sd*1.475,3.2,z],[.07 if z!=3.35 else .05,.92,.09 if z!=3.35 else .05],'cream',bev=.016)
    A.box([sd*1.455,3.2,3.35],[.03,.9,1.0],'glow',bev=0);A.box([sd*1.5,2.64,3.35],[.2,.05,1.16],'navy',bev=.015);A.box([sd*1.54,3.79,3.35],[.24,.022,1.14],'navy',r=(0,0,-sd*.35),bev=.008)
    for z in(2.85,3.85):A.tube([[sd*1.47,3.6,z],[sd*1.62,3.74,z]],.01,'steel',6)
    A.tube([[sd*1.44,3.42,4.12],[sd*1.62,3.44,4.2],[sd*1.66,3.42,4.2]],.012,'steel',6);A.box([sd*1.67,3.3,4.2],[.03,.26,.16],'black',bev=.012);A.box([sd*1.67,3.3,4.188],[.02,.22,.13],'steel',bev=.004)
    # windshield: gasket, glass, centre bar, wipers
    th=-math.atan2(.94,1.05);n=np.array([0,.667,.745]);c=np.array([sd*.5,3.86,4.52])
    A.box(c+n*.02,[.84,.88,.07],'cream',r=(th,0,0),bev=.03);A.box(c+n*.05,[.72,.76,.05],'rubber',r=(th,0,0),bev=.02);A.box(c+n*.066,[.66,.7,.04],'glass',r=(th,0,0),bev=.01)
    up=np.array([0,.745,-.667]);b=c+n*.1-up*.36+np.array([-sd*.1,0,0]);t=b+up*.5+np.array([sd*.2,0,0]);A.tube([b,t],.012,'black',6);A.cyl(b,.035,.05,'z','steel',10);A.tube([t-up*.3+np.array([-sd*.02,0,0]),t+up*.12+np.array([sd*.03,0,0])],.016,'rubber',6)
    # nose: twin lamps, number boards, grab irons, louvre, class lamp
    A.lathe([sd*.6,2.56,6.74],[(.2,-.2),(.215,.06),(.2,.1),(.165,.1),(.14,.03),(.05,.0),(.001,0)],rot(PI/2,0,0),'steel',28,caps=False);A.lathe([sd*.6,2.56,6.74],[(.16,.05),(.155,.075),(.1,.1),(.001,.11)],rot(PI/2,0,0),'lamp',26,caps=False)
    A.box([sd*1.0,3.09,5.95],[.42,.27,.5],'navy',r=(0,sd*.5,0),bev=.04);A.box([sd*1.09,3.09,6.13],[.36,.2,.2],'cream',r=(0,sd*.5,0),bev=.015)
    for y in(1.95,2.2,2.45):A.tube([[sd*1.3,y,5.86],[sd*1.37,y+.0,5.9],[sd*1.3,y,6.16],[sd*1.2,y,6.16]],.014,'steel',7,sub=3)
    A.cyl([sd*.95,2.94,6.3],.05,.12,'z','red',16);A.dome([sd*.95,2.94,6.36],.045,'z',1,'lampR',h=.8,seg=12)
    # underframe: air tank with straps, pipes, skirt with bolts
    A.lathe([sd*1.03,1.0,-2.35],[(.05,-.95),(.2,-.92),(.27,-.8),(.27,.8),(.2,.92),(.05,.95)],'z','navy',26,ink=1)
    for z in(-2.95,-2.35,-1.75):A.torus([sd*1.03,1.0,z],.275,.018,'z','steel',28,6)
    for k,y in enumerate((1.33,1.27)):A.tube([[sd*(1.3+k*.05),y,-3.2],[sd*(1.3+k*.05),y,1.7]],.02,'copper' if k else 'steel',8)
    for z in np.arange(-3,1.7,.75):A.box([sd*1.33,1.3,z],[.13,.14,.03],'iron',bev=.008)
    A.tube([[sd*1.2,1.18,-1.5],[sd*1.3,1.1,-1.35],[sd*1.3,1.24,-1.2]],.018,'copper',7,sub=5)
# roof
for z in np.arange(-6.7,3.9,1.16):band(A,z,.09,fA,'cream',riv=1)
for z in(-5.9,-4.45):A.fan([0,4.42,z],.6)
A.box([0,4.4,-3.2],[1.1,.14,.95],'cream',bev=.04)
for i in range(9):A.box([0,4.48,-3.6+i*.1],[.92,.05,.018],'iron',r=(.5,0,0),bev=.004)
for z in(-2.2,-.9):A.lathe([0,4.3,z],[(.36,0),(.36,.07),(.27,.12),(.24,.34),(.27,.4),(.24,.4),(.2,.3),(.19,.1)],'y','black',26,ink=1);[A.dome([.31*math.cos(q*PI/4),4.37,z+.31*math.sin(q*PI/4)],.02,'y',1,'steel') for q in range(8)]
A.box([0,4.4,.6],[.7,.1,.9],'cream',bev=.03);A.box([0,4.46,.6],[.6,.03,.8],'steel',bev=.01)
for sd in(-1,1):
    roofrail(A,sd*.78,4.42,-6.6,2.6)
    for z in(-6.3,-1.5,3.0):A.torus([sd*.5,4.4,z],.06,.016,'x','steel',16,6)
A.box([0,4.4,3.0],[.62,.07,.3],'black',bev=.02)
for x,l in((-.22,.55),(0,.75),(.22,.6)):A.horn([x,4.54,3.0],l);A.cyl([x,4.46,3.0],.03,.12,'y','brass',10)
A.lathe([.72,4.36,2.2],[(.2,0),(.21,.02),(.17,.08),(.13,.2),(.09,.28),(.03,.31),(.03,.36),(.001,.37)],'y','brass',26);A.box([.72,4.3,2.2],[.5,.05,.1],'black',bev=.012)
A.cyl([-.7,4.5,2.3],.012,.5,'y','black',6);A.cyl([-.7,4.33,2.3],.05,.05,'y','black',12)
# headlight, nose seam, anticlimber, buffer beam
A.lathe([0,2.72,6.7],[(.42,-.05),(.42,.2),(.4,.26),(.34,.28),(.3,.2),(.14,.12),(.001,.1)],rot(PI/2,0,0),'steel',40,caps=False);A.lathe([0,2.72,6.7],[(.33,.24),(.3,.27),(.2,.31),(.001,.33)],rot(PI/2,0,0),'lamp',34,caps=False)
for q in range(12):A.dome([.385*math.cos(q*PI/6),2.72+.385*math.sin(q*PI/6),6.965],.018,'z',1,'steel')
A.box([0,1.3,6.6],[2.55,.16,.5],'black',bev=.03,ink=1)
for i in range(3):A.box([0,1.4+i*.055,6.86],[1.5,.022,.32],'steel',bev=.006)
A.plow(6.95,'red');A.coupler(7.1,1);A.hose(.5,7.0);A.hose(-.62,7.0);A.coupler(-7.2,-1)
for z in np.linspace(5.3,6.6,9):   # nose rivet arcs
    w,y0,y1,r=fA(z)
    for sd in(-1,1):A.dome([sd*(w-.002),2.0,z],.014,'x',sd,'paint')
# fuel tank
loft(A,[-.98,-.9,0,.9,1.8,2.3-.4,1.92],lambda z:(1.12,.55,1.27,.2),'black',ink=1)
for z in(-.6,.5,1.6):loft(A,[z-.04,z+.04],lambda z:(1.12,.55,1.27,.2),'steel',.012,caps=False)
for sd in(-1,1):A.cyl([sd*1.13,1.08,1.2],.07,.08,'x','red',16);A.box([sd*1.13,.88,.05],[.04,.34,.09],'steel',bev=.01);A.box([sd*1.145,.88,.05],[.03,.28,.045],'lamp',bev=.004)
A.truck(-4.6,[-1.25,0,1.25]);A.truck(3.6,[-1.25,0,1.25]);A.wheel()

# ================= HIS hood unit, No. 21
N=Model()
hd=lambda z:(1.0-(.04 if z<-6.66 else 0),1.7,3.92-(.05 if z<-6.66 else 0),.16);cb=lambda z:(1.5-.05*(abs(z-2.8)>1.2),1.68,4.5-.07*(abs(z-2.8)>1.2),.24);shd=lambda z:(1.0-.1*max(0,(z-6)/.25)**2,1.7,3.1-.1*max(0,(z-6)/.25)**2,.16)
N.g='hood';loft(N,[-6.72,-6.66]+list(np.arange(-6.6,1.61,.17)),hd,'paint',ink=1)
for sd in(-1,1):
    for i in range(9):
        z0=-6.55+i*.9;z1=z0+.84
        if sd>0 and i in(6,):   # clear plate behind the STOP panel
            N.plate(sd,1.0,z0,z1,1.8,3.62,'paint',riv=.12);continue
        N.plate(sd,1.0,z0,z1,1.8,3.62,'paint',t=.02,riv=.12,rq=.016)
        for y in(2.0,2.7,3.4):N.cyl([sd*1.028,y,z0+.012],.017,.13,'y','steel',9);N.box([sd*1.026,y,z0+.07],[.012,.05,.1],'paint',bev=.004)
        for q in range(6):
            y=2.95+q*.095;N.box([sd*1.026,y,(z0+z1)/2+.02],[.05,.012,.58],'paint',r=(0,0,sd*.7),bev=.003);N.box([sd*1.021,y+.02,(z0+z1)/2+.02],[.006,.05,.58],'dark',bev=0)
        N.box([sd*1.03,2.5,z1-.1],[.02,.2,.06],'steel',bev=.008);N.tube([[sd*1.03,2.58,z1-.1],[sd*1.07,2.56,z1-.1],[sd*1.07,2.44,z1-.1],[sd*1.03,2.42,z1-.1]],.011,'steel',7,sub=3)
        for y in(2.15,):
            N.box([sd*1.022,y,(z0+z1)/2],[.012,.4,.62],'paint',bev=.008)
    N.box([sd*1.01,3.72,-2.55],[.05,.03,8.2],'steel',bev=.008);N.box([sd*1.012,1.76,-2.55],[.04,.05,8.2],'black',bev=.01);roofrail(N,sd*.7,4.0,-6.4,1.3,'yellow')
for z in np.arange(-6.3,1.5,.98):band(N,z,.07,hd,'paint',.014,3.7,1)
for z in(-5.4,-3.9):N.fan([0,4.0,z],.6)
N.lathe([0,3.86,-.9],[(.4,0),(.4,.08),(.3,.13),(.25,.45),(.29,.53),(.25,.53),(.2,.4),(.19,.1)],'y','black',26,ink=1)
N.box([0,3.95,-2.5],[1.2,.1,.8],'steel',bev=.02)
for i in range(8):N.box([0,4.01,-2.8+i*.086],[1.05,.045,.014],'iron',r=(.5,0,0),bev=.003)
for z in(.3,.9):N.lathe([.35,3.9,z],[(.13,0),(.13,.06),(.08,.09),(.001,.1)],'y','yellow',18)
for i in range(7):N.box([-.6+i*.2,2.9,-6.75],[.12,1.2,.02],'iron',bev=.006)
N.g='main'
loft(N,[1.55,1.6]+list(np.arange(1.7,3.95,.15))+[4.0,4.05],cb,'cab',ink=1);loft(N,list(np.linspace(4.0,6.0,12))+[6.08,6.15,6.2,6.25],shd,'cab',ink=1)
for sd in(-1,1):
    N.plate(sd,1.5,1.68,2.2,1.78,4.2,'cab',riv=.12);N.plate(sd,1.5,3.4,3.92,1.78,4.2,'cab',riv=.12);N.plate(sd,1.5,2.24,3.36,1.78,3.02,'cab',riv=.12)
    for y in(4.06,3.17):N.box([sd*1.52,y,2.8],[.07,.08,.98],'white',bev=.016)
    for z in(2.35,3.25):N.box([sd*1.52,3.615,z],[.07,.92,.08],'white',bev=.016)
    N.box([sd*1.505,3.615,2.8],[.03,.85,.86],'glassN',bev=0);N.box([sd*1.525,3.615,2.8],[.035,.85,.04],'white',bev=.01);N.box([sd*1.56,3.09,2.8],[.2,.05,1.1],'black',bev=.014);N.box([sd*1.6,4.2,2.8],[.26,.02,1.2],'black',r=(0,0,-sd*.3),bev=.007)
    N.box([sd*1.525,4.3,2.8],[.05,.03,2.3],'steel',bev=.008)
    for y in(2.0,2.9):N.tube([[sd*1.5,y+.5,2.08],[sd*1.6,y+.48,2.08],[sd*1.6,y+.02,2.08],[sd*1.5,y,2.08]],.016,'yellow',8,sub=3)
    N.box([sd*.82,3.72,4.06],[.7,.78,.08],'white',bev=.03);N.box([sd*.82,3.72,4.09],[.6,.68,.06],'rubber',bev=.02);N.box([sd*.82,3.72,4.105],[.54,.62,.05],'glassN',bev=.008);N.tube([[sd*.95,3.46,4.15],[sd*.72,3.92,4.15]],.011,'black',6)
    # short hood side doors, sand filler
    N.plate(sd,1.0,4.15,4.95,1.85,2.92,'cab',t=.018);N.plate(sd,1.0,5.03,5.9,1.85,2.92,'cab',t=.018)
    N.box([sd*1.03,2.4,4.85],[.03,.16,.05],'steel',bev=.008);N.lathe([sd*.45,3.08,5.2],[(.14,0),(.14,.07),(.08,.1),(.001,.11)],'y','steel',18)
    # deck: beam, tread bars, hazard edge, steps with grating, stanchions
    N.box([sd*1.27,1.69,0],[.52,.03,13.9],'iron',bev=.006)
    for z in np.arange(-6.85,6.9,.14):N.box([sd*1.27,1.712,z],[.42,.012,.022],'steel',r=(0,.7*(1 if int(round(z/.14))%2 else -1),0),bev=.003)
    N.box([sd*1.54,1.58,0],[.05,.24,14.1],'yellow',bev=.012,ink=1);N.box([sd*1.545,1.69,0],[.06,.03,14.1],'white',bev=.008)
    for z in np.arange(-6.8,6.9,.42):N.dome([sd*1.565,1.58,z],.018,'x',sd,'yellow')
    for zz in(6.6,-6.6):
        for i in range(4):
            y=.46+i*.32;N.box([sd*1.27,y,zz],[.5,.03,.42],'iron',bev=.006)
            for q in range(6):N.box([sd*1.27,y+.02,zz-.17+q*.068],[.46,.014,.014],'steel',bev=.003)
        for dz in(-.22,.22):N.box([sd*1.52,1.0,zz+dz],[.045,1.24,.045],'yellow',bev=.012);N.box([sd*1.02,1.0,zz+dz],[.045,1.24,.045],'black',bev=.012)
        N.tube([[sd*1.52,1.62,zz+.24*np.sign(zz)],[sd*1.52,2.6,zz+.24*np.sign(zz)],[sd*1.2,2.7,zz+.24*np.sign(zz)],[sd*1.0,2.3,zz+.24*np.sign(zz)]],.024,'yellow',9,sub=4)
    # tank, air reservoirs, pipes, battery box (kept clear round the drain valve)
    for z0,z1 in((-2.35,-1.2),(0,1.15)):
        N.lathe([sd*1.12,1.24,(z0+z1)/2],[(.04,-(z1-z0)/2),(.13,-(z1-z0)/2+.03),(.17,-(z1-z0)/2+.1),(.17,(z1-z0)/2-.1),(.13,(z1-z0)/2-.03),(.04,(z1-z0)/2)],'z','teal',22)
        for z in(z0+.25,z1-.25):N.torus([sd*1.12,1.24,z],.175,.014,'z','steel',24,6)
    N.tube([[sd*1.32,1.42,-6.2],[sd*1.32,1.42,6.0]],.02,'steel',8);N.tube([[sd*1.38,1.4,-2.4],[sd*1.38,1.4,-1.3],[sd*1.3,1.2,-1.2]],.016,'copper',7,sub=4)
    N.cyl([sd*1.12,.86,.75],.075,.1,'x','red',16);N.box([sd*1.36,.93,-1.9],[.03,.36,.09],'steel',bev=.01);N.box([sd*1.37,.93,-1.9],[.03,.3,.045],'lamp',bev=.004)
loft(N,[-2.3,-2.2,-1.2,-.2,.8,1.0,1.1],lambda z:(1.35,.68,1.25,.12),'teal',ink=1)
for z in(-1.95,-1.35,.25,.85):loft(N,[z-.035,z+.035],lambda z:(1.35,.68,1.25,.12),'yellow',.012,caps=False)
N.box([0,1.5,0],[2.9,.26,14.1],'black',bev=.02,ink=1)
for z in(1.72,2.6,3.5):band(N,z,.07,cb,'cab',.014,4.2,1)
N.box([-.25,4.56,3.1],[.75,.07,.26],'black',bev=.02);N.horn([-.42,4.68,3.1],.7);N.horn([-.1,4.68,3.1],.52)
N.lathe([.6,4.5,2.4],[(.13,0),(.13,.06),(.1,.07)],'y','steel',20);N.lathe([.6,4.57,2.4],[(.095,0),(.095,.12),(.06,.18),(.001,.2)],'y','lampY',20,caps=False)
N.box([0,4.52,1.95],[.8,.08,.35],'steel',bev=.02);N.cyl([-.9,4.75,2.2],.012,.55,'y','black',6)
# front end: lamp housing, door, handbrake wheel, class lamps, cut levers
N.box([0,2.72,6.26],[.86,.44,.1],'steel',bev=.05)
for sd in(-1,1):
    N.lathe([sd*.22,2.72,6.3],[(.18,-.05),(.18,.05),(.165,.07),(.14,.06),(.12,.01),(.001,-.01)],rot(PI/2,0,0),'steel',26,caps=False);N.lathe([sd*.22,2.72,6.3],[(.135,.03),(.12,.055),(.001,.08)],rot(PI/2,0,0),'lampN',24,caps=False)
    N.cyl([sd*.72,2.78,6.22],.065,.1,'z','black',16);N.dome([sd*.72,2.78,6.27],.055,'z',1,'lampR',h=.7,seg=12)
    N.tube([[sd*1.48,2.36,6.95],[sd*.45,2.36,6.95],[sd*.45,1.7,6.95]],.026,'yellow',9)
N.box([0,1.98,6.25],[.72,.42,.05],'cab',bev=.015);N.torus([-.62,2.2,6.36],.16,.018,'z','iron',22,7)
for q in range(4):N.tube([[-.62,2.2,6.36],[-.62+.16*math.cos(q*PI/2+.4),2.2+.16*math.sin(q*PI/2+.4),6.36]],.011,'iron',6)
N.plow(7.0,'yellow','black');N.coupler(7.1,1);N.hose(.55,7.02);N.hose(-.66,7.02);N.coupler(-7.15,-1);N.box([0,1.3,6.98],[2.9,.3,.1],'black',bev=.02)
N.truck(-4.6,[-1.25,0,1.25]);N.truck(3.9,[-1.25,0,1.25]);N.wheel()
N.g='rail'
for sd in(-1,1):
    for z0,z1 in((-6.9,1.3),(4.3,6.9)):
        N.tube([[sd*1.48,2.36,z0],[sd*1.48,2.36,z1]],.028,'yellow',9);n=round((z1-z0)/1.35)
        for i in range(n+1):z=z0+(z1-z0)*i/n;N.tube([[sd*1.48,1.7,z],[sd*1.48,2.36,z]],.022,'yellow',8);N.cyl([sd*1.48,1.72,z],.045,.05,'y','yellow',12);N.cyl([sd*1.48,2.36,z],.04,.06,'z','yellow',12)

# ================= Christmas coach
K=Model();ck=lambda z:(1.42-.04*(abs(z)>5.95),1.25+.04*(abs(z)>5.95),4.15-.05*(abs(z)>5.95),.55)
loft(K,[-6,-5.94]+list(np.arange(-5.85,5.9,.18))+[5.94,6],ck,'coach',ink=1)
for sd in(-1,1):
    for i in range(8):
        zc=-6+i*1.5+.75;h=(2.41+3.57)/2
        for y in(2.37,3.61):K.box([sd*1.435,y,zc],[.06,.075,1.22],'brass',bev=.016)
        for z in(-.585,.585):K.box([sd*1.435,h,zc+z],[.06,1.24,.07],'brass',bev=.016)
        K.box([sd*1.43,3.25,zc],[.035,.035,1.1],'brass',bev=.008);K.box([sd*1.46,2.31,zc],[.09,.035,1.26],'greenC',bev=.01)
        K.plate(sd,1.42,zc-.68,zc+.68,1.36,1.84,'coach',riv=.115,rq=.016)
        for z in np.arange(-.6,.7,.2):K.dome([sd*1.425,2.2,zc+z],.012,'x',sd,'brass')
    K.box([sd*1.445,3.86,0],[.05,.04,11.7],'brass',bev=.01);K.box([sd*1.435,1.93,0],[.035,.05,11.8],'brass',bev=.01);K.box([sd*1.41,1.27,0],[.06,.07,11.7],'black',bev=.012)
    for zz in(5.55,-5.55):
        for i in range(3):K.box([sd*1.5,.5+i*.3,zz],[.3,.03,.62],'iron',bev=.006)
        for dz in(-.33,.33):K.box([sd*1.5,.88,zz+dz],[.04,.82,.04],'black',bev=.01)
    for z0,z1,m in((-1.9,-.7,'black'),(-.5,.5,'greenC'),(.75,1.8,'black')):
        K.box([sd*1.05,.93,(z0+z1)/2],[.55,.5,z1-z0],m,bev=.03,ink=1);K.box([sd*1.33,.93,(z0+z1)/2],[.02,.38,z1-z0-.16],m,bev=.008);K.box([sd*1.345,.95,(z0+z1)/2],[.02,.05,.16],'brass',bev=.006)
        for z in(z0+.15,z1-.15):
            for y in(.78,1.08):K.dome([sd*1.342,y,z],.016,'x',sd,'steel')
    K.tube([[sd*1.25,1.14,-5.6],[sd*1.25,1.14,5.6]],.02,'copper',7)
for z in np.arange(-5.4,5.5,1.2):
    band(K,z+.6 if z<5 else z,.06,ck,'coachR',.014,3.75,0)
    for sd in(-1,1):K.lathe([sd*.48,4.12,z],[(.1,0),(.1,.05),(.05,.08),(.05,.14),(.13,.16),(.13,.2),(.06,.25),(.001,.26)],'y','steel',18)
K.box([0,1.18,0],[2.3,.22,11.6],'black',bev=.02,ink=1)
for s2 in(-1,1):
    K.g='endF' if s2>0 else 'main'
    for i in range(5):K.box([0,2.55,s2*(6.04+i*.055)],[1.34-.03*(i%2),2.5-.04*(i%2),.04],'rubber',bev=.012)
K.g='main';K.truck(-4,[-.85,.85]);K.truck(4,[-.85,.85]);K.wheel()

# ================= evaluate bevels, bake AO, write
def build(M,name):
    bpy.ops.wm.read_factory_settings(use_empty=True);sc=bpy.context.scene;obs=[]
    for (g,mat,bev,ink),(V,F,_) in M.b.items():
        me=bpy.data.meshes.new('m');me.from_pydata(np.vstack(V).tolist(),[],F);me.validate();o=bpy.data.objects.new(f'{g}|{mat}|{ink}',me);sc.collection.objects.link(o)
        bpy.context.view_layer.objects.active=o;o.select_set(True)
        bpy.ops.object.mode_set(mode='EDIT');bpy.ops.mesh.select_all(action='SELECT');
        if 'plow' not in name:bpy.ops.mesh.normals_make_consistent(inside=False)
        bpy.ops.object.mode_set(mode='OBJECT')
        if bev>0:m=o.modifiers.new('b','BEVEL');m.width=bev;m.segments=2 if bev>=.02 else 1;m.limit_method='ANGLE';m.angle_limit=.6;m.harden_normals=True
        me.shade_smooth()
        bpy.ops.object.shade_smooth_by_angle(angle=.6);
        dg=bpy.context.evaluated_depsgraph_get();n=bpy.data.meshes.new_from_object(o.evaluated_get(dg),preserve_all_data_layers=True,depsgraph=dg);o.modifiers.clear();o.data=n;o.select_set(False)
        mt=bpy.data.materials.new('x');n.materials.clear();n.materials.append(mt);obs.append(o)
    sc.render.engine='CYCLES';sc.cycles.device='CPU';sc.cycles.samples=40;sc.world=bpy.data.worlds.new('w');sc.world.light_settings.distance=.9
    # wheels sit at the origin: bake them alone; everything else together so parts shade each other
    for grp in(0,1):
        S=[o for o in obs if (o.name.startswith('wheel'))==bool(grp)]
        if not S:continue
        for o in obs:o.hide_render=o not in S
        for o in bpy.data.objects:o.select_set(False)
        for o in S:
            ca=o.data.color_attributes.new('ao','FLOAT_COLOR','CORNER');o.data.color_attributes.active_color=ca;o.select_set(True)
        bpy.context.view_layer.objects.active=S[0];bpy.ops.object.bake(type='AO',target='VERTEX_COLORS')
    parts=[];tri=0
    for o in obs:
        me=o.data;me.calc_loop_triangles();nl=len(me.loops);vi=np.empty(nl,int);me.loops.foreach_get('vertex_index',vi);co=np.empty(len(me.vertices)*3);me.vertices.foreach_get('co',co);co=co.reshape(-1,3)
        no=np.empty(nl*3);me.corner_normals.foreach_get('vector',no);no=no.reshape(-1,3);c=np.empty(nl*4);me.color_attributes['ao'].data.foreach_get('color',c);ao=c.reshape(-1,4)[:,0]
        s=np.bincount(vi,ao,len(co))/np.maximum(1,np.bincount(vi,minlength=len(co)));ao=s[vi]
        T=np.empty(len(me.loop_triangles)*3,int);me.loop_triangles.foreach_get('loops',T)
        key=np.c_[vi,np.round(no*60).astype(int)];_,first,inv=np.unique(key,axis=0,return_index=True,return_inverse=True);inv=inv.ravel()
        g,mat,ink=o.name.split('.')[0].split('|');parts.append(dict(g=g,m=mat,ink=int(ink),P=co[vi[first]].astype('<f4'),N=np.clip(np.round(no[first]*127),-127,127).astype('i1'),A=np.clip(ao[first]*255,0,255).astype('u1'),I=inv[T].astype('<u4')));tri+=len(T)//3
    print(name,'triangles',tri,'parts',len(parts),flush=True)
    if name=='her':bpy.ops.wm.save_as_mainfile(filepath='/tmp/her_loco.blend')
    return parts
hdr=[];blob=b''
for M,nm in((A,'her'),(N,'his'),(K,'coach')):
    for p in build(M,nm):
        e=dict(t=nm,g=p['g'],m=p['m'],ink=p['ink'],n=len(p['P']),i=len(p['I']))
        for k in'PNAI':
            b=p[k].tobytes();blob+=b'\0'*((-len(blob))%4);e[k]=len(blob);blob+=b
        hdr.append(e)
j=json.dumps(hdr).encode();j+=b' '*((-len(j))%4);open(OUT,'wb').write(np.array([len(j)],'<u4').tobytes()+j+blob);print(OUT,(len(blob)+len(j))//1024,'KB')
