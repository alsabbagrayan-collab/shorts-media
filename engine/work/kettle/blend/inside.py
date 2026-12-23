# Insides modelled in Blender: 'cabin' = her driver's cab (local coords of CAB in w.js), 'engine' = the cutaway diesel under his hood (his loco coords).
# Run: python3 inside.py inside.bin   (shares the Model helpers and the AO bake/export with trains.py)
import os,sys
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'trains.py')).read()
OUTF=sys.argv[1] if len(sys.argv)>1 else 'inside.bin'
exec(src.split('# ================= HER streamliner')[0]);OUT=OUTF
ZF=rot(PI/2,0,0)            # lathe axis -> +z (towards camera in the cab)
XF=rot(0,0,-PI/2)           # lathe axis -> +x
def gauge(M,c,q,R=ZF,sg=1):  # brass bezel, screws; the dial face is painted in three.js
    M.lathe(c,[(q*1.0,-.05),(q*1.12,-.04),(q*1.16,.0),(q*1.12,.045),(q*1.02,.06),(q*.96,.05),(q*.94,.02)],R,'brass',40,caps=False);M.lathe(c,[(q*.95,-.02),(q*.95,.012),(.001,.012)],R,'dialW',36,caps=False)
def valve(M,c,q,R=ZF,mat='red'):
    M.torus(c,q,q*.13,R,mat,30,8);M.lathe(c,[(.001,-.02),(q*.24,-.02),(q*.24,.03),(q*.14,.05),(.001,.05)],R,'brass',16)
    for i in range(5):
        a=i*2*PI/5;d=R@np.array([math.cos(a)*q,0,math.sin(a)*q]);M.tube([c,np.array(c)+d],q*.09,mat,6)
def pipe(M,P,q,mat='copper'):
    M.tube(P,q,mat,12,sub=5)
def flange(M,c,q,ax,mat='brass'):
    M.cyl(c,q*1.75,.045,ax,mat,18)
# ================= CABIN: floor y=.06, walls x=+-1.5, back wall z=-1.6, open to the front (camera side)
B=Model()
for i in range(15):B.box([-1.4+i*.2,.03,0],[.19,.06,3.5],'woodF',bev=.008)
B.box([-.75,.075,-.3],[1.25,.03,1.1],'iron',bev=.01)
for i in range(11):
    for j in range(9):B.box([-1.28+i*.106,.096,-.76+j*.115],[.07,.012,.02],'steel',r=(0,(i+j)%2*PI/2+PI/4,0),bev=.003)
# back wall: boarded lower half, painted upper half, mouldings
for i in range(24):B.box([-1.44+i*.1252,.64,-1.6],[.118,1.14,.05],'panel',bev=.012)
B.box([0,2.1,-1.62],[3.0,1.75,.04],'panelU',bev=0)
for y,h,d,m in((1.24,.09,.11,'brass'),(1.32,.05,.07,'panel'),(.14,.16,.08,'mahog'),(2.86,.1,.12,'mahog')):B.box([0,y,-1.57],[3.0,h,d],m,bev=.018)
for x in(-1.42,.2,1.42):B.box([x,2.08,-1.58],[.1,1.5,.07],'panel',bev=.018)
# door with a window, hinges, handle, kick plate
B.box([.82,1.36,-1.57],[1.02,2.5,.09],'mahog',bev=.025);B.box([.82,1.32,-1.53],[.86,2.36,.06],'woodD',bev=.02)
for y,h in((.52,.62),(1.17,.42)):B.box([.82,y,-1.495],[.62,h,.03],'mahog',bev=.02);B.box([.82,y,-1.482],[.5,h-.12,.03],'woodD',bev=.02)
B.box([.82,1.98,-1.495],[.64,.84,.05],'brass',bev=.022);B.box([.82,1.98,-1.475],[.54,.74,.04],'winB',bev=0)
for a in((.03,.74),):B.box([.82,1.98,-1.455],[a[0],a[1],.025],'brass',bev=.006);B.box([.82,1.98,-1.455],[.54,.03,.025],'brass',bev=.006)
for y in(.6,1.4,2.2):B.cyl([1.27,y,-1.49],.026,.16,'y','brass',12);B.box([1.2,y,-1.495],[.12,.1,.02],'brass',bev=.006)
B.lathe([.47,1.22,-1.5],[(.06,0),(.06,.015),(.022,.03),(.022,.07),(.05,.09),(.055,.12),(.03,.145),(.001,.15)],ZF,'brass',22);B.box([.47,1.22,-1.495],[.11,.26,.015],'brass',bev=.02)
B.box([.82,.24,-1.49],[.74,.2,.015],'brass',bev=.008)
# mahogany instrument board with dials, lamps, switches
B.box([-.66,2.02,-1.55],[1.42,1.12,.07],'mahog',bev=.035);B.box([-.66,2.02,-1.52],[1.28,.98,.04],'woodD',bev=.02)
for x in(-1.27,-.05):
    for y in(1.52,2.52):B.dome([x,y,-1.5],.022,'z',1,'brass',seg=10)
