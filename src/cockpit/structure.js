import * as THREE from "three";

const mat=(color,roughness=.72,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const shell=mat("#252b2d",.82), edge=mat("#42494a",.65,.18), trim=mat("#101516",.5,.12), seatMat=mat("#161d1e",.88), glass= new THREE.MeshPhysicalMaterial({color:"#9eb9bc",roughness:.18,metalness:.05,transparent:true,opacity:.12,side:THREE.DoubleSide});

function box(parent,w,h,d,x,y,z,material,r=0){
 const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),material);mesh.position.set(x,y,z);
 if(r) mesh.geometry.computeVertexNormals(); parent.add(mesh);return mesh;
}
function tube(parent,a,b,r,material,radial=8){
 const start=new THREE.Vector3(...a),end=new THREE.Vector3(...b),delta=end.clone().sub(start);
 const mesh=new THREE.Mesh(new THREE.CylinderGeometry(r,r,delta.length(),radial),material);
 mesh.position.copy(start).add(end).multiplyScalar(.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),delta.normalize());parent.add(mesh);return mesh;
}
function roundedPanel(parent,w,h,d,x,y,z,material,radius=.09){
 const shape=new THREE.Shape();shape.moveTo(-w/2+radius,-h/2);shape.lineTo(w/2-radius,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+radius);shape.lineTo(w/2,h/2-radius);shape.quadraticCurveTo(w/2,h/2,w/2-radius,h/2);shape.lineTo(-w/2+radius,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-radius);shape.lineTo(-w/2,-h/2+radius);shape.quadraticCurveTo(-w/2,-h/2,-w/2+radius,-h/2);
 const geo=new THREE.ExtrudeGeometry(shape,{depth:d,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.018,bevelThickness:.014,curveSegments:5});
 const mesh=new THREE.Mesh(geo,material);mesh.position.set(x,y,z);parent.add(mesh);return mesh;
}
function seat(parent,x){
 const group=new THREE.Group();group.position.set(x,-.48,-1.05);parent.add(group);
 const back=new THREE.Mesh(new THREE.CapsuleGeometry(.31,.67,5,12),seatMat);back.position.set(0,.56,-.12);back.rotation.x=-.13;group.add(back);
 const cushion=new THREE.Mesh(new THREE.CapsuleGeometry(.34,.22,4,12),seatMat);cushion.scale.set(1,.63,1.28);cushion.position.set(0,.19,.05);group.add(cushion);
 for(const side of [-1,1]){tube(group,[side*.29,.15,.13],[side*.29,.31,-.21],.045,edge);tube(group,[side*.26,.1,.21],[side*.26,-.35,.28],.035,trim)}
 return group;
}
export function buildCockpit(scene){
 const root=new THREE.Group();scene.add(root);
 // Broad cockpit shell, windshield frame and side window mullions.
 box(root,5.5,.2,3.15,0,-1.48,.05,shell); box(root,.18,2.8,3.2,-2.77,-.05,-.03,shell);box(root,.18,2.8,3.2,2.77,-.05,-.03,shell);
 box(root,5.55,.16,3.2,0,1.44,-.05,shell);
 box(root,5.2,.12,.16,0,1.0,-1.25,edge);box(root,5.2,.12,.16,0,-.28,-1.25,edge);
 for(const x of [-1.73,0,1.73]) box(root,.105,1.23,.19,x,.36,-1.25,edge);
 // Windshield panes in pale smoked glass.
 for(const x of [-.86,.86]){const pane=new THREE.Mesh(new THREE.PlaneGeometry(1.65,1.05),glass);pane.position.set(x,.36,-1.265);root.add(pane)}
 // Angled glareshield and sculpted main instrument fascia.
 const glareshield=roundedPanel(root,5.2,.34,.42,0,.02,-.8,shell,.12);glareshield.rotation.x=-.12;
 const fascia=roundedPanel(root,5.02,.78,.32,0,-.43,-.67,shell,.11);fascia.rotation.x=-.11;
 box(root,5.18,.06,.28,0,-.84,-.62,edge);
 // Instrument screen placements left/right and center engine display.
 const screens=[[-1.55,-.4,.184,.31,"pfd"],[-.62,-.4,.184,.31,"nd"],[.56,-.4,.16,.28,"engine"],[1.55,-.4,.184,.31,"pfd"]];
 const displayAnchors=[];
 for(const [x,y,w,h,type] of screens){roundedPanel(root,w+.11,h+.11,.055,x,y,-.485,trim,.025);displayAnchors.push({x,y:y+.005,z:-.422,w,h,type})}
 // Mode control panel, rotary selector knobs and annunciator row.
 box(root,1.52,.16,.25,0,-.03,-.46,trim);
 for(let i=0;i<7;i++){const x=-.62+i*.205;const knob=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.065,12),edge);knob.rotation.x=Math.PI/2;knob.position.set(x,.04,-.31);root.add(knob);box(root,.055,.008,.012,x,.09,-.306,mat("#d3ac6a",.4))}
 // Central pedestal with throttle quadrant, flap and gear controls.
 roundedPanel(root,1.28,.34,1.92,0,-1.12,.22,shell,.1);
 box(root,1.2,.07,1.74,0,-.91,.22,trim);
 for(const x of [-.21,.21]){
  const base=new THREE.Mesh(new THREE.CylinderGeometry(.12,.15,.09,20),edge);base.position.set(x,-.86,-.02);root.add(base);
  tube(root,[x,-.82,-.02],[x,-.45,-.25],.045,edge);
  const grip=new THREE.Mesh(new THREE.CapsuleGeometry(.07,.16,4,10),mat("#555d5a",.5));grip.position.set(x,-.43,-.25);grip.rotation.x=-.5;root.add(grip);
 }
 // Flap lever and gear handle.
 tube(root,[.44,-.85,.43],[.53,-.55,.27],.025,edge);const flapGrip=new THREE.Mesh(new THREE.SphereGeometry(.065,12,8),mat("#d4d3c8",.32));flapGrip.position.set(.53,-.55,.27);root.add(flapGrip);
 box(root,.12,.12,.1,-.48,-.78,.42,mat("#151a19"));box(root,.06,.13,.06,-.48,-.69,.42,mat("#d2d4ce",.3));
 // Switch banks and guards with readable tactile shapes.
 for(let row=0;row<2;row++)for(let col=0;col<5;col++){
  const x=-.43+col*.21,y=-.73-row*.16,z=.74;
  box(root,.13,.085,.11,x,y,z,trim);tube(root,[x,y+.025,z+.03],[x,y+.085,z+.06],.014,edge,7);
  const lamp=new THREE.Mesh(new THREE.SphereGeometry(.018,8,6),mat((row+col)%3===0?"#b4d9c8":"#a48c56",.25,.1));lamp.position.set(x-.04,y+.027,z+.06);root.add(lamp)
 }
 // Side walls, side consoles, seat and floor rails.
 for(const x of [-2.37,2.37]){box(root,.42,.58,1.85,x,-.89,.1,shell);box(root,.34,.1,1.7,x,-.55,.1,trim);for(let i=0;i<4;i++){const sw=new THREE.Mesh(new THREE.CylinderGeometry(.028,.028,.055,10),edge);sw.rotation.x=Math.PI/2;sw.position.set(x,-.48,-.48+i*.24);root.add(sw)}}
 seat(root,-.92);seat(root,.92);
 for(const x of [-1.15,1.15])box(root,.055,.07,1.95,x,-1.37,.15,edge);
 // Overhead panel, recessed sections, switch rows and reading lamps.
 roundedPanel(root,2.52,.42,1.22,0,1.18,-.4,shell,.1);
 box(root,2.25,.08,1.05,0,.94,-.4,trim);
 for(let row=0;row<3;row++)for(let col=0;col<8;col++){
  const x=-.91+col*.26,y=1.04+row*.105,z=.18;
  box(root,.17,.07,.08,x,y,z,edge);
  const s=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,.04,8),mat((row===0&&col===1)||(row===1&&col===5)?"#a6d9b2":"#818b88",.4));s.position.set(x,y-.01,z+.07);root.add(s)
 }
 for(const x of [-.72,.72]){const lamp=new THREE.Mesh(new THREE.CylinderGeometry(.075,.12,.08,16),mat("#4a5050"));lamp.position.set(x,1.03,.54);root.add(lamp)}
 // Soft edge light along footwell and instrument base.
 const strip=mat("#738b85",.36,.4);box(root,4.6,.018,.035,0,-1.31,-.59,strip);
 return {root,displayAnchors};
}
