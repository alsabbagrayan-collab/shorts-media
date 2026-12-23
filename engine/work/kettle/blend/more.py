# 'saloon' = the inside of a Christmas coach with real seated people (coach local coords), 'freezer' + 'bottle' = the burst-bottle scene (FRZ local coords).
# Run: python3 more.py more.bin
import os,sys
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'trains.py')).read();OUTF=sys.argv[1] if len(sys.argv)>1 else 'more.bin'
exec(src.split('# ================= HER streamliner')[0]);OUT=OUTF
ZF=rot(PI/2,0,0)
def ball(M,c,q,mat,seg=18,ink=0,R=None,lo=0,hi=PI):   # q = radii (x,y,z); lo..hi = polar range from the top
    n=max(5,int(seg*.6));V=[];F=[];q=np.array(q if hasattr(q,'__len__') else (q,q,q))
    for i in range(n+1):
        p=lo+(hi-lo)*i/n
        for a in range(seg):t=a/seg*2*PI;V.append([math.sin(p)*math.cos(t)*q[0],math.cos(p)*q[1],math.sin(p)*math.sin(t)*q[2]])
    for i in range(n):
        for a in range(seg):A=i*seg+a;B=i*seg+(a+1)%seg;F.append([A,B,B+seg,A+seg])
    V=np.array(V)
    if R is not None:V=V@R.T
    M.put(V+np.array(c),F,mat,0,ink)
class At:   # a person's own space: +z = the way they face
    def __init__(s,M,o,yaw,k=1.):s.M=M;s.o=np.array(o,float);s.R=rot(0,yaw,0);s.k=k
    def p(s,v):return s.o+s.R@(np.array(v,float)*s.k)
    def ball(s,c,q,mat,seg=16,ink=0,r=None,lo=0,hi=PI):s.M_ball(c,q,mat,seg,ink,r,lo,hi)
    def M_ball(s,c,q,mat,seg,ink,r,lo,hi):q=np.array(q if hasattr(q,'__len__') else (q,q,q))*s.k;ball(s.M,s.p(c),q,mat,seg,ink,s.R if r is None else s.R@rot(*r),lo,hi)
    def tube(s,P,q,mat,seg=10,sub=4,ink=0):s.M.tube([s.p(v) for v in P],q*s.k,mat,seg,ink,sub)
    def lathe(s,c,prof,mat,seg=22,ink=0,r=None):s.M.lathe(s.p(c),[(a*s.k,b*s.k) for a,b in prof],s.R if r is None else s.R@rot(*r),mat,seg,None,0,ink,caps=False)
    def box(s,c,d,mat,bev=.01):x=s.p(c);s.M.put(np.array([[a*d[0]/2,b*d[1]/2,e*d[2]/2] for a in(-1,1) for b in(-1,1) for e in(-1,1)])*s.k@s.R.T+x,[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]],mat,bev,0)