for x,y,q in((-1.0,2.2,.24),(-.42,2.26,.18),(-1.1,1.74,.13),(-.76,1.74,.13),(-.42,1.8,.13)):gauge(B,[x,y,-1.485],q)
for i in range(4):
    B.lathe([-.2+.0,2.44-i*.17,-1.495],[(.05,0),(.05,.02),(.036,.03)],ZF,'brass',18,caps=False);B.lathe([-.2,2.44-i*.17,-1.495],[(.036,.01),(.034,.035),(.02,.052),(.001,.058)],ZF,['lampR','lampY','lampG','lampY'][i],16,caps=False)
for i in range(6):
    x=-.98+i*.105;B.lathe([x,1.55,-1.495],[(.03,0),(.03,.012),(.012,.018),(.012,.03)],ZF,'steel',12);B.tube([[x,1.55,-1.47],[x,1.55+(.045 if i%3 else -.045),-1.425]],.011,'steel',8)
# pipes run down from the board, with valves and flanges
for x,m in((-1.36,'copper'),(-1.27,'copper'),(.12,'copper')):
    pipe(B,[[x,2.86,-1.46],[x,2.0,-1.46],[x,1.4,-1.46],[x,.3,-1.46]] if x>0 else [[x,2.86,-1.45],[x,1.6,-1.45],[x,.12,-1.45]],.028 if x>0 else .034,m)
    for y in(2.5,1.45,.75):B.cyl([x,y,-1.46 if x>0 else -1.45],.05,.05,'y','brass',14)
