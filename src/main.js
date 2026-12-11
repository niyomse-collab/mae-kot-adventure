import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x8bd7f2);
scene.fog=new THREE.Fog(0x8bd7f2,34,105);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.1,180);
camera.position.set(0,5,12);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.05;
document.body.appendChild(renderer.domElement);

const hemisphere=new THREE.HemisphereLight(0xdff8ff,0x526b3c,2.1);scene.add(hemisphere);
const sun=new THREE.DirectionalLight(0xfff1cf,2.6);
sun.position.set(-35,55,28);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-38;sun.shadow.camera.right=38;sun.shadow.camera.top=38;sun.shadow.camera.bottom=-38;
scene.add(sun);

const materials={
 grass:new THREE.MeshStandardMaterial({color:0x65ad45,roughness:1}),
 dirt:new THREE.MeshStandardMaterial({color:0x8c603b,roughness:1}),
 stone:new THREE.MeshStandardMaterial({color:0x858d89,roughness:.95}),
 wood:new THREE.MeshStandardMaterial({color:0x80512e,roughness:1}),
 leaves:new THREE.MeshStandardMaterial({color:0x347c39,roughness:1}),
 sand:new THREE.MeshStandardMaterial({color:0xd8c17b,roughness:1}),
 plank:new THREE.MeshStandardMaterial({color:0xb17a43,roughness:.9}),
 ore:new THREE.MeshStandardMaterial({color:0xd8b73c,roughness:.45,metalness:.2}),
 glass:new THREE.MeshPhysicalMaterial({color:0x9de8ef,roughness:.08,metalness:0,transparent:true,opacity:.38,transmission:.35})
};
const icons={grass:'🟩',dirt:'🟫',stone:'⬜',wood:'🪵',plank:'🟨',sand:'🟨',glass:'🔷'};
const order=['grass','dirt','stone','wood','plank','sand','glass'];
const blocks=new Map(),meshes=[];
const key=(x,y,z)=>x+','+y+','+z;
function put(x,y,z,type){blocks.set(key(x,y,z),{x,y,z,type})}
function heightAt(x,z){return Math.floor(2+Math.sin(x*.23)*1.5+Math.cos(z*.19)*1.7+Math.sin((x+z)*.12)*1.1)}
for(let x=-22;x<=22;x++)for(let z=-22;z<=22;z++){
 const h=heightAt(x,z);
 for(let y=-3;y<=h;y++){const type=y===h?'grass':y>h-3?'dirt':(Math.random()<.012?'ore':'stone');put(x,y,z,type)}
 if(h<=2)put(x,h+1,z,'sand');
}
function tree(x,z){
 const h=heightAt(x,z);
 for(let y=1;y<=4;y++)put(x,h+y,z,'wood');
 for(let dx=-2;dx<=2;dx++)for(let dz=-2;dz<=2;dz++)for(let dy=3;dy<=6;dy++){
  if(Math.abs(dx)+Math.abs(dz)+(dy===6?2:0)<5 && !(dx===0&&dz===0&&dy<5))put(x+dx,h+dy,z+dz,'leaves');
 }
}
for(let x=-20;x<=20;x+=3)for(let z=-20;z<=20;z+=3)if(Math.random()>.48 && Math.hypot(x,z)>5)tree(x,z);
for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){const h=heightAt(x,z);put(x,h+1,z,'plank');}
// Restore the player's saved voxel world before rendering it.
let loadedSave=null;
try{
 loadedSave=JSON.parse(localStorage.getItem('mae-kot-voxel-world')||'null');
 const saved=loadedSave;
 if(saved && Array.isArray(saved.blocks)){
  blocks.clear();
  for(const b of saved.blocks)if(b&&Number.isFinite(b.x)&&Number.isFinite(b.y)&&Number.isFinite(b.z)&&materials[b.type])put(b.x,b.y,b.z,b.type);
 }
}catch(error){console.warn('World save could not be loaded:',error)}
function rebuild(){
 for(const m of meshes){scene.remove(m);m.geometry.dispose()}meshes.length=0;
 const grouped={};for(const b of blocks.values())(grouped[b.type]??=[]).push(b);
 const geo=new THREE.BoxGeometry(1,1,1);
 for(const [type,list] of Object.entries(grouped)){
  const inst=new THREE.InstancedMesh(geo,materials[type],list.length);
  inst.castShadow=type!=='leaves';inst.receiveShadow=true;
  const dummy=new THREE.Object3D();
  list.forEach((b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.updateMatrix();inst.setMatrixAt(i,dummy.matrix)});
  inst.instanceMatrix.needsUpdate=true;inst.userData.blockList=list;inst.userData.blockType=type;
  scene.add(inst);meshes.push(inst);
 }
}
rebuild();

