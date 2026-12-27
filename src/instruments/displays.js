import * as THREE from "three";

function canvasTexture(kind,state){
 const canvas=document.createElement("canvas");canvas.width=640;canvas.height=440;
 const ctx=canvas.getContext("2d");const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 function paint(t=0){
  const w=canvas.width,h=canvas.height;ctx.clearRect(0,0,w,h);ctx.fillStyle="#070d12";ctx.fillRect(0,0,w,h);
  const powered=state.electrical;
  if(!powered){ctx.fillStyle="#101619";ctx.fillRect(0,0,w,h);ctx.fillStyle="#566164";ctx.font="20px monospace";ctx.fillText("DISPLAY OFF",24,38);texture.needsUpdate=true;return}
  ctx.fillStyle="#9db2b8";ctx.font="17px monospace";ctx.fillText(kind==="PFD"?"PFD  ·  CAPT":"NAV  ·  MAP",24,30);
  ctx.strokeStyle="#26343b";ctx.lineWidth=1;for(let y=55;y<440;y+=42){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(640,y);ctx.stroke()}
  if(kind==="PFD"){
   const cy=225, horizon=cy+Math.sin(t*.00018)*3;
   ctx.save();ctx.beginPath();ctx.rect(70,62,340,320);ctx.clip();
   ctx.fillStyle="#18394c";ctx.fillRect(70,62,340,horizon-62);ctx.fillStyle="#604c37";ctx.fillRect(70,horizon,340,320);
   ctx.strokeStyle="#e8dca8";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(70,horizon);ctx.lineTo(410,horizon);ctx.stroke();
   ctx.strokeStyle="#e9f0dd";ctx.lineWidth=2;for(let i=-2;i<=2;i++){const yy=horizon+i*40;ctx.beginPath();ctx.moveTo(220-i*8,yy);ctx.lineTo(260+i*8,yy);ctx.stroke()}
   ctx.restore();ctx.strokeStyle="#d8e7da";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(205,225);ctx.lineTo(275,225);ctx.moveTo(240,211);ctx.lineTo(240,241);ctx.stroke();
   ctx.strokeStyle="#6bcde0";ctx.lineWidth=2;ctx.strokeRect(78,64,54,316);ctx.strokeRect(348,64,54,316);
   ctx.fillStyle="#d8e5d7";ctx.font="24px monospace";ctx.fillText("142",82,220);ctx.fillText("12,480",349,220);
   ctx.fillStyle="#a8c7c2";ctx.font="15px monospace";ctx.fillText("ALT",355,90);ctx.fillText("SPD",83,90);
   ctx.fillStyle="#a8c7c2";ctx.fillText("HDG",463,107);ctx.fillStyle="#e3e9d9";ctx.font="28px monospace";ctx.fillText("274°",461,143);
   ctx.fillStyle="#a8c7c2";ctx.font="14px monospace";ctx.fillText("VS",464,196);ctx.fillStyle="#d6e1d6";ctx.font="24px monospace";ctx.fillText("+0",464,230);
   ctx.fillStyle="#e6b75e";ctx.font="15px monospace";ctx.fillText("AP",474,318);ctx.fillText("FD",474,345);
  }else if(kind==="ENGINE"){
   ctx.fillStyle="#b4c2bf";ctx.font="18px monospace";ctx.fillText("ENGINE",22,32);
   const vals=[state.engine1?68:0,state.engine2?65:0];
   for(let i=0;i<2;i++){const x=40+i*150;ctx.strokeStyle="#314148";ctx.lineWidth=11;ctx.beginPath();ctx.arc(x+65,172,52,Math.PI*.75,Math.PI*2.25);ctx.stroke();ctx.strokeStyle=vals[i]?"#8fc8b6":"#6c7776";ctx.beginPath();ctx.arc(x+65,172,52,Math.PI*.75,Math.PI*(.75+1.5*vals[i]/100));ctx.stroke();ctx.fillStyle="#e2e8dc";ctx.font="28px monospace";ctx.fillText(String(vals[i]).padStart(2,"0"),x+40,181);ctx.fillStyle="#8c9c9b";ctx.font="13px monospace";ctx.fillText("N1  %",x+39,249)}
   ctx.fillStyle="#9db2b8";ctx.font="15px monospace";ctx.fillText("FUEL",23,318);ctx.fillStyle="#d4e0d6";ctx.font="22px monospace";ctx.fillText("18.4",83,357);ctx.fillStyle="#9db2b8";ctx.font="14px monospace";ctx.fillText("TONNES",175,357);
  }else{
   ctx.strokeStyle="#31505a";ctx.lineWidth=2;ctx.beginPath();ctx.arc(320,230,125,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.arc(320,230,70,0,Math.PI*2);ctx.stroke();
   ctx.strokeStyle="#527c82";ctx.beginPath();ctx.moveTo(320,87);ctx.lineTo(320,373);ctx.moveTo(177,230);ctx.lineTo(463,230);ctx.stroke();
   ctx.fillStyle="#d5dcca";ctx.font="23px monospace";ctx.fillText("N",310,80);ctx.fillStyle="#a7c8ca";ctx.font="17px monospace";ctx.fillText("27",300,119);ctx.fillText("09",300,356);ctx.fillText("18",168,238);ctx.fillText("36",446,238);
   for(let i=0;i<7;i++){const a=i*.74-2;const x=320+Math.cos(a)*((i%2)*26+48),y=230+Math.sin(a)*((i%2)*26+48);ctx.fillStyle=i===2?"#e1b871":"#76c9d1";ctx.beginPath();ctx.arc(x,y,5,0,7);ctx.fill()}
   ctx.fillStyle="#8c9c9b";ctx.font="14px monospace";ctx.fillText("TRK 274°",26,412);ctx.fillText("RANGE 20 NM",460,412)
  }
  texture.needsUpdate=true;
 }
 paint();return {texture,paint};
}
export function createDisplays(scene,anchors,state){
 const screens=[];
 for(const a of anchors){const kind=a.type==="pfd"?"PFD":a.type==="engine"?"ENGINE":"ND";const screen=canvasTexture(kind,state);const mesh=new THREE.Mesh(new THREE.PlaneGeometry(a.w,a.h),new THREE.MeshBasicMaterial({map:screen.texture,toneMapped:false}));if(a.position){mesh.position.copy(a.position).add(new THREE.Vector3(0,0,.004));mesh.quaternion.copy(a.quaternion)}else mesh.position.set(a.x,a.y,a.z);scene.add(mesh);screens.push(screen)}
 return {update(time){for(const s of screens)s.paint(time)}};
}
