import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const CONTROL_NAMES={
 engine1:new Set(["cutoffNo1","cutoffNo1.001","engNo1start"]),
 engine2:new Set(["cutoffNo2","cutoffNo2.001","engNo2start"]),
 gear:new Set(["lghandle","LGDN","LGND","NGDN","NGND"]),
 flaps:new Set(["handle","flaparm","FlapNeedle","flapsex.002","le-flapsT.002"])
};

export function setupInteractions(renderer,camera,scene,state,onState,cockpitRoot){
 const orbit=new OrbitControls(camera,renderer.domElement);
 orbit.target.set(-.51,1.03,-.48);orbit.enableDamping=true;orbit.dampingFactor=.075;
 orbit.minDistance=.42;orbit.maxDistance=2.4;orbit.minPolarAngle=.72;orbit.maxPolarAngle=2.18;
 orbit.minAzimuthAngle=-1.15;orbit.maxAzimuthAngle=1.15;orbit.zoomSpeed=.5;orbit.rotateSpeed=.42;orbit.update();
 const targets=[];
 const switches={engine1:[],engine2:[],gear:[],flaps:[]};
 cockpitRoot.traverse(object=>{
  if(!object.isMesh)return;
  for(const [key,names] of Object.entries(CONTROL_NAMES))if(names.has(object.name)){
   object.userData.controlKey=key;targets.push(object);
   const parent=object.parent;switches[key].push({object:parent,base:parent.quaternion.clone(),position:parent.position.clone()});
   break;
  }
 });
 const raycaster=new THREE.Raycaster();const pointer=new THREE.Vector2();
 renderer.domElement.addEventListener("pointerdown",event=>{
  if(event.button!==0)return;
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hit=raycaster.intersectObjects(targets,false).find(item=>item.object.userData.controlKey);
  if(!hit)return;
  const key=hit.object.userData.controlKey;
  if(key==="engine1"){state.engine1=!state.engine1;setLever(switches.engine1,state.engine1?.42:0)}
  else if(key==="engine2"){state.engine2=!state.engine2;setLever(switches.engine2,state.engine2?.42:0)}
  else if(key==="gear"){state.gear=state.gear==="DOWN"?"UP":"DOWN";setLever(switches.gear,state.gear==="UP"?.32:0)}
  else if(key==="flaps"){state.flaps=(state.flaps+1)%4;setLever(switches.flaps,state.flaps*.17)}
  onState(state);
 });
 function setLever(items,angle){for(const item of items){item.object.quaternion.copy(item.base).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),angle))}}
 return orbit;
}