def person(M,o,yaw,coat='coatR',hat='beanie',hatc='yellow',hair='hairB',trim='white',pose='table',specs=0,must=0,k=1.,head=0.,smile=1,scarf=None):
    A=At(M,o,yaw,k)
    # body: soft bean with a collar, buttons, belt
    A.lathe([0,0,0],[(.001,-.02),(.15,-.015),(.185,.04),(.19,.14),(.175,.3),(.15,.42),(.11,.5),(.06,.545),(.001,.55)],coat,26,2)
    A.lathe([0,.0,0],[(.192,.1),(.197,.115),(.197,.15),(.192,.165)],'hairB',26);A.box([0,.13,.192],[.05,.05,.02],'brass',.006)
    for y in(.23,.32,.41):A.ball([0,y,.178-.09*max(0,y-.25)],[.015,.015,.01],'brass',10)
    if scarf:
        A.M.torus(A.p([0,.52,0]),.1*k,.042*k,A.R,scarf,24,9);A.tube([[.05,.5,.1],[.07,.42,.17],[.07,.3,.185]],.036,scarf,8)
    else:
        for s in(-1,1):A.ball([s*.05,.515,.09],[.055,.02,.04],trim,12,0,(.5,0,s*.5))
    # head group, turned a little on its own
    H=At(M,A.p([0,.74,.02]),yaw+head,k)
    H.ball([0,0,0],[.205,.192,.2],'skin',30,2)
    for s in(-1,1):
        H.ball([s*.2,-.02,0],[.03,.042,.035],'skin',12,2)
        H.ball([s*.07,.012,.182],[.019,.027,.012],'eye',14);H.ball([s*.07+.006,.024,.193],[.006,.008,.004],'skin',8)
        H.ball([s*.112,-.045,.157],[.03,.018,.01],'blush',14,0,(0,s*.62,0))
        H.tube([[s*.045,.062,.183],[s*.07,.07+.006*s,.181],[s*.095,.06,.17]],.0055,'eye',6,3)
        if specs:H.M.torus(H.p([s*.07,.01,.198]),.042*k,.006*k,H.R@ZF,'eye',20,6);H.tube([[s*.112,.012,.19],[s*.17,.016,.12],[s*.2,.015,.01]],.0055,'eye',6,3)
    if smile==2:H.ball([0,-.075,.168],[.045,.034,.02],'mouth',16);H.ball([0,-.09,.176],[.026,.014,.013],'blush',12)
    else:H.tube([[-.05,-.062,.183],[-.026,-.08,.184],[0,-.086,.183],[.026,-.08,.184],[.05,-.062,.183]],.0068,'eye',7,3)
    if must:
        for s in(-1,1):H.ball([s*.04,-.045,.188],[.046,.02,.018],hair,12,0,(0,s*.3,-s*.3))
    # hair cap behind, then hats
    H.ball([0,.012,-.014],[.212,.2,.205],hair,26,2,(-.42,0,0),0,1.42)
    if hat=='beanie':
        H.ball([0,.05,0],[.214,.215,.21],hatc,28,2,None,0,1.5);H.lathe([0,.07,0],[(.205,-.028),(.226,-.02),(.23,.01),(.224,.036),(.205,.04)],trim,30,2)
        for i in range(22):a=i/22*2*PI;H.tube([[.231*math.sin(a),.05,.228*math.cos(a)],[.231*math.sin(a),.102,.226*math.cos(a)]],.0055,'white',5,1)
        for q in range(16):a=q*2.4;y=.27+.03*math.cos(q*1.7);H.ball([.028*math.cos(a),y,.028*math.sin(a)],.03,trim,8)
    elif hat=='captain':
        H.lathe([0,.1,0],[(.2,-.03),(.206,.03),(.25,.09),(.25,.115),(.18,.14),(.001,.145)],hatc,30,2);H.lathe([0,.1,0],[(.208,-.025),(.212,.0),(.208,.022)],'brass',30);H.ball([0,.075,.18],[.14,.012,.09],'eye',18,0,(.25,0,0));H.ball([0,.15,.215],.02,'brass',12)
    elif hat=='santa':
        H.ball([0,.05,0],[.212,.2,.208],'coatR',28,2,None,0,1.5);H.tube([[0,.2,0],[.06,.3,-.02],[.16,.33,-.03],[.24,.25,-.02]],.075,'coatR',14,5);H.ball([.26,.22,-.02],.05,'white',14)
        for q in range(20):a=q/20*2*PI;H.ball([.212*math.sin(a),.07,.208*math.cos(a)],.036,'white',9)
    elif hat=='bun':H.ball([0,.24,-.04],.085,hair,16,2);H.ball([0,.03,.0],[.213,.205,.208],hair,26,0,(-.2,0,0),0,1.2)
    elif hat=='long':
        for s in(-1,1):H.tube([[s*.17,.1,-.03],[s*.215,-.05,-.02],[s*.2,-.2,.0],[s*.17,-.3,.04]],.055,hair,12,5)
        H.ball([0,.03,.0],[.216,.206,.21],hair,26,0,(-.3,0,0),0,1.25);H.ball([.12,.16,.1],[.05,.03,.03],'coatR',12)
    # arms
    def arm(s,E,W,mug=None):
        A.tube([[s*.135,.44,.02],[s*E[0],E[1],E[2]],[s*W[0],W[1],W[2]]],.045,coat,12,6,2);A.ball([s*W[0],W[1]+.005,W[2]+.02],[.045,.042,.048],trim,14,2)
        if mug:
            c=A.p([s*W[0]-s*.03,W[1]+.02,W[2]+.07]);M.lathe(c,[(.001,-.05*k),(.042*k,-.05*k),(.046*k,.05*k),(.04*k,.05*k),(.038*k,.03*k),(.001,.03*k)],'y',mug,18,caps=False);M.torus(c+A.R@np.array([s*.05,0,0])*k,.026*k,.007*k,'z',mug,14,6)
    if pose=='table':arm(-1,[.23,.24,.1],[.1,.2,.29]);arm(1,[.23,.24,.1],[.1,.2,.29],'red')
    elif pose=='wave':arm(-1,[.23,.24,.1],[.12,.2,.28]);arm(1,[.27,.5,.08],[.27,.78,.12])
    elif pose=='sip':arm(-1,[.22,.22,.12],[.1,.17,.27]);arm(1,[.25,.36,.16],[.09,.55,.25],'green')
    elif pose=='book':
        arm(-1,[.23,.24,.12],[.11,.3,.28]);arm(1,[.23,.24,.12],[.11,.3,.28])
        for s in(-1,1):A.box([s*.07,.33,.33],[.14,.18,.012],'coatB' if s<0 else 'coatB',.004);A.box([s*.066,.332,.322],[.12,.16,.012],'white',.003)
    elif pose=='gift':
        arm(-1,[.24,.2,.12],[.13,.16,.26]);arm(1,[.24,.2,.12],[.13,.16,.26]);A.box([0,.25,.3],[.22,.18,.2],'giftA',.012);A.box([0,.25,.3],[.04,.186,.206],'brass',.004)
        for s in(-1,1):A.ball([s*.045,.37,.3],[.045,.03,.02],'brass',12,0,(0,0,s*.5))
