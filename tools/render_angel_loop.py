"""Render the angel loop (192 frames, 24 fps) without glass, text or iris.

Usage: blender -b --factory-startup <angel_game.blend> -P tools/render_angel_loop.py -- <dir> 0 192 0 <color|data|track> 1120 16
Run it for the three passes, then tools/pack_film.py. The source file is never saved.
"""
import bpy, math, sys, random
from mathutils import Vector, Euler
a=sys.argv[sys.argv.index('--')+1:]; OUT=a[0]; F0,F1,STEP=map(int,a[1:4]); PASS=a[4]; W=int(a[5]); SMP=int(a[6])
s=bpy.context.scene
hexc=lambda h:[((int(h[i:i+2],16)/255+.055)/1.055)**2.4 if int(h[i:i+2],16)>10 else int(h[i:i+2],16)/255/12.92 for i in (0,2,4)]
RED,VIO,INK,SURF,TXT=map(hexc,('C0003C','9B1D6E','1A1A2E','2A1A2E','F5F0FF'))
# angel: root empty for placing
rig=bpy.data.objects['AngelFlightRig']; s.frame_set(9)
for o in ('Armature',): bpy.data.objects[o].hide_render=True
meshes=[o for o in bpy.data.objects if o.type=='MESH' and (o.name.startswith('tripo_part') or o.name=='AngelEye') and not o.hide_render]
dg=bpy.context.evaluated_depsgraph_get()
root=bpy.data.objects.new('root',None); s.collection.objects.link(root)
tops=[o for o in bpy.data.objects if o.parent is None and o is not root and o.type in('ARMATURE','MESH','EMPTY')]
for o in tops: o.parent=root
K=14; root.scale=(K,)*3; root.rotation_euler=Euler((math.radians(4),math.radians(-13),math.radians(-13))); root.location=(0,0,0); bpy.context.view_layer.update()
EYE=bpy.data.objects['AngelEye']; dg=bpy.context.evaluated_depsgraph_get(); ev=EYE.evaluated_get(dg); vs=[ev.matrix_world@v.co for v in ev.data.vertices]; ec=sum(vs,Vector())/len(vs)
EP=Vector((2.95,3.4,.25)); root.location=EP-ec; bpy.context.view_layer.update(); print('OK eye',ec)
# brighter when seen through the glass than by the naked eye
for m in {sl.material for o in meshes for sl in o.material_slots if sl.material}:
    if not m.node_tree: continue
    nt=m.node_tree; ou=next(n for n in nt.nodes if n.type=='OUTPUT_MATERIAL'); src=ou.inputs[0].links[0].from_socket
    lp=nt.nodes.new('ShaderNodeLightPath'); bl=nt.nodes.new('ShaderNodeBsdfTransparent'); bl=nt.nodes.new('ShaderNodeBsdfDiffuse'); bl.inputs[0].default_value=(0,0,0,1)
    mx=nt.nodes.new('ShaderNodeMixShader'); mt=nt.nodes.new('ShaderNodeMath'); mt.operation='MULTIPLY'; mt.inputs[1].default_value=0
    nt.links.new(lp.outputs['Is Camera Ray'],mt.inputs[0]); nt.links.new(mt.outputs[0],mx.inputs[0]); nt.links.new(src,mx.inputs[1]); nt.links.new(bl.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],ou.inputs[0])
SCL=bpy.data.materials['AngelEye_Sclera']; EO=bpy.data.objects['AngelEye']
IRIS=[v for p in EO.data.polygons if EO.data.materials[p.material_index].name=='AngelEye_Pupil' for v in p.vertices]
for k in range(len(EO.data.materials)): EO.data.materials[k]=SCL
for n,c,e in(('AngelEye_Iris',(.75,.004,.03),1.5),('AngelEye_Limbus',(.05,0,.01),.2)):
    m=bpy.data.materials.get(n)
    if m:
        p=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED'); p.inputs['Emission Color'].default_value=(*c,1); p.inputs['Emission Strength'].default_value=e; p.inputs['Base Color'].default_value=(*c,1)
def area(loc,tgt,size,col,e,sy=None):
    l=bpy.data.lights.new('a','AREA'); l.energy=e; l.color=col; l.size=size
    if sy: l.shape='ELLIPSE'; l.size_y=sy
    o=bpy.data.objects.new('a',l); s.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
C=(2.95,3.4,.25)
area((11,8,4),C,3,(1,.004,.11),4300); area((-6,8.5,4),C,4,(.36,.05,1),4800); area((3,8,10),C,4,(.6,.05,.6),2200); area((-1,-5,7),C,2.5,(.6,.28,.9),420); area((2.95,-1.2,.4),C,.5,(1,.5,.62),9)
w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; b=next(n for n in w.node_tree.nodes if n.type=='BACKGROUND'); b.inputs[0].default_value=(*[v*.10 for v in INK],1); b.inputs[1].default_value=1

