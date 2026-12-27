import * as THREE from "three";

const ASSET_ROOT=new URL("../../assets/models/b737/",import.meta.url);
const DEFAULT_MATERIALS=["#d7d9d4","#363a39","#111515","#7a7d78","#505453","#f2f0e9","#d7d9d4","#d7d9d4","#d7d9d4"];

function readMaterials(source){
 const materials=[];
 for(const line of source.split(/\r?\n/)){
  if(!line.startsWith("MATERIAL "))continue;
  const match=line.match(/^MATERIAL\s+"[^"]+"\s+rgb\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+amb\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+emis\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+spec\s+([^\s]+)\s+([^\s]+)\s+([^\s]+)\s+shi\s+([^\s]+)\s+trans\s+([^\s]+)/);
  if(!match)continue;
  const values=match.slice(1).map(Number);
  materials.push({color:new THREE.Color(values[0],values[1],values[2]),emissive:new THREE.Color(values[6],values[7],values[8]),shininess:values[12],opacity:1-values[13]});
 }
 return materials;
}

function parseAc3d(source,textureLoader,textureRoot){
 const lines=source.split(/\r?\n/);let cursor=0;const materials=readMaterials(source);
 const makeMaterial=(index,textureName)=>{
  const data=materials[index]||{color:new THREE.Color(DEFAULT_MATERIALS[index%DEFAULT_MATERIALS.length]),emissive:new THREE.Color("#000000"),shininess:18,opacity:1};
  const options={color:data.color,emissive:data.emissive,shininess:Math.max(2,data.shininess),transparent:data.opacity<.999,opacity:data.opacity,side:THREE.DoubleSide};
  if(textureName){
   const texture=textureLoader.load(new URL(textureName,textureRoot).href,undefined,undefined,error=>console.warn("Texture 737 indisponível:",textureName,error));
   texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=8;options.map=texture;
  }
  return new THREE.MeshPhongMaterial(options);
 };
 function readObject(){
  while(cursor<lines.length&&!lines[cursor].startsWith("OBJECT "))cursor++;
  if(cursor>=lines.length)return null;
  const objectType=lines[cursor++].slice(7).trim();let name=objectType,location=[0,0,0],rotation=null,textureName=null,vertices=[],surfaces=[],children=[];
  while(cursor<lines.length){
   const line=lines[cursor++];
   if(line.startsWith("name ")){name=line.slice(5).replace(/^"|"$/g,"");continue}
   if(line.startsWith("loc ")){location=line.slice(4).trim().split(/\s+/).map(Number);continue}
   if(line.startsWith("rot ")){rotation=line.slice(4).trim().split(/\s+/).map(Number);continue}
   if(line.startsWith("texture ")){textureName=line.slice(8).trim().replace(/^"|"$/g,"");continue}
   if(line.startsWith("numvert ")){
    const count=Number(line.slice(8));vertices=[];
    for(let n=0;n<count;n++)vertices.push(lines[cursor++].trim().split(/\s+/).map(Number));
    continue;
   }
   if(line.startsWith("numsurf ")){
    const count=Number(line.slice(8));surfaces=[];
    for(let n=0;n<count;n++){
     cursor++; // SURF flags
     const materialLine=lines[cursor++]||"mat -1";const material=Number(materialLine.split(/\s+/)[1]);
     const refsLine=lines[cursor++]||"refs 0";const refCount=Number(refsLine.split(/\s+/)[1]);
     const refs=[];
     for(let j=0;j<refCount;j++){const values=lines[cursor++].trim().split(/\s+/).map(Number);refs.push({vertex:values[0],u:values[1],v:values[2]})}
     surfaces.push({material,refs});
    }
    continue;
   }
   if(line.startsWith("kids ")){
    const count=Number(line.slice(5));
    for(let n=0;n<count;n++){const child=readObject();if(child)children.push(child)}
    break;
   }
  }
  const group=new THREE.Group();group.name=name;group.position.set(...location);
  if(rotation?.length===9){
   const matrix=new THREE.Matrix4().set(rotation[0],rotation[1],rotation[2],0,rotation[3],rotation[4],rotation[5],0,rotation[6],rotation[7],rotation[8],0,0,0,0,1);
   const position=new THREE.Vector3(),quaternion=new THREE.Quaternion(),scale=new THREE.Vector3();matrix.decompose(position,quaternion,scale);group.quaternion.copy(quaternion);group.scale.copy(scale);
  }
  const byMaterial=new Map();
  for(const surface of surfaces){
   if(surface.refs.length<3)continue;
   let bucket=byMaterial.get(surface.material);
   if(!bucket){bucket={positions:[],uvs:[]};byMaterial.set(surface.material,bucket)}
   const refs=surface.refs;
   for(let triangle=1;triangle<refs.length-1;triangle++){
    for(const ref of [refs[0],refs[triangle],refs[triangle+1]]){
     const vertex=vertices[ref.vertex];if(!vertex)continue;
     bucket.positions.push(vertex[0],vertex[1],vertex[2]);bucket.uvs.push(ref.u,ref.v);
    }
   }
  }
  for(const [materialIndex,bucket] of byMaterial){
   const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.Float32BufferAttribute(bucket.positions,3));geometry.setAttribute("uv",new THREE.Float32BufferAttribute(bucket.uvs,2));geometry.computeVertexNormals();
   const material=makeMaterial(materialIndex,textureName);const mesh=new THREE.Mesh(geometry,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;group.add(mesh);
  }
  for(const child of children)group.add(child);
  return group;
 }
 const root=readObject();if(!root)throw new Error("Arquivo 3D AC3D inválido.");return root;
}