# ================= SALOON
S=Model();S.g='main';FY=1.44
S.box([0,FY-.03,0],[2.7,.05,11.84],'carpet',bev=0)
for i in range(24):S.box([0,FY+.0,-5.7+i*.5],[.62,.012,.24],'runner',bev=.004)
for i in range(14):
    x=-1.24+i*.1908;S.box([x,3.93-.13*(x/1.3)**2,0],[.186,.03,11.8],'cream',r=(0,0,-.2*x/1.3),bev=.01)
for sd in(-1,1):
    S.box([sd*1.375,1.9,0],[.03,.98,11.8],'woodW',bev=0);S.box([sd*1.375,3.76,0],[.03,.4,11.8],'cream',bev=0);S.box([sd*1.355,2.385,0],[.06,.05,11.8],'brass',bev=.014);S.box([sd*1.355,3.6,0],[.06,.05,11.8],'woodW',bev=.014)
    for i in range(9):
        z=-6+i*1.5;S.box([sd*1.372,2.98,min(max(z,-5.84),5.84)],[.03,1.2,.4 if 0<i<8 else .28],'woodW',bev=.01);S.box([sd*1.35,2.98,min(max(z,-5.84),5.84)],[.03,1.0,.2],'mahog',bev=.02)
        if 0<i<8:   # wall lamp between windows
            S.tube([[sd*1.34,2.9,z],[sd*1.25,2.86,z],[sd*1.22,2.97,z]],.013,'brass',8,0,5);S.lathe([sd*1.22,3.0,z],[(.045,0),(.075,.04),(.06,.13),(.03,.16)],'y','lampY',18,caps=False)
    for i in range(8):
        zc=-5.25+i*1.5
        # pleated curtains, tied back, and a scalloped valance
        for s in(-1,1):
            V=[];F=[];nu,nv=22,12
            for v in range(nv+1):
                y=3.62-1.22*v/nv;w=.34 if y>3.5 else .34-.2*math.sin(min(1,(3.5-y)/.62)*PI/2) if y>2.88 else .14+.08*((2.88-y)/.5)
                for u in range(nu+1):
                    q=u/nu;V.append([sd*(1.335+.026*math.sin(q*PI*9)*(.45+.55*(w/.34))),y,zc+s*(.6-w*q)])
            for v in range(nv):
                for u in range(nu):a=v*(nu+1)+u;F.append([a,a+1,a+nu+2,a+nu+1])
            S.put(V,F+[f[::-1] for f in F],'velvetR',0,0);S.tube([[sd*1.36,2.9,zc+s*.62],[sd*1.29,2.86,zc+s*.53],[sd*1.36,2.9,zc+s*.45]],.018,'brass',8,0,5);S.dome([sd*1.3,2.8,zc+s*.53],.03,'y',-1,'brass',h=1.8,seg=10)
        V=[];F=[];nu=44
        for u in range(nu+1):
            q=u/nu;x=sd*(1.31+.02*math.sin(q*PI*18));V+=[[x,3.64,zc-.62+1.24*q],[x,3.43-.07*abs(math.sin(q*PI*4)),zc-.62+1.24*q]]
        for u in range(nu):F.append([u*2,u*2+1,u*2+3,u*2+2])
        S.put(V,F+[f[::-1] for f in F],'velvetR',0,0);S.tube([[sd*1.3,3.425-.07*abs(math.sin(q*PI*4)),zc-.62+1.24*q] for q in np.linspace(0,1,45)],.011,'brass',6)
        # benches with buttoned backs, table with a lamp
        for s in(-1,1):
            z=zc+s*.655;S.box([sd*.9,2.32,z+s*.02],[.86,1.12,.12],'velvetR',bev=.04,ink=2);S.box([sd*.9,2.9,z+s*.02],[.9,.05,.15],'mahog',bev=.018);S.box([sd*.9,1.84,z-s*.2],[.86,.16,.42],'velvetR',bev=.05,ink=2);S.box([sd*.9,1.6,z-s*.18],[.84,.32,.36],'mahog',bev=.02)
            for a in range(4):
                for b in range(3):S.dome([sd*(.6+a*.2),2.25+b*.22,z-s*.045],.018,'z',-s,'brass',seg=8)
            S.box([sd*.46,2.42,z],[.05,1.0,.16],'mahog',bev=.02)
        S.box([sd*1.0,2.3,zc],[.66,.035,.4],'mahog',bev=.014,ink=2);S.box([sd*1.0,2.322,zc],[.58,.012,.34],'white',bev=.004);S.cyl([sd*.8,1.86,zc],.035,.86,'y','brass',14)
        S.lathe([sd*1.2,2.33,zc],[(.045,0),(.045,.012),(.014,.024),(.011,.07),(.014,.09)],'y','brass',20);S.lathe([sd*1.2,2.405,zc],[(.068,0),(.046,.065),(.034,.07)],'y','lampY',24,caps=False);S.torus([sd*1.2,2.405,zc],.068,.006,'y','brass',24,6)
        # luggage rack with cases and presents
        S.tube([[sd*1.05,3.66,zc-.66],[sd*1.05,3.66,zc+.66]],.014,'brass',8)
        c=('mahog','coatB','giftA','coatG')[(i+(sd>0))%4];S.box([sd*1.2,3.74,zc-.2],[.26,.18,.46],c,bev=.03);S.box([sd*1.2,3.72,zc+.3],[.22,.16,.22],('giftB','brass')[i%2],bev=.012)