b.inputs[0].default_value=(0,0,0,1)
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); s.collection.objects.link(cam); s.camera=cam; cam.location=(EP.x,-17,EP.z); cam.rotation_euler=(math.pi/2,0,0); cam.data.lens=45.9; cam.data.clip_end=200
r=s.render; r.engine='CYCLES'; r.resolution_x=W; r.resolution_y=W*6//7; r.resolution_percentage=100; r.image_settings.file_format='PNG'; r.use_persistent_data=True
c=s.cycles; c.samples=SMP; c.use_denoising=PASS=='color'; c.max_bounces=3; c.sample_clamp_indirect=4; c.use_adaptive_sampling=True; c.adaptive_threshold=.04
if PASS=='color':
    s.view_settings.view_transform='AgX'
    try: s.view_settings.look='AgX - Medium High Contrast'
    except Exception: pass
else:
    # red: visible part of the eye, green: closeness to the viewer
    s.view_settings.view_transform='Raw'; b.inputs[1].default_value=0
    for l_ in [o for o in s.objects if o.type=='LIGHT']: l_.hide_render=True
    def flat(name,red):
        m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); O=nt.nodes.new('ShaderNodeOutputMaterial'); E=nt.nodes.new('ShaderNodeEmission'); C=nt.nodes.new('ShaderNodeCombineColor'); C.inputs[0].default_value=red
        G=nt.nodes.new('ShaderNodeNewGeometry'); X=nt.nodes.new('ShaderNodeSeparateXYZ'); R=nt.nodes.new('ShaderNodeMapRange'); R.inputs[1].default_value=EP.y+3.2; R.inputs[2].default_value=EP.y-3.2
        nt.links.new(G.outputs['Position'],X.inputs[0]); nt.links.new(X.outputs[1],R.inputs[0]); nt.links.new(R.outputs[0],C.inputs[1]); nt.links.new(C.outputs[0],E.inputs[0]); nt.links.new(E.outputs[0],O.inputs[0]); return m
    A,B_=flat('fe',1),flat('fb',0)
    for o in meshes:
        for k in range(len(o.data.materials)): o.data.materials[k]=A if o.name=='AngelEye' else B_
N=192; import json
bones=[x for x in rig.pose.bones if x.name not in('Root','Body','Eye','EyeAim')]
act=[]
for f in range(48):
    s.frame_set(f+1); act.append({x.name:x.matrix_basis.to_quaternion() for x in bones})
mean={}
for x in bones:
    q0=act[0][x.name]; acc=[0,0,0,0]
    for p_ in act:
        q=p_[x.name]; sg=1 if q.dot(q0)>=0 else -1; acc=[u+sg*v for u,v in zip(acc,q)]
    from mathutils import Quaternion
    mean[x.name]=Quaternion(acc).normalized()
ad=rig.animation_data; ad.action=None
for t in ad.nla_tracks: t.mute=True
base_loc=root.location.copy(); base_rot=root.rotation_euler.copy(); track=[]
from bpy_extras.object_utils import world_to_camera_view
import os
ORDER=[i for st,of in ((8,0),(8,4),(4,2),(2,1)) for i in range(of,N,st)] if STEP==0 else range(F0,F1,STEP)
for i in ORDER:
    if PASS!='track' and os.path.exists(f'{OUT}/{PASS}_{i:03d}.png'): continue
    t=i/N; beats=t*2; u=beats%1; w_=beats+.13*math.sin(2*math.pi*beats)
    amp=.74+.26*math.cos(2*math.pi*(t-.2))
    for x in bones:
        lag=(.0 if 'Shoulder' in x.name else .012 if 'Bend' in x.name else .024)+(.014 if '_R_' in x.name else 0)
        fr=(4+48*(w_-lag))%48; k=int(fr); q=act[k][x.name].slerp(act[(k+1)%48][x.name],fr-k)
        pair=.72 if x.name.startswith('upper') else 1 if x.name.startswith('middle') else .62
        x.rotation_mode='QUATERNION'; x.rotation_quaternion=mean[x.name].slerp(q,amp*pair)
    lift=math.sin(2*math.pi*(beats-.19))*amp
    root.location=base_loc+Vector((.16*math.sin(2*math.pi*t),0,.30*lift)); root.rotation_euler=Euler((base_rot.x+math.radians(2.4)*lift,base_rot.y+math.radians(2.2)*math.sin(2*math.pi*t+.6),base_rot.z+math.radians(6)*math.sin(2*math.pi*t)))
    bpy.context.view_layer.update()
    ev=EO.evaluated_get(bpy.context.evaluated_depsgraph_get()); cs=[ev.matrix_world@ev.data.vertices[v].co for v in IRIS]; ce=sum(cs,Vector())/len(cs); q=world_to_camera_view(s,cam,ce); track.append([i,round(q.x,5),round(1-q.y,5)])
    r.filepath=f'{OUT}/{PASS}_{i:03d}.png'
    if PASS!='track': bpy.ops.render.render(write_still=True)
if PASS=='track': json.dump(track,open(OUT+'/track.json','w'))
print('OK',PASS,len(track),track[0])