const water=new THREE.Mesh(new THREE.PlaneGeometry(18,22),new THREE.MeshStandardMaterial({color:0x35b9d2,roughness:.24,metalness:.08,transparent:true,opacity:.86}));
water.rotation.x=-Math.PI/2;water.position.set(14,1.5,-12);scene.add(water);
const cloudMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
for(let i=0;i<18;i++){const g=new THREE.Group();for(let j=0;j<4;j++){const c=new THREE.Mesh(new THREE.BoxGeometry(2+Math.random()*2,.7,1.5),cloudMat);c.position.set(j*1.1,Math.random()*.35,Math.random()*.4);g.add(c)}g.position.set((Math.random()-.5)*85,17+Math.random()*8,-35-Math.random()*60);scene.add(g)}

let yaw=0,pitch=0,locked=false,selected=0,score=0,inventory={grass:0,dirt:0,stone:0,wood:0,plank:12,sand:0,glass:0},velocityY=0,onGround=false,hasPickaxe=false,health=10;
try{
 const saved=loadedSave;
 if(saved&&saved.inventory)inventory={...inventory,...saved.inventory};
 if(saved){score=Number(saved.score)||0;hasPickaxe=!!saved.hasPickaxe;health=THREE.MathUtils.clamp(Number(saved.health??10),0,10)}
}catch(error){console.warn('Inventory save could not be loaded:',error)}
function saveGame(){
 try{localStorage.setItem('mae-kot-voxel-world',JSON.stringify({blocks:[...blocks.values()],inventory,score,hasPickaxe,health,player:{x:camera.position.x,y:camera.position.y,z:camera.position.z,yaw,pitch}}))}
 catch(error){toast('พื้นที่บันทึกเต็ม ไม่สามารถบันทึกโลกได้');console.warn(error)}
}
function openCraft(){document.getElementById('craft').classList.remove('hidden');document.exitPointerLock();refreshCraft()}
function closeCraft(){document.getElementById('craft').classList.add('hidden');renderer.domElement.requestPointerLock()}
function refreshCraft(){
 const status=document.getElementById('toolStatus');
 if(status)status.textContent=hasPickaxe?'มีพลั่วหินแล้ว':'ยังไม่มีพลั่วหิน';
 const wood=document.getElementById('woodCount'),stone=document.getElementById('stoneCount'),plank=document.getElementById('plankCount'),sand=document.getElementById('sandCount'),glass=document.getElementById('glassCount');
 if(wood)wood.textContent=inventory.wood||0;if(stone)stone.textContent=inventory.stone||0;if(plank)plank.textContent=inventory.plank||0;if(sand)sand.textContent=inventory.sand||0;if(glass)glass.textContent=inventory.glass||0;
 const pick=document.getElementById('craftPickaxe');if(pick)pick.disabled=hasPickaxe||(inventory.plank||0)<3||(inventory.stone||0)<2;
 const boards=document.getElementById('craftPlanks');if(boards)boards.disabled=(inventory.wood||0)<1;
 const glassButton=document.getElementById('craftGlass');if(glassButton)glassButton.disabled=(inventory.sand||0)<2;
 const house=document.getElementById('buildHouse');if(house)house.disabled=(inventory.plank||0)<30||(inventory.glass||0)<2;
}
function buildStarterHouse(){
 const fx=-Math.sin(yaw),fz=-Math.cos(yaw),cx=Math.round(camera.position.x+fx*6),cz=Math.round(camera.position.z+fz*6);
 const ground=[];for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)ground.push(heightAt(cx+x,cz+z));
 const base=Math.max(...ground);if(Math.max(...ground)-Math.min(...ground)>1){toast('พื้นที่ไม่เรียบพอ กรุณาเลือกพื้นที่ราบ');return}
 const plan=[];const add=(x,y,z,type='plank')=>plan.push({x:cx+x,y:base+y,z:cz+z,type});
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)add(x,1,z);
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){
  if(Math.abs(x)!==1&&Math.abs(z)!==1)continue;
  if(x===0&&z===1)continue;
  add(x,2,z);
  if((x===-1&&z===0)||(x===1&&z===0)){add(x,3,z,'glass');continue}
  add(x,3,z);
 }
 for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)add(x,4,z);
 if((inventory.plank||0)<30||(inventory.glass||0)<2){toast('บ้านหลังเล็กใช้แผ่นไม้ 30 และกระจก 2');return}
 if(plan.some(b=>blocks.has(key(b.x,b.y,b.z)))){toast('พื้นที่สร้างบ้านมีสิ่งกีดขวาง กรุณาเลือกพื้นที่โล่ง');return}
 inventory.plank-=30;inventory.glass-=2;for(const b of plan)put(b.x,b.y,b.z,b.type);
 rebuild();saveGame();updateHUD();drawHotbar();refreshCraft();toast('สร้างบ้านไม้พร้อมหน้าต่างสำเร็จ!');
}
function craft(item){
 if(item==='planks'&&(inventory.wood||0)>=1){inventory.wood--;inventory.plank=(inventory.plank||0)+4;toast('คราฟต์แผ่นไม้ +4')}
 else if(item==='pickaxe'&&!hasPickaxe&&(inventory.plank||0)>=3&&(inventory.stone||0)>=2){inventory.plank-=3;inventory.stone-=2;hasPickaxe=true;toast('สร้างพลั่วหินสำเร็จ!')}
 else if(item==='glass'&&(inventory.sand||0)>=2){inventory.sand-=2;inventory.glass=(inventory.glass||0)+2;toast('หลอมทรายเป็นกระจก +2')}
 else if(item==='house'){buildStarterHouse();return}
 else toast('ทรัพยากรไม่เพียงพอ');
 saveGame();updateHUD();refreshCraft();drawHotbar();
}
const raycaster=new THREE.Raycaster();raycaster.far=6;
const center=new THREE.Vector2(0,0);
const toastEl=document.getElementById('toast');
let toastTimer;
function toast(s){toastEl.textContent=s;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),1700)}
function updateHUD(){document.getElementById('blocks').textContent=Object.values(inventory).reduce((a,b)=>a+b,0);document.getElementById('score').textContent=score;document.getElementById('hearts').textContent=health}
function drawHotbar(){const bar=document.getElementById('hotbar');bar.innerHTML='';order.forEach((type,i)=>{const slot=document.createElement('div');slot.className='slot'+(i===selected?' active':'');slot.innerHTML=icons[type]+'<small>'+(i+1)+'</small>';bar.append(slot)})}
drawHotbar();updateHUD();