for z in np.arange(-5.0,5.1,1.25):S.lathe([0,3.92,z],[(.13,0),(.13,-.02),(.1,-.05),(.09,-.1),(.05,-.14),(.001,-.15)],'y','lampY',24,caps=False);S.torus([0,3.905,z],.135,.014,'y','brass',24,6)
S.box([0,2.7,-5.88],[2.7,2.5,.04],'woodW',bev=0);S.box([0,2.55,-5.85],[.9,2.1,.05],'mahog',bev=.03)
for sd in(-1,1):S.box([sd*1.0,2.7,5.88],[.72,2.5,.04],'woodW',bev=0)
S.g='pax'
who=[dict(coat='coatG',hatc='red',trim='white',pose='wave',smile=2),dict(coat='coatB',hat='captain',hatc='navyC',hair='hairW',must=1,pose='table'),dict(coat='coatO',hat='long',hair='hairK',pose='sip',scarf='giftB'),dict(coat='white',hat='santa',hair='hairW',must=1,pose='gift',smile=2),
 dict(coat='coatP',hat='bun',hair='hairW',specs=1,pose='book'),dict(coat='coatY',hatc='coatB',pose='wave',k=.82,smile=2),dict(coat='coatR',hatc='green',hair='hairO',pose='table',scarf='white'),dict(coat='coatT',hat='long',hair='hairO',pose='table',smile=2),
 dict(coat='coatB',hatc='coatY',hair='hairK',pose='sip',specs=1),dict(coat='coatO',hat='bun',hair='hairB',pose='gift'),dict(coat='coatG',hat='captain',hatc='coatG',hair='hairO',must=1,pose='book'),dict(coat='coatR',hatc='white',k=.8,pose='wave',hair='hairO',smile=2)]