pipe(B,[[-1.27,1.05,-1.45],[-1.0,1.04,-1.42],[-.6,1.04,-1.42],[-.1,1.04,-1.42],[.12,1.02,-1.45]],.03)
valve(B,[-.86,1.04,-1.33],.11);B.cyl([-.86,1.04,-1.38],.03,.1,'z','brass',12);valve(B,[-.42,1.04,-1.33],.085,mat='yellow');B.cyl([-.42,1.04,-1.38],.026,.1,'z','brass',12)
# fire bottle, coat hook lantern, shelf with kettle
B.lathe([1.36,.95,-1.42],[(.07,-.28),(.08,-.26),(.08,.14),(.05,.2),(.03,.22),(.03,.27)],'y','red',22);B.box([1.36,1.24,-1.4],[.05,.03,.12],'black',bev=.008);B.torus([1.36,.95,-1.42],.082,.01,'y','steel',24,6)
B.box([-1.2,1.36,-1.0],[.4,.035,.7],'woodD',bev=.01)
for z in(-1.25,-.75):B.box([-1.34,1.28,z],[.03,.14,.03],'brass',bev=.006)
B.lathe([-1.2,1.38,-1.12],[(.10,0),(.125,.02),(.13,.1),(.10,.17),(.05,.2),(.05,.21),(.02,.22),(.02,.25),(.001,.26)],'y','copper',28);B.tube([[-1.1,1.44,-1.08],[-1.03,1.5,-1.04],[-1.0,1.57,-1.02]],.018,'copper',8,sub=4);B.tube([[-1.3,1.52,-1.16],[-1.26,1.68,-1.14],[-1.14,1.68,-1.1],[-1.1,1.52,-1.08]],.012,'black',8,sub=5)
for z,m in((-.86,'white'),(-.72,'red')):B.lathe([-1.18,1.38,z],[(.04,0),(.045,.01),(.045,.1),(.04,.1),(.038,.02)],'y',m,20);B.torus([-1.13,1.43,z],.028,.008,'z',m,16,6)
# side walls: panelled below, framed sliding windows above, padded arm rests
for sd in(-1,1):
    for i in range(27):B.box([sd*1.5,.62,-1.55+i*.125],[.05,1.14,.118],'panel',bev=.012)
    B.box([sd*1.5,2.72,.08],[.06,.42,3.4],'panelU',bev=.01);B.box([sd*1.47,1.22,.08],[.12,.07,3.4],'brass',bev=.02);B.box([sd*1.47,.14,.08],[.08,.16,3.4],'mahog',bev=.02);B.box([sd*1.46,2.86,.08],[.12,.1,3.4],'mahog',bev=.02)
    for z in(-1.52,-.38,.78,1.72):B.box([sd*1.48,1.88,z],[.12,1.3,.13],'mahog',bev=.03)
    for z0,z1 in((-1.46,-.45),(-.31,.71),(.85,1.65)):
        zc=(z0+z1)/2;L=z1-z0
        for y in(1.31,2.5):B.box([sd*1.5,y,zc],[.06,.08,L],'cream',bev=.016)
        for z in(z0+.03,z1-.03):B.box([sd*1.5,1.9,z],[.06,1.2,.07],'cream',bev=.016)
        B.box([sd*1.51,1.98,zc],[.03,.035,L],'cream',bev=.008)
    B.box([sd*1.4,1.3,.2],[.2,.09,.95],'leather',bev=.04)
    # rolled blinds with tassels
    for z0,z1 in((-1.46,-.45),(-.31,.71)):B.cyl([sd*1.42,2.48,(z0+z1)/2],.055,z1-z0-.04,'z','cream',18);B.tube([[sd*1.42,2.44,(z0+z1)/2],[sd*1.42,2.3,(z0+z1)/2]],.006,'brass',6);B.dome([sd*1.42,2.3,(z0+z1)/2],.02,'y',-1,'brass',h=1.6)
# ceiling: curved boards, ribs, brass lamp
def cy(x):return 3.12-.2*(x/1.5)**2
for i in range(16):
    x=-1.41+i*.188;B.box([x,cy(x),.1],[.186,.05,3.5],'cream',r=(0,0,-.4*x/1.5*.66),bev=.012)
for z in(-1.5,-.5,.5,1.5):
    P=[[x,cy(x)-.05,z] for x in np.linspace(-1.48,1.48,17)];B.tube(P,.045,'mahog',8)
for x,z in((-.35,.0),(.75,.0)):
    B.lathe([x,cy(x)-.02,z],[(.16,0),(.16,-.03),(.11,-.06),(.1,-.1),(.13,-.13),(.11,-.14)],'y','brass',28,caps=False);B.lathe([x,cy(x)-.13,z],[(.11,0),(.115,-.04),(.085,-.1),(.04,-.13),(.001,-.135)],'y','lamp',24,caps=False)
# driver's seat: buttoned leather on a pedestal
B.lathe([-.85,.1,-1.02],[(.2,0),(.2,.04),(.07,.08),(.07,.62)],'y','iron',24);B.box([-.85,.8,-1.02],[.62,.15,.56],'leather',bev=.065,ink=1);B.box([-.85,1.28,-1.3],[.62,.86,.14],'leather',r=(-.09,0,0),bev=.06,ink=1)
for i in range(3):
    for j in range(4):B.dome([-1.04+i*.19,1.0+j*.19,-1.225-.017*j],.022,'z',1,'brass',seg=10)
