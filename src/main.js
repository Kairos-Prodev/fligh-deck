import * as THREE from "three";
import { buildCockpit } from "./cockpit/structure.js";
import { createDisplays } from "./instruments/displays.js";
import { setupInteractions } from "./controls/interactions.js";

const canvas=document.querySelector("#viewport");
const loading=document.querySelector("#loading");
const welcome=document.querySelector("#welcome");
const state={electrical:true,engine1:false,engine2:false,gear:"DOWN",flaps:0};
const labels=["UP","1","2","FULL"];
function paintState(){
 document.querySelector("#elec-state").textContent=state.electrical?"ON":"OFF";
 document.querySelector("#elec-state").classList.toggle("readout-on",state.electrical);
 document.querySelector("#eng1-state").textContent=state.engine1?"RUN":"OFF";
 document.querySelector("#eng2-state").textContent=state.engine2?"RUN":"OFF";
 document.querySelector("#flap-state").textContent=labels[state.flaps];
 document.querySelector("#gear-state").textContent=state.gear;
}
try{
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.7));
 renderer.setSize(window.innerWidth,window.innerHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.05;
 const scene=new THREE.Scene();scene.background=new THREE.Color("#1b2529");scene.fog=new THREE.Fog("#1b2529",8,22);
 const camera=new THREE.PerspectiveCamera(54,window.innerWidth/window.innerHeight,.08,50);
 camera.position.set(0,.02,2.85);
 scene.add(new THREE.HemisphereLight("#d6e5e2","#202326",2.05));
 const key=new THREE.DirectionalLight("#fff0d8",2.35);key.position.set(-2.2,3.7,2.8);scene.add(key);
 const fill=new THREE.DirectionalLight("#82b8c2",1.15);fill.position.set(3,1.5,-2);scene.add(fill);
 const cabin=new THREE.PointLight("#e4cda3",30,7,2);cabin.position.set(0,1.0,.55);scene.add(cabin);
 const panelGlow=new THREE.PointLight("#9acfc9",10,3.5,2);panelGlow.position.set(0,-.35,.15);scene.add(panelGlow);
 const cockpit=buildCockpit(scene);
 const displays=createDisplays(scene,cockpit.displayAnchors,state);
 const orbit=setupInteractions(renderer,camera,scene,state,paintState);
 document.querySelector("#enter").addEventListener("click",()=>welcome.classList.add("is-hidden"));
 paintState();
 let previous=0,fpsFrames=0,fpsAt=performance.now(),screenAt=0;
 function frame(now){
  requestAnimationFrame(frame);orbit.update();
  if(now-screenAt>180){displays.update(now);screenAt=now}
  renderer.render(scene,camera);fpsFrames++;
  if(now-fpsAt>=1000){document.querySelector("#fps").textContent=Math.round(fpsFrames*1000/(now-fpsAt))+" FPS";fpsFrames=0;fpsAt=now}
  previous=now;
 }
 requestAnimationFrame(frame);
 const resize=()=>{const w=window.innerWidth,h=window.innerHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)};
 window.addEventListener("resize",resize,{passive:true});
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();document.querySelector(".top-status span").textContent="GRAPHICS CONTEXT LOST"});
 canvas.addEventListener("webglcontextrestored",()=>location.reload());
 requestAnimationFrame(()=>loading.classList.add("is-hidden"));
}catch(error){
 console.error("FLIGHT DECK initialization failed",error);
 loading.innerHTML='<div class="eyebrow">RENDERER UNAVAILABLE</div><p style="max-width:320px;text-align:center;line-height:1.7">Não foi possível iniciar o WebGL. Atualize o navegador e habilite a aceleração de hardware.</p>';
}
