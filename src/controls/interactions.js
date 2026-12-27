import * as THREE from "three";

const CONTROL_NAMES={
 engine1:new Set(["cutoffNo1","cutoffNo1.001","engNo1start"]),
 engine2:new Set(["cutoffNo2","cutoffNo2.001","engNo2start"]),
 gear:new Set(["lghandle"]),
 flaps:new Set(["handle","flaparm","flapsex.002","le-flapsT.002"])
};
const FLAP_ANGLES=[0,8,16,24,32,40,48,56,64];

export function setupInteractions(renderer,camera,scene,state,onState,cockpitRoot){
 const canvas=renderer.domElement,targets=[],switches={engine1:[],engine2:[],gear:[],flaps:[]};
 cockpitRoot.traverse(object=>{
  if(!object.isMesh)return;
  for(const [key,names] of Object.entries(CONTROL_NAMES))if(names.has(object.name)){
   object.userData.controlKey=key;targets.push(object);
   const parent=object.parent;switches[key].push({object:parent,base:parent.quaternion.clone()});
   break;
  }
 });
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();canvas.style.cursor="grab";
 let baseEuler=new THREE.Euler(0,0,0,"YXZ"),yaw=0,pitch=0,drag=null,zoom=54;
 function initialize(x,y,z){
  camera.lookAt(x,y,z);baseEuler.setFromQuaternion(camera.quaternion,"YXZ");
  camera.rotation.order="YXZ";applyLook();
 }
 function applyLook(){camera.rotation.set(baseEuler.x+pitch,baseEuler.y+yaw,baseEuler.z,"YXZ")}
 function update(){applyLook()}
 function onPointerDown(event){
  if(event.button!==0)return;
  drag={id:event.pointerId,x:event.clientX,y:event.clientY,lastX:event.clientX,lastY:event.clientY,moved:false};
  canvas.setPointerCapture?.(event.pointerId);
 }
 function onPointerMove(event){
  if(!drag||event.pointerId!==drag.id)return;
  const dx=event.clientX-drag.lastX,dy=event.clientY-drag.lastY;
  if(Math.abs(event.clientX-drag.x)+Math.abs(event.clientY-drag.y)>3)drag.moved=true;
  yaw=THREE.MathUtils.clamp(yaw-dx*.0032,-1.08,1.08);
  pitch=THREE.MathUtils.clamp(pitch-dy*.0025,-.54,.48);
  drag.lastX=event.clientX;drag.lastY=event.clientY;
 }
 function onPointerUp(event){
  if(!drag||event.pointerId!==drag.id)return;
  const click=!drag.moved;drag=null;canvas.style.cursor="grab";
  if(!click)return;
  const rect=canvas.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hit=raycaster.intersectObjects(targets,false).find(item=>item.object.userData.controlKey);
  if(!hit)return;
  const key=hit.object.userData.controlKey;
  if(key==="engine1"){state.engine1=!state.engine1;setLever(switches.engine1,state.engine1 ? -0.44 : 0)}
  else if(key==="engine2"){state.engine2=!state.engine2;setLever(switches.engine2,state.engine2 ? -0.44 : 0)}
  else if(key==="gear"){state.gear=state.gear==="DOWN"?"UP":"DOWN";setLever(switches.gear,state.gear==="UP" ? 0.36 : 0)}
  else if(key==="flaps"){state.flaps=(state.flaps+1)%FLAP_ANGLES.length;setLever(switches.flaps,THREE.MathUtils.degToRad(FLAP_ANGLES[state.flaps]))}
  onState(state);
 }
 function setLever(items,angle){
  const rotation=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle);
  for(const item of items)item.object.quaternion.copy(item.base).multiply(rotation)
 }
 function onWheel(event){
  event.preventDefault();zoom=THREE.MathUtils.clamp(zoom+Math.sign(event.deltaY)*2.2,39,68);camera.fov=zoom;camera.updateProjectionMatrix()
 }
 canvas.addEventListener("pointerdown",onPointerDown);canvas.addEventListener("pointermove",onPointerMove);canvas.addEventListener("pointerup",onPointerUp);canvas.addEventListener("pointercancel",onPointerUp);canvas.addEventListener("wheel",onWheel,{passive:false});
 return {initialize,update};
}