n=0
for i in range(8):
    zc=-5.25+i*1.5
    for sd in(-1,1):
        for s in(-1,1):
            if (i*3+(s>0)+2*(sd>0))%7==4:continue
            w=dict(who[(n*5+i)%len(who)]);n+=1;kid=w.get('k',1)<.9;look=sd*(1 if s<0 else -1)*(.35 if w['pose']!='wave' else .95)
            person(S,[sd*(1.02 if w['pose']!='wave' else 1.06),1.93+(.07 if kid else 0),zc+s*.42],PI if s>0 else 0,head=look*.75,**{**w,'k':w.get('k',1.)*.98})
S.g='main'
# ================= FREEZER: ribbed walls, light strip, fan, frost, wire shelves, food
Z=Model()
Z.box([0,2.7,-1.72],[4.6,5.8,.1],'frzW',bev=0)
for i in range(23):Z.box([-2.1+i*.19,2.7,-1.66],[.1,5.6,.05],'frzW',bev=.022)
for s in(-1,1):
    Z.box([s*2.16,2.7,0],[.1,5.8,3.6],'frzW',bev=0)
    for i in range(16):Z.box([s*2.09,.15+i*.36,0],[.05,.2,3.4],'frzW',bev=.022)
    Z.box([s*2.0,2.7,-1.6],[.1,5.4,.08],'frzL',bev=.03)
Z.box([0,5.35,0],[4.6,.12,3.6],'frzW',bev=0);Z.box([0,.0,0],[4.6,.1,3.6],'frzW',bev=0)
Z.lathe([0,4.25,-1.6],[(.62,0),(.66,.04),(.62,.09),(.56,.09),(.55,.02)],ZF,'steel',44,caps=False);Z.cyl([0,4.25,-1.62],.56,.03,'z','dark',36)
for a in range(7):Z.box([.3*math.cos(a*2*PI/7),4.25+.3*math.sin(a*2*PI/7),-1.57],[.44,.16,.014],'steel',r=(.35,0,a*2*PI/7),bev=.006)
for f in(.18,.3,.42,.53):Z.torus([0,4.25,-1.5],f,.011,ZF,'steel',36,6)
for sy in(1.0,-.55,3.45):
    if sy>3:
        continue
    for i in range(29):x=-2.04+i*.1457;Z.tube([[x,sy-.02,-1.55],[x,sy,-1.5],[x,sy,1.5],[x,sy-.07,1.56]],.017,'wire',8,0,1)
    for z in(-1.45,-.5,.5,1.45):Z.tube([[-2.08,sy-.03,z],[2.08,sy-.03,z]],.026,'wire',10)
    Z.tube([[-2.08,sy-.08,1.56],[2.08,sy-.08,1.56]],.03,'wire',10)
