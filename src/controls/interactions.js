import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

export function setupInteractions(renderer,camera,scene,state,onState){
 const orbit=new OrbitControls(camera,renderer.domElement);orbit.target.set(0,-.18,-.62);orbit.enableDamping=true;orbit.dampingFactor=.065;orbit.minDistance=1.45;orbit.maxDistance=4.25;orbit.minPolarAngle=.58;orbit.maxPolarAngle=1.86;orbit.minAzimuthAngle=-1.08;orbit.maxAzimuthAngle=1.08;orbit.zoomSpeed=.62;orbit.rotateSpeed=.42;orbit.update();
 const targets=[];
 const add=(key,label,x,y,z,r=.1)=>{
  const hit=new THREE.Mesh(new THREE.SphereGeometry(r,8,6),new THREE.MeshBasicMaterial({visible:false}));hit.position.set(x,y,z);hit.userData={key,label};scene.add(hit);targets.push(hit)
 };
 add("electrical","Electrical master",-.43,-.705,.80,.1);add("engine1","Engine 1 start",-.22,-.705,.80,.1);add("engine2","Engine 2 start",0,-.705,.80,.1);
 add("flaps","Flaps lever",.53,-.55,.27,.12);add("gear","Landing gear",-.48,-.69,.43,.1);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 renderer.domElement.addEventListener("pointerdown",event=>{
  const rect=renderer.domElement.getBoundingClientRect();pointer.x=((event.clientX-rect.left)/rect.width)*2-1;pointer.y=-((event.clientY-rect.top)/rect.height)*2+1;raycaster.setFromCamera(pointer,camera);
  const hit=raycaster.intersectObjects(targets,false)[0];if(!hit)return;const key=hit.object.userData.key;
  if(key==="electrical"){state.electrical=!state.electrical;if(!state.electrical){state.engine1=false;state.engine2=false}}
  else if(!state.electrical)return;
  else if(key==="engine1")state.engine1=!state.engine1;else if(key==="engine2")state.engine2=!state.engine2;else if(key==="gear")state.gear=state.gear==="DOWN"?"UP":"DOWN";else if(key==="flaps")state.flaps=(state.flaps+1)%4;
  onState(state);
 });
 return orbit;
}
