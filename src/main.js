import * as THREE from "three";
import { Sky } from "three/addons/objects/Sky.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { SSAOPass } from "three/addons/postprocessing/SSAOPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { buildCockpit } from "./cockpit/structure.js";
import { createDisplays } from "./instruments/displays.js";
import { setupInteractions } from "./controls/interactions.js";

const canvas=document.querySelector("#viewport");
const loading=document.querySelector("#loading");
const state={electrical:true,engine1:false,engine2:false,gear:"DOWN",flaps:0};
const flapLabels=["UP","1","2","5","10","15","25","30","40"];
function paintState(){
 document.querySelector("#elec-state").textContent=state.electrical?"ON":"OFF";
 document.querySelector("#elec-state").classList.toggle("readout-on",state.electrical);
 document.querySelector("#eng1-state").textContent=state.engine1?"RUN":"OFF";
 document.querySelector("#eng2-state").textContent=state.engine2?"RUN":"OFF";
 document.querySelector("#flap-state").textContent=flapLabels[state.flaps];
 document.querySelector("#gear-state").textContent=state.gear;
}

async function start(){
 const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:"high-performance"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
 renderer.setSize(window.innerWidth,window.innerHeight,false);
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.18;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 const scene=new THREE.Scene();scene.background=new THREE.Color("#8da9b4");scene.fog=new THREE.Fog("#a7b8bb",30,90);
 const sky=new Sky();sky.scale.setScalar(450000);scene.add(sky);
 const skyUniforms=sky.material.uniforms;skyUniforms.turbidity.value=7.5;skyUniforms.rayleigh.value=2.1;skyUniforms.mieCoefficient.value=.004;skyUniforms.mieDirectionalG.value=.82;
 const sun=new THREE.Vector3().setFromSphericalCoords(1,THREE.MathUtils.degToRad(52),THREE.MathUtils.degToRad(218));skyUniforms.sunPosition.value.copy(sun);
 const camera=new THREE.PerspectiveCamera(54,window.innerWidth/window.innerHeight,.06,300);
 camera.position.set(-.51,1.28,1.25);
 scene.add(new THREE.HemisphereLight("#d6e8ee","#292724",1.55));
 const key=new THREE.DirectionalLight("#fff0d7",2.4);key.position.set(-4,6,3);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.left=-8;key.shadow.camera.right=8;key.shadow.camera.top=8;key.shadow.camera.bottom=-8;key.shadow.bias=-.0002;scene.add(key);
 const windowFill=new THREE.DirectionalLight("#93c4d7",1.4);windowFill.position.set(2,2,-5);scene.add(windowFill);
 const cabin=new THREE.PointLight("#e7d7b8",7,7,2);cabin.position.set(-.5,2.25,.2);scene.add(cabin);
 const panelGlow=new THREE.PointLight("#80bcaf",3,3.8,2);panelGlow.position.set(-.5,.8,.35);scene.add(panelGlow);

 const cockpit=await buildCockpit(scene);
 const displays=createDisplays(scene,cockpit.displayAnchors,state);
 const cameraLook=setupInteractions(renderer,camera,scene,state,paintState,cockpit.root);
 cameraLook.initialize(-.51,1.03,.404);
 const composer=new EffectComposer(renderer);composer.setPixelRatio(renderer.getPixelRatio());composer.setSize(window.innerWidth,window.innerHeight);
 composer.addPass(new RenderPass(scene,camera));
 const ssao=new SSAOPass(scene,camera,window.innerWidth,window.innerHeight);ssao.kernelRadius=9;ssao.minDistance=.004;ssao.maxDistance=.18;composer.addPass(ssao);
 const bloom=new UnrealBloomPass(new THREE.Vector2(window.innerWidth,window.innerHeight),.42,.38,.84);composer.addPass(bloom);composer.addPass(new OutputPass());
 paintState();
 let frameCount=0,fpsAt=performance.now(),screenAt=0;
 function frame(now){
  requestAnimationFrame(frame);cameraLook.update();
  if(now-screenAt>160){displays.update(now);screenAt=now}
  composer.render();frameCount++;
  if(now-fpsAt>=1000){document.querySelector("#fps").textContent=Math.round(frameCount*1000/(now-fpsAt))+" FPS";frameCount=0;fpsAt=now}
 }
 requestAnimationFrame(frame);
 const resize=()=>{const width=window.innerWidth,height=window.innerHeight;camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);composer.setSize(width,height)};
 window.addEventListener("resize",resize,{passive:true});
 canvas.addEventListener("webglcontextlost",event=>{event.preventDefault();document.querySelector(".top-status span").textContent="GRAPHICS CONTEXT LOST"});
 canvas.addEventListener("webglcontextrestored",()=>location.reload());
 requestAnimationFrame(()=>loading.classList.add("is-hidden"));
}

start().catch(error=>{
 console.error("FLIGHT DECK 737-800 initialization failed",error);
 loading.innerHTML='<div class="eyebrow">COCKPIT LOAD ERROR</div><p style="max-width:360px;text-align:center;line-height:1.7">Não foi possível carregar o cockpit 737-800. Verifique se os arquivos em assets/models/b737 estão disponíveis e recarregue.</p>';
});