# ice cream tub, peas bag, lolly box, tray of cubes, fish box
Z.lathe([-1.32,1.02,-.5],[(.001,0),(.42,0),(.45,.03),(.53,.92),(.55,.96)],'y','red',44,ink=2);Z.lathe([-1.32,1.02,-.5],[(.5,.9),(.575,.9),(.58,.93),(.58,1.06),(.56,1.09),(.5,1.1),(.001,1.1)],'y','cream',44,ink=2,caps=False)
for a in range(44):t=a/44*2*PI;Z.box([-1.32+.58*math.cos(t),2.01,-.5+.58*math.sin(t)],[.012,.1,.03],'cream',r=(0,-t,0),bev=.003)
Z.lathe([-1.32,1.02,-.5],[(.462,.16),(.468,.17),(.508,.72),(.503,.73)],'y','white',44,caps=False)
for q in(-1,0,1):Z.lathe([-1.32+.52*math.sin(.12+q*.36),1.42+(.1 if q==0 else 0),-.5+.52*math.cos(.12+q*.36)],[(.001,-.09),(.07,-.06),(.1,0),(.07,.07),(.001,.1)],'y',('giftA','brown','coatY')[q+1],16)
V=[];F=[]   # pillow bag of peas
for i in range(29):
    for j in range(21):
        u,v=i/28*2-1,j/20*2-1;p=max(0,(1-u**4)*(1-v**4))**.5;V.append([u*.56,v*.42,p*(.24+.03*math.sin(u*17+v*5)*math.sin(v*19))])
for i in range(28):
    for j in range(20):a=i*21+j;F.append([a,a+21,a+22,a+1])
V=np.array(V);B2=V.copy();B2[:,2]*=-1;Q=rot(-.16,-.24,.05)
Z.put(V@Q.T+np.array([1.3,1.47,-.72]),F,'peas',0,2);Z.put(B2@Q.T+np.array([1.3,1.47,-.72]),[f[::-1] for f in F],'peas',0,2)
Z.box([1.32,1.17,.35],[.82,.3,.5],'coatY',r=(0,.22,0),bev=.02,ink=2);Z.box([1.32,1.17,.35],[.83,.1,.51],'coatB',r=(0,.22,0),bev=.004)
Z.box([-1.35,1.07,.75],[.78,.1,.42],'tray',r=(0,-.2,0),bev=.03,ink=2)
for i in range(5):
    for j in range(2):p=rot(0,-.2,0)@np.array([-.28+i*.14,.07,-.09+j*.18]);Z.box(p+np.array([-1.35,1.07,.75]),[.11,.1,.13],'cube',r=(.1*(i%3-1),.2*(j*2-1)*(i%2),0),bev=.022)
Z.g='frost'   # frost grown into the corners and on the shelf
rg=np.random.default_rng(9)
def lump(c,q):
    n=10;V=[];F=[];ph=rg.uniform(0,6,4)
    for i in range(n+1):
        for a in range(18):
            p=PI*i/n;t=a/18*2*PI;d=np.array([math.sin(p)*math.cos(t),math.cos(p),math.sin(p)*math.sin(t)]);w=1+.16*math.sin(3*t+ph[0]+2*p)+.13*math.sin(5*p+ph[1]+t)+.09*math.sin(7*t+ph[2]);V.append(d*np.array(q)*w)
    for i in range(n):
        for a in range(18):A=i*18+a;B=i*18+(a+1)%18;F.append([A,B,B+18,A+18])
    Z.put(np.array(V)+np.array(c),F,'frostM')
for i in range(34):lump([rg.uniform(-2,2),rg.uniform(4.95,5.3),rg.uniform(-1.6,1.3)],rg.uniform(.16,.42,3)*[1.2,.7,1])
for s in(-1,1):
    for i in range(26):y=rg.uniform(1.0,5.1);lump([s*2.08,y,rg.uniform(-1.6,.9)],rg.uniform(.08,.24+.05*abs(y-2.8),3)*[.6,1.1,1.2])