const keys={};
addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='KeyC'&&document.getElementById('quiz').classList.contains('hidden')){if(document.getElementById('craft').classList.contains('hidden'))openCraft();else closeCraft();return}if(e.code==='Escape'&&!document.getElementById('craft').classList.contains('hidden')){closeCraft();return}if(e.code.startsWith('Digit')){const n=Number(e.code.slice(5))-1;if(n>=0&&n<order.length){selected=n;drawHotbar()}}});
addEventListener('keyup',e=>keys[e.code]=false);
renderer.domElement.addEventListener('click',()=>{if(!locked && document.getElementById('quiz').classList.contains('hidden'))renderer.domElement.requestPointerLock()});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(locked)document.getElementById('startScreen').classList.add('hidden')});
document.addEventListener('mousemove',e=>{if(!locked)return;yaw-=e.movementX*.0022;pitch-=e.movementY*.0022;pitch=Math.max(-1.45,Math.min(1.45,pitch))});
document.addEventListener('contextmenu',e=>e.preventDefault());

function look(){camera.rotation.order='YXZ';camera.rotation.y=yaw;camera.rotation.x=pitch}
function targetBlock(){raycaster.setFromCamera(center,camera);const hits=raycaster.intersectObjects(meshes,false);if(!hits.length)return null;const hit=hits[0];const list=hit.object.userData.blockList;const b=list[hit.instanceId];if(!b)return null;const normal=hit.face.normal.clone().transformDirection(hit.object.matrixWorld);return {b,normal}}
function mine(){const hit=targetBlock();if(!hit)return;const b=hit.b;if(b.type==='ore'&&!hasPickaxe){toast('ต้องสร้างพลั่วหินก่อนขุดแร่');return}blocks.delete(key(b.x,b.y,b.z));if(order.includes(b.type))inventory[b.type]=(inventory[b.type]||0)+1;if(b.type==='ore'){score+=25;openQuiz()}else{score+=1;toast('เก็บ '+b.type+' แล้ว')}rebuild();saveGame();updateHUD();drawHotbar();refreshCraft()}
function place(){const hit=targetBlock();if(!hit)return;const type=order[selected];if(inventory[type]<=0){toast('บล็อกนี้หมดแล้ว');return}const x=hit.b.x+Math.round(hit.normal.x),y=hit.b.y+Math.round(hit.normal.y),z=hit.b.z+Math.round(hit.normal.z);if(Math.abs(x-camera.position.x)<.8&&Math.abs(z-camera.position.z)<.8&&Math.abs(y-camera.position.y)<1.8)return;if(blocks.has(key(x,y,z)))return;put(x,y,z,type);inventory[type]--;rebuild();saveGame();updateHUD();drawHotbar();refreshCraft()}
addEventListener('mousedown',e=>{if(!locked)return;if(e.button===0)mine();if(e.button===2)place()});

