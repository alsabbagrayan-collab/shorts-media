# Blender: mocap clip (CMU BVH) -> per-frame bone directions at 30 fps for the toon rig.  usage: python3 bvh2json.py 035/35_01 [more...]
import bpy,sys,json
from mathutils import Vector
D='/home/claude/una-dinosauria/cmu-mocap/data/';OUT='/home/claude/shorts-media/engine/mocap/'
T=lambda v:[round(v.x,4),round(v.z,4),round(-v.y,4)]          # blender Z-up -> three Y-up
for clip in sys.argv[1:]:
  bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene;s.render.fps=30
  bpy.ops.import_anim.bvh(filepath=D+clip+'.bvh',global_scale=.056,use_fps_scale=True,update_scene_fps=False,update_scene_duration=False)
  a=bpy.context.object;r=a.animation_data.action.frame_range;P=a.pose.bones;W=a.matrix_world
  L={'aL':('LeftArm','LeftForeArm'),'fL':('LeftForeArm','LeftHand'),'aR':('RightArm','RightForeArm'),'fR':('RightForeArm','RightHand'),
     'lL':('LeftUpLeg','LeftLeg'),'kL':('LeftLeg','LeftFoot'),'lR':('RightUpLeg','RightLeg'),'kR':('RightLeg','RightFoot'),'sp':('Hips','Neck'),'nk':('Neck','Head')}
  F={'hip':'Hips','ch':'Spine1','hd':'Head'}
  out={k:[] for k in list(L)+[k+'F' for k in F]+['pos','handL','handR','footL','footR']}
  for f in range(int(r[0]),int(r[1])+1):
    s.frame_set(f)
    for k,(b0,b1) in L.items():out[k].append(T(((W@P[b1].head)-(W@P[b0].head)).normalized()))
    for k,b in F.items():
      R=(W@P[b].matrix).to_3x3()@a.data.bones[b].matrix_local.to_3x3().inverted();out[k+'F'].append(T((R@Vector((0,-1,0))).normalized()))
    out['pos'].append(T(W@P['Hips'].head))
    for k,b in (('handL','LeftHand'),('handR','RightHand'),('footL','LeftToeBase'),('footR','RightToeBase')):out[k].append(T(W@P[b].head))
  out['n']=len(out['pos']);json.dump(out,open(OUT+clip.split('/')[1]+'.json','w'),separators=(',',':'));print('saved',clip,out['n'])