# control desk between her and the windscreen (we look over it): panelled front, padded edge, sloped top
DX,DZ=-.34,.82
B.box([DX,.5,DZ],[1.86,.92,.56],'panel',bev=.03,ink=1);B.box([DX,.1,DZ],[1.92,.16,.62],'mahog',bev=.025)
for i in range(4):
    x=DX-.69+i*.46;B.box([x,.55,DZ+.285],[.4,.62,.03],'mahog',bev=.02);B.box([x,.55,DZ+.3],[.3,.5,.03],'panel',bev=.03);B.box([x,.55,DZ+.315],[.2,.4,.02],'panel',bev=.02)
    for a in(-.17,.17):
        for b in(-.27,.27):B.dome([x+a,.55+b,DZ+.302],.014,'z',1,'brass',seg=8)
B.box([DX,.985,DZ],[2.0,.075,.7],'mahog',bev=.03,ink=1);B.box([DX,1.03,DZ],[1.9,.03,.6],'brass',bev=.012);B.box([DX,1.05,DZ],[1.84,.03,.55],'deskT',bev=.01)
B.cyl([DX,1.0,DZ+.35],.045,2.0,'x','leather',18)
# throttle quadrant (the lever itself is animated in three.js at .1,1.08,.72)
for x in(.03,.17):
    pr=[];B.tube([[x,1.07+.3*math.sin(a),.72+.3*math.cos(a)] for a in np.linspace(.12,PI-.12,22)],.017,'brass',10)
    for a in np.linspace(.4,PI-.4,9):B.box([x,1.07+.315*math.sin(a),.72+.315*math.cos(a)],[.03,.03,.014],'brass',r=(a-PI/2,0,0),bev=.003)
B.box([.1,1.09,.72],[.26,.06,.62],'black',bev=.02);B.box([.1,1.19,.72],[.1,.2,.2],'iron',bev=.03);B.cyl([.1,1.12,.72],.05,.2,'x','brass',18)
# brake stand, buttons, switches, mini dials, radio handset
B.lathe([.42,1.06,.78],[(.12,0),(.12,.03),(.06,.06),(.05,.2),(.085,.23),(.085,.29),(.04,.31),(.001,.315)],'y','brass',28);B.tube([[.42,1.34,.78],[.36,1.37,.9],[.3,1.39,1.02]],.02,'steel',10,sub=4);B.lathe([.29,1.395,1.04],[(.001,-.05),(.03,-.045),(.034,0),(.03,.045),(.001,.05)],'x','red',16)
for i,m in enumerate(('red','yellow','greenC','white')):
    x=-.98+i*.15;B.lathe([x,1.06,.95],[(.06,0),(.06,.02),(.046,.03)],'y','brass',22,caps=False);B.lathe([x,1.06,.95],[(.044,.0),(.044,.045),(.03,.06),(.001,.064)],'y',m,20,caps=False)
for i in range(5):
    x=-1.0+i*.11;B.lathe([x,1.06,.7],[(.03,0),(.03,.014),(.012,.02)],'y','steel',12);B.tube([[x,1.07,.7],[x,1.13,.7+(.03 if i%2 else -.03)]],.011,'steel',8);B.dome([x,1.13,.7+(.03 if i%2 else -.03)],.016,'y',1,'steel',h=1)