const wordList=[['รถ',true],['มด',true],['พืช',true],['บัตร',true],['อากาศ',true],['บ้าน',false],['นก',false],['ลม',false],['แมว',false],['มือ',false]];
function openQuiz(){document.exitPointerLock();const q=wordList[Math.floor(Math.random()*wordList.length)];document.getElementById('wordQuestion').textContent='คำว่า “'+q[0]+'” เป็นคำในมาตราแม่กดหรือไม่?';const a=document.getElementById('answers');a.innerHTML='';[['ใช่ เป็นแม่กด',q[1]],['ไม่ใช่แม่กด',!q[1]]].forEach(([label,ok])=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{document.getElementById('quiz').classList.add('hidden');if(ok){score+=100;toast('ถูกต้อง! +100 คะแนน')}else toast('ลองสังเกตเสียงตัวสะกดอีกครั้ง');updateHUD();saveGame();renderer.domElement.requestPointerLock()};a.append(b)});document.getElementById('quiz').classList.remove('hidden')}


 // Friendly voxel wildlife: small deer-like forest animals that wander near clear ground.
 const wildlife=[];
 const animalMaterials={
  fur:new THREE.MeshStandardMaterial({color:0xb87942,roughness:1}),
  cream:new THREE.MeshStandardMaterial({color:0xf0dfbd,roughness:1}),
  dark:new THREE.MeshStandardMaterial({color:0x3d3026,roughness:1}),
  eye:new THREE.MeshStandardMaterial({color:0x171717})
 };
 function makeAnimal(x,z){
  const animal=new THREE.Group();
  const body=new THREE.Mesh(new THREE.BoxGeometry(.9,.55,1.25),animalMaterials.fur);body.position.y=.95;animal.add(body);
  const neck=new THREE.Mesh(new THREE.BoxGeometry(.34,.65,.38),animalMaterials.fur);neck.position.set(0,1.35,-.43);animal.add(neck);
  const head=new THREE.Mesh(new THREE.BoxGeometry(.52,.48,.58),animalMaterials.cream);head.position.set(0,1.68,-.62);animal.add(head);
  const nose=new THREE.Mesh(new THREE.BoxGeometry(.22,.16,.18),animalMaterials.dark);nose.position.set(0,1.55,-.94);animal.add(nose);
  for(const side of [-1,1]){
   const eye=new THREE.Mesh(new THREE.BoxGeometry(.07,.07,.05),animalMaterials.eye);eye.position.set(side*.2,1.76,-.89);animal.add(eye);
   const ear=new THREE.Mesh(new THREE.BoxGeometry(.13,.34,.13),animalMaterials.fur);ear.position.set(side*.28,1.98,-.55);ear.rotation.z=side*.22;animal.add(ear);
  }
  const legs=[];
  for(const sx of [-.27,.27])for(const sz of [-.42,.42]){
   const leg=new THREE.Mesh(new THREE.BoxGeometry(.17,.62,.18),animalMaterials.fur);leg.position.set(sx,.48,sz);animal.add(leg);legs.push(leg);
  }
  animal.position.set(x,heightAt(Math.round(x),Math.round(z))+.5,z);
  scene.add(animal);
  wildlife.push({group:animal,legs,target:new THREE.Vector3(x,0,z),step:Math.random()*6,speed:.45+Math.random()*.35,wait:Math.random()*3});
 }
 for(const p of [[-11,-8],[9,-13],[15,7],[-15,12],[4,17]])makeAnimal(p[0],p[1]);
 function updateWildlife(dt){
  for(const a of wildlife){
   a.wait-=dt;
   const dx=a.target.x-a.group.position.x,dz=a.target.z-a.group.position.z;
   const dist=Math.hypot(dx,dz);
   if(dist<.5||a.wait<=0){
    a.target.set(THREE.MathUtils.clamp(a.group.position.x+(Math.random()-.5)*9,-20,20),0,THREE.MathUtils.clamp(a.group.position.z+(Math.random()-.5)*9,-20,20));
    a.wait=2+Math.random()*4;
   }
   if(dist>.35){
    a.group.position.x+=dx/dist*a.speed*dt;a.group.position.z+=dz/dist*a.speed*dt;
    a.group.rotation.y=Math.atan2(dx,dz);
    a.step+=dt*8;
    a.legs.forEach((leg,i)=>{leg.rotation.x=Math.sin(a.step+(i%2)*Math.PI)*.38});
   }else a.legs.forEach(leg=>leg.rotation.x*=.8);
   a.group.position.y=heightAt(Math.round(a.group.position.x),Math.round(a.group.position.z))+.5;
  }
 }