async function loadModel(filename,textureLoader){
 const response=await fetch(new URL(filename,ASSET_ROOT));if(!response.ok)throw new Error(`Não foi possível carregar ${filename} (${response.status}).`);
 return parseAc3d(await response.text(),textureLoader,ASSET_ROOT);
}

function mapPoint(source){
 return new THREE.Vector3(source.y,source.z,source.x);
}

export async function loadFlightGear737Cockpit(scene){
 const textureLoader=new THREE.TextureLoader();textureLoader.setCrossOrigin("anonymous");
 const aircraftFrame=new THREE.Group();aircraftFrame.name="Boeing 737-800 FlightGear cockpit";
 aircraftFrame.quaternion.setFromRotationMatrix(new THREE.Matrix4().set(0,1,0,0,0,0,1,0,1,0,0,0,0,0,0,1));
 scene.add(aircraftFrame);
 const shell=await loadModel("cockpit.ac",textureLoader);shell.name="737-800 cockpit shell";aircraftFrame.add(shell);
 const flightDeck=await loadModel("flightdesk.ac",textureLoader);flightDeck.name="737-800 main instrument panel";
 flightDeck.position.set(.43,0,.91);flightDeck.rotation.y=THREE.MathUtils.degToRad(-15);aircraftFrame.add(flightDeck);
 const pedestal=await loadModel("pedestal.ac",textureLoader);pedestal.name="737-800 center pedestal";pedestal.position.set(.115,0,-.075);aircraftFrame.add(pedestal);
 const displayCenters=[
  {x:-.026,y:-.532,z:-.062,w:.19,h:.15,type:"pfd"},
  {x:-.026,y:-.318,z:-.062,w:.19,h:.15,type:"nd"},
  {x:-.026,y:.002,z:-.062,w:.19,h:.15,type:"engine"},
  {x:-.026,y:.276,z:-.062,w:.19,h:.15,type:"nd"},
  {x:-.026,y:.489,z:-.062,w:.19,h:.15,type:"pfd"}
 ];
 const panelPitch=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),THREE.MathUtils.degToRad(-15));
 const screenOrientation=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().set(0,0,1,0,1,0,0,0,0,1,0,0,0,0,0,1));
 const displayAnchors=displayCenters.map(anchor=>{
  const source=new THREE.Vector3(anchor.x,anchor.y,anchor.z).applyQuaternion(panelPitch).add(new THREE.Vector3(.43,0,.91));
  return {...anchor,position:mapPoint({x:source.x,y:source.y,z:source.z}),quaternion:aircraftFrame.quaternion.clone().multiply(panelPitch).multiply(screenOrientation)};
 });
 return {root:aircraftFrame,displayAnchors};
}