B.box([-.36,1.13,.62],[.36,.15,.12],'black',bev=.03);B.box([-.36,1.12,.9],[.08,.05,.24],'black',bev=.02)
for z in(.8,1.0):B.lathe([-.36,1.14,z],[(.05,-.03),(.058,0),(.05,.03)],'y','black',18)
B.tube([[-.5+.03*math.cos(t*2*PI*14)+.1*t,1.09+.03*math.sin(t*2*PI*14)+.02,.62+.24*t] for t in np.linspace(0,1,170)],.007,'black',5)
B.torus([-1.12,1.08,.84],.06,.012,'y','brass',24,6);B.lathe([-1.12,1.06,.84],[(.05,0),(.055,.01),(.058,.13),(.05,.13),(.047,.02)],'y','red',24);B.lathe([-1.12,1.06,.84],[(.049,.11),(.001,.112)],'y','cocoa',20,caps=False);B.torus([-1.2,1.125,.84],.035,.01,'z','red',18,6)
# ================= ENGINE under his hood: cut side is +x, block x -.6..+.4, z -4.6..0, heads at z=-4.1+.9i
E=Model()
E.box([-.9,2.8,-2.55],[.06,2.1,8.1],'dteal',bev=0)
for i in range(17):E.box([-.86,2.8,-6.5+i*.5],[.05,2.0,.05],'teal',bev=.012)
E.box([0,3.88,-2.55],[1.95,.1,8.2],'teal',bev=.03,ink=1);E.box([0,1.72,-2.55],[1.95,.14,8.2],'black',bev=.03,ink=1)
for z in(-6.62,1.52):E.box([0,2.8,z],[1.95,2.2,.1],'teal',bev=.03,ink=1)
for y in(1.8,3.86):E.box([.985,y,-2.55],[.05,.12,8.2],'yellow',bev=.018)
for z in np.arange(-6.5,1.5,.25):
    for y in(1.8,3.86):E.dome([1.01,y,z],.018,'x',1,'brass')
# sump, crankcase with ribs and round covers, deck
E.box([-.1,1.86,-2.3],[1.12,.18,4.85],'iron',bev=.04,ink=1);E.box([-.1,2.28,-2.3],[.98,.76,4.66],'block',bev=.05,ink=1);E.box([-.1,2.7,-2.3],[1.06,.12,4.76],'blockL',bev=.03);E.box([-.1,2.78,-2.3],[.86,.08,4.6],'steel',bev=.015)
for i in range(6):
    z=-4.55+i*.9;E.box([.405,2.28,z],[.07,.72,.1],'blockL',bev=.025)
    for y in(2.0,2.56):E.dome([.44,y,z],.026,'x',1,'steel')
for i in range(5):
    z=-4.1+i*.9
    E.lathe([.385,2.28,z],[(.27,0),(.27,.03),(.245,.05),(.2,.05),(.19,.035),(.06,.035),(.05,.06),(.001,.06)],XF,'iron',36)
    for q in range(8):E.dome([.43,2.28+.222*math.sin(q*PI/4+.39),z+.222*math.cos(q*PI/4+.39)],.02,'x',1,'brass')
    E.tube([[.42,2.28,z-.1],[.485,2.28,z-.07],[.485,2.28,z+.07],[.42,2.28,z+.1]],.014,'steel',8)
    # cylinder jug with cooling fins, head, valve cover, injector, fuel pipe
    for k in range(5):E.box([-.1,2.84+k*.045,z],[.82-.012*k,.024,.74],'iron',bev=.008)
    E.box([-.1,3.09,z],[.76,.12,.72],'steel',bev=.03);E.box([-.1,3.23,z],[.66,.2,.62],'yellow',bev=.07,ink=1);E.box([-.1,3.335,z],[.44,.03,.4],'yellow',bev=.012)
    for a in(-.27,.27):
        for b in(-.25,.25):E.cyl([-.1+a,3.33,z+b],.03,.05,'y','steel',6);E.cyl([-.1+a*1.25,3.16,z+b*1.3],.024,.06,'y','steel',6)
    E.lathe([-.1,3.35,z],[(.075,0),(.075,.03),(.05,.04),(.05,.1),(.03,.11),(.03,.16),(.001,.17)],'y','brass',20)
    E.tube([[-.1,3.49,z],[.1,3.55,z+.05],[.34,3.42,z+.12],[.4,3.1,z+.16],[.4,2.86,z+.16]],.014,'steel',8,sub=5)
    E.cyl([.38,2.86,z+.16],.04,.12,'y','brass',12);E.box([.41,2.02,z],[.06,.13,.5],'red',bev=.02)
    for dz in(-.18,.18):E.dome([.44,2.02,z+dz],.018,'x',1,'steel')
    # exhaust stub into the manifold behind
    E.tube([[-.35,3.15,z],[-.58,3.3,z],[-.66,3.5,z]],.085,'rust',12,sub=5);E.cyl([-.62,3.42,z],.115,.05,'y','iron',16)