const clock=new THREE.Clock();
// Start in bright daytime; one complete day/night cycle lasts four minutes.
let worldTime=60;
// Basic voxel body collision: terrain support blocks are excluded, while trees,
// sand mounds, and player-placed blocks stop horizontal movement.
function blockedAt(px,pz){
 const radius=.30,feet=camera.position.y-1.7,head=camera.position.y-.15;
 const minX=Math.floor(px-radius+.5),maxX=Math.floor(px+radius+.5);
 const minZ=Math.floor(pz-radius+.5),maxZ=Math.floor(pz+radius+.5);
 const minY=Math.floor(feet+.5),maxY=Math.floor(head+.5);
 for(let x=minX;x<=maxX;x++)for(let z=minZ;z<=maxZ;z++)for(let y=minY;y<=maxY;y++){
  const b=blocks.get(key(x,y,z));
  if(!b||b.y<=heightAt(b.x,b.z))continue;
  const overlapsY=feet< b.y+.5 && head> b.y-.5;
  if(overlapsY)return true;
 }
 return false;
}
const daySky=new THREE.Color(0x8bd7f2),nightSky=new THREE.Color(0x101d36),skyNow=new THREE.Color();
function animate(){
 requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);
 worldTime=(worldTime+dt)%240;
 const daylight=Math.max(0,Math.sin((worldTime/240)*Math.PI*2));
 const dayBlend=THREE.MathUtils.smoothstep(daylight,0.02,0.62);
 skyNow.copy(nightSky).lerp(daySky,dayBlend);scene.background.copy(skyNow);scene.fog.color.copy(skyNow);
 sun.intensity=.18+2.42*dayBlend;hemisphere.intensity=.38+1.72*dayBlend;
 sun.position.set(Math.cos(worldTime/240*Math.PI*2)*42,8+daylight*48,Math.sin(worldTime/240*Math.PI*2)*34);
 if(locked){
  look();
  const forward=new THREE.Vector3(-Math.sin(yaw),0,-Math.cos(yaw));
  const right=new THREE.Vector3(Math.cos(yaw),0,-Math.sin(yaw));
  const move=new THREE.Vector3();
  if(keys.KeyW||keys.ArrowUp)move.add(forward);
  if(keys.KeyS||keys.ArrowDown)move.sub(forward);
  if(keys.KeyD||keys.ArrowRight)move.add(right);
  if(keys.KeyA||keys.ArrowLeft)move.sub(right);
  if(move.lengthSq())move.normalize().multiplyScalar((keys.ShiftLeft?9:5)*dt);
  const nx=camera.position.x+move.x,nz=camera.position.z+move.z;
  // Resolve each axis separately so the player can slide along tree trunks.
  if(!blockedAt(nx,camera.position.z))camera.position.x=nx;
  if(!blockedAt(camera.position.x,nz))camera.position.z=nz;
  velocityY-=20*dt;
  if(keys.Space&&onGround){velocityY=7.5;onGround=false}
  camera.position.y+=velocityY*dt;
  const floor=heightAt(Math.round(camera.position.x),Math.round(camera.position.z))+2.15;
  if(camera.position.y<floor){if(!onGround&&velocityY< -16){health=Math.max(0,health-Math.max(1,Math.floor((-velocityY-14)/5)));updateHUD();saveGame();toast(health===0?'พลังชีวิตหมดแล้ว! ระวังการตกจากที่สูง':'ได้รับความเสียหายจากการตก!')}camera.position.y=floor;velocityY=0;onGround=true}
 }
 updateWildlife(dt);
 renderer.render(scene,camera);
}
if(loadedSave?.player&&Number.isFinite(loadedSave.player.x)&&Number.isFinite(loadedSave.player.y)&&Number.isFinite(loadedSave.player.z)){
 camera.position.set(loadedSave.player.x,loadedSave.player.y,loadedSave.player.z);yaw=Number(loadedSave.player.yaw)||0;pitch=Number(loadedSave.player.pitch)||0;
}else camera.position.set(0,heightAt(0,8)+3,8);
saveGame();
setInterval(saveGame,10000);
animate();
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
document.getElementById('play').onclick=()=>{document.getElementById('startScreen').classList.add('hidden');renderer.domElement.requestPointerLock()};
document.getElementById('craftOpen').onclick=openCraft;
document.getElementById('craftClose').onclick=closeCraft;
document.getElementById('craftPlanks').onclick=()=>craft('planks');
document.getElementById('craftPickaxe').onclick=()=>craft('pickaxe');
document.getElementById('craftGlass').onclick=()=>craft('glass');
document.getElementById('buildHouse').onclick=()=>craft('house');
window.addEventListener('beforeunload',saveGame);