for i in range(26):lump([rg.uniform(-2,2),rg.choice([rg.uniform(.2,.9),rg.uniform(4.6,5.1)]),-1.62],rg.uniform(.08,.26,3)*[1.2,1,.5])
for i in range(18):lump([rg.uniform(-1.9,1.9),1.02,rg.uniform(-1.4,-.9)],rg.uniform(.05,.15,3)*[1.4,.6,1.2])
for i in range(30):
    x,z,l=rg.uniform(-1.9,1.9),rg.uniform(-1.4,1.0),rg.uniform(.15,.6);Z.lathe([x,5.06,z],[(rg.uniform(.03,.055),0),(.028,-l*.45),(.012,-l*.8),(.001,-l)],'y','cube',10,caps=False)
# ================= BOTTLE at FRZ (0,1.03,.1): smooth glass, water, swollen ice, and glass already cut into curved shards
W=Model()
PR=[(.0,.05),(.30,.045),(.42,.0),(.50,.012),(.545,.06),(.555,.14),(.54,.2),(.545,.28),(.55,.7),(.545,1.22),(.53,1.4),(.47,1.6),(.36,1.8),(.265,1.97),(.215,2.12),(.2,2.28),(.2,2.36),(.232,2.375),(.232,2.43),(.2,2.445),(.2,2.52)]
def smooth(P,n=90):
    P=np.array(P);Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]);o=[];m=len(P)-1
    for k in range(n+1):
        t=k/n*m;i=min(int(t),m-1);t-=i;a,b,c,d=Q[i:i+4];o.append(.5*((2*b)+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t**3))
    return [(max(.001,a),b) for a,b in o]
GP=smooth(PR);W.g='glass';W.lathe([0,0,0],GP,'y','glassB',72,caps=False)
W.g='cap';W.lathe([0,2.44,0],[(.235,0),(.255,.01),(.255,.17),(.235,.2),(.001,.205)],'y','red',48,ink=2,caps=False)
for a in range(40):t=a/40*2*PI;W.box([.256*math.cos(t),2.53,.256*math.sin(t)],[.014,.14,.02],'red',r=(0,-t,0),bev=.004)
IP=[(max(.001,r-.035),y+(.03 if r<.5 and y<.1 else 0)) for r,y in GP if y<2.2]
W.g='water';W.lathe([0,0,0],IP+[(.001,IP[-1][1])],'y','waterB',64,caps=False)
W.g='ice';V=[];F=[];sg=72;J=IP+[(.12,IP[-1][1]+.12),(.001,IP[-1][1]+.17)]
for q,h in J:
    for a in range(sg):
        t=a/sg*2*PI;w=1+.02*math.sin(3*t+h*2.2)+.014*math.sin(5*t-h*5)+.006*math.sin(11*t+h*9);V.append([q*w*math.cos(t),h+.012*math.sin(4*t)*(h>2),q*w*math.sin(t)])
for i in range(len(J)-1):
    for a in range(sg):A=i*sg+a;B=i*sg+(a+1)%sg;F.append([A,A+sg,B+sg,B])
W.put(V,F,'iceB')
W.g='core'   # cloudy white heart with feathery fans, and trapped bubbles
for k in range(26):
    a=rg.uniform(0,2*PI);y=rg.uniform(.35,1.5);t=rg.uniform(-.5,.9);l=rg.uniform(.18,.4);d=np.array([math.cos(a)*math.cos(t),math.sin(t),math.sin(a)*math.cos(t)]);o=np.array([0,y,0]);W.tube([o,o+d*l*.6,o+d*l],rg.uniform(.012,.03),'coreW',7,0,2)