E.tube([[-.66,3.55,-4.6],[-.66,3.55,.1]],.13,'rust',18)
for z in(-3.65,-2.75,-1.85,-.95):E.torus([-.66,3.55,z],.135,.018,'z','steel',24,6)
# turbo + stack, flywheel, generator with copper windings, belts
E.lathe([-.45,3.45,.42],[(.12,-.2),(.27,-.17),(.3,0),(.27,.17),(.12,.2)],'x','steel',34);E.lathe([-.2,3.45,.42],[(.2,0),(.2,.08),(.14,.16),(.14,.22),(.12,.22),(.12,.1)],XF,'iron',28,caps=False);E.tube([[-.45,3.6,.42],[-.45,3.85,.42]],.12,'rust',18)
E.lathe([-.1,2.3,.2],[(.52,-.07),(.56,-.05),(.56,.05),(.52,.07),(.3,.07),(.28,.04)],ZF,'iron',44,ink=1)
for q in range(28):a=q*2*PI/28;E.box([-.1+.565*math.cos(a),2.3+.565*math.sin(a),.2],[.03,.05,.1],'steel',r=(0,0,a),bev=.006)
E.lathe([-.1,2.3,.88],[(.3,-.52),(.5,-.48),(.52,-.42),(.52,.42),(.5,.48),(.3,.52)],ZF,'greenE',44,ink=1)
for k in range(10):E.box([.3,2.3+.33*0,.5+k*.085],[.27,.62,.03],'copper',bev=.012)
for z in(.44,1.33):E.torus([-.1,2.3,z],.525,.028,ZF,'steel',44,8)
for q in range(10):a=q*2*PI/10;E.dome([-.1+.4*math.cos(a),2.3+.4*math.sin(a),1.4],.026,'z',1,'steel')
E.box([.35,1.86,.88],[.3,.2,.9],'iron',bev=.03)
# front pulleys, belts, oil filters, wiring
for y,q in((2.2,.27),(2.75,.15),(3.1,.12)):E.lathe([.05,y,-4.86],[(q,-.05),(q*.86,0),(q,.05),(q*.5,.05),(q*.4,.02)],ZF,'steel',32)
for s in(-1,1):E.tube([[.05+s*.24,2.2,-4.86],[.05+s*.13,2.75,-4.86],[.05+s*.1,3.1,-4.86]],.02,'rubber',8)
for z in(-.35,-.62):E.lathe([.56,2.12,z],[(.07,-.2),(.1,-.18),(.1,.12),(.07,.16),(.04,.16),(.04,.2)],'y','red',22);E.torus([.56,2.12,z],.102,.01,'y','steel',22,6)
E.tube([[-.7,3.72,-6.5],[-.7,3.72,1.4]],.03,'black',8);E.tube([[-.55,3.74,-6.5],[-.55,3.74,1.4]],.022,'red',8)
for z in(-5.0,-3.2,-1.4):E.cyl([.1,3.78,z],.1,.05,'y','steel',20);E.lathe([.1,3.75,z],[(.08,0),(.075,-.04),(.03,-.07),(.001,-.07)],'y','lampY',18,caps=False)
# radiator tank frame at the back
for y in(1.93,3.74):E.box([0,y,-5.85],[1.34,.13,1.24],'steel',bev=.035,ink=1)
for sx in(-1,1):
    for z in(-.55,.55):E.box([sx*.6,2.84,-5.85+z],[.11,1.7,.11],'steel',bev=.025);E.dome([sx*.6+.055,3.5,-5.85+z],.02,'x',1,'brass');E.dome([sx*.6+.055,2.2,-5.85+z],.02,'x',1,'brass')
E.cyl([0,3.83,-5.85],.14,.1,'y','brass',26)
exec('# ================= evaluate'+src.split('# ================= evaluate')[1].replace("((A,'her'),(N,'his'),(K,'coach'))","((B,'cabin'),(E,'engine'))"))