ball(W,[0,.95,0],[.16,.62,.16],'coreW',20)
for k in range(110):a=rg.uniform(0,2*PI);q=rg.uniform(.12,.44);ball(W,[q*math.cos(a),rg.uniform(.12,1.6),q*math.sin(a)],rg.uniform(.007,.02),'bub',8)
# shards: Voronoi cells on the glass surface, thickened
GP=smooth(PR,150);nt,ny=220,len(GP)-1;NS=58;sd=[(rg.uniform(0,2*PI),rg.uniform(.0,2.45)) for _ in range(NS)]
cell=np.zeros((ny,nt),int)
for i in range(ny):
    y=(GP[i][1]+GP[i+1][1])/2;q=(GP[i][0]+GP[i+1][0])/2
    for a in range(nt):
        t=(a+.5)/nt*2*PI;cell[i,a]=min(range(NS),key=lambda s:(y-sd[s][1])**2+(max(q,.2)*abs((t-sd[s][0]+PI)%(2*PI)-PI))**2)
# soften the grid steps: slide the boundary points along the glass until the cracks run smooth
Iy=np.tile(np.arange(ny+1)[:,None].astype(float),(1,nt));Ia=np.zeros((ny+1,nt));cv=lambda i,a:cell[min(max(i,0),ny-1),a%nt]
bd=np.zeros((ny+1,nt),bool);nb={}
for i in range(1,ny):
    for a in range(nt):
        q=[]
        if cv(i-1,a-1)!=cv(i-1,a):q.append((i-1,a))
        if cv(i,a-1)!=cv(i,a):q.append((i+1,a))
        if cv(i-1,a-1)!=cv(i,a-1):q.append((i,(a-1)%nt))
        if cv(i-1,a)!=cv(i,a):q.append((i,(a+1)%nt))
        if q:bd[i,a]=1;nb[(i,a)]=q
for _ in range(10):
    ni,na=Iy.copy(),Ia.copy()
    for (i,a),q in nb.items():
        si=sum(Iy[k] for k in q)/len(q);sa=sum(Ia[k]+((k[1]-a+nt//2)%nt-nt//2) for k in q)/len(q);ni[i,a]=.45*Iy[i,a]+.55*si;na[i,a]=.45*Ia[i,a]+.55*sa
    Iy,Ia=ni,na
def gpos(i,a):
    y=min(max(Iy[i,a%nt],0),ny-1e-6);k=int(y);f=y-k;return GP[k][0]*(1-f)+GP[k+1][0]*f,GP[k][1]*(1-f)+GP[k+1][1]*f,(a%nt+Ia[i,a%nt])/nt*2*PI
for s in range(NS):
    W.g=f's{s:02d}';T=.026;vm={};V=[];F=[]
    def vid(i,a,inn):
        k=(i,a%nt,inn)
        if k not in vm:
            q,y,t=gpos(i,a);q=max(.001,q-(T if inn else 0));vm[k]=len(V);V.append([q*math.cos(t),y+(T*.6 if inn and y<.08 else 0),q*math.sin(t)])
        return vm[k]
    C=[(i,a) for i in range(ny) for a in range(nt) if cell[i,a]==s]
    if not C:continue
    S2=set(C);FE=[]
    for i,a in C:
        F.append([vid(i,a,0),vid(i+1,a,0),vid(i+1,a+1,0),vid(i,a+1,0)]);F.append([vid(i,a,1),vid(i,a+1,1),vid(i+1,a+1,1),vid(i+1,a,1)])
        for (n1,p,q) in(((i,(a-1)%nt),(i,a),(i+1,a)),((i,(a+1)%nt),(i+1,a+1),(i,a+1)),((i-1,a),(i,a+1),(i,a)),((i+1,a),(i+1,a),(i+1,a+1))):
            if n1 not in S2 and 0<=n1[0]<ny:FE.append([vid(*p,0),vid(*q,0),vid(*q,1),vid(*p,1)])
    W.put(V,F,'glassB');W.put(V,FE,'edgeB')
tail=src.split('# ================= evaluate')[1].replace("((A,'her'),(N,'his'),(K,'coach'))","((S,'saloon'),(Z,'freezer'),(W,'bottle'))").replace("bpy.ops.mesh.normals_make_consistent(inside=False)","(name!='saloon' and bpy.ops.mesh.normals_make_consistent(inside=False))")
exec('# ================= evaluate'+tail)
