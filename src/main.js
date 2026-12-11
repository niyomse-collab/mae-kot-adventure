import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';
const scene=new THREE.Scene();scene.background=new THREE.Color(0x87dafa);scene.fog=new THREE.Fog(0x87dafa,35,115);
const camera=new THREE.PerspectiveCamera( sixty(),innerWidth/innerHeight,.1,180);camera.position.set(0,5,10);
const renderer=new THREE.WebGLRenderer({antialias:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,2));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;document.body.appendChild(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xdff8ff,0x47723a,2));const sun=new THREE.DirectionalLight(0xfff1c5,2.7);sun.position.set(-8,15,8);sun.castShadow=true;scene.add(sun);
function sixty(){return 60}
const mat=(c)=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
const green=mat(0x248b43),leaf=mat(0x45b94e),wood=mat(0x80502d),stone=mat(0x8a9b86),gold=mat(0xffc52f);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(200,200),mat(0x56b94d));ground.rotation.x=-Math.PI/2;ground.position.y=-.65;scene.add(ground);
function tree(x,z,s=1){let g=new THREE.Group();let trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22*s,.35*s,2.4*s,8),wood);trunk.position.y=1.0*s;g.add(trunk);for(let i=0;i<5;i++){let crown=new THREE.Mesh(new THREE.SphereGeometry((.9+Math.random()*.35)*s,9,7),i%2?green:leaf);crown.position.set((Math.random()-.5)*.9*s,(2.2+Math.random()*.8)*s,(Math.random()-.5)*.8*s);g.add(crown)}g.position.set(x,0,z);scene.add(g)}
for(let z=-90;z<18;z+=7){tree(-5.8-Math.random()*2,z,.8+Math.random()*.7);tree(5.8+Math.random()*2,z,.8+Math.random()*.7)}
// layered distant jungle ridges
for(let i=0;i<8;i++){let m=new THREE.Mesh(new THREE.ConeGeometry(9,17,7),mat(i%2?0x329b54:0x247b48));m.position.set((i-4)*13,5,-68-Math.random()*10);scene.add(m)}
// river ribbon and waterfall in distance
const river=new THREE.Mesh(new THREE.PlaneGeometry(8,100),new THREE.MeshStandardMaterial({color:0x27bde0,roughness:.25,metalness:.1}));river.rotation.x=-Math.PI/2;river.position.set(0,-.59,-52);scene.add(river);
const avatar=new THREE.Group();scene.add(avatar);
function part(geo,material,x,y,z,sx=1,sy=1,sz=1){let o=new THREE.Mesh(geo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;avatar.add(o);return o}
part(new THREE.CapsuleGeometry(.36,.68,5,10),mat(0xc58b48),0,1.05,0);part(new THREE.SphereGeometry(.39,16,12),mat(0xf0bd8c),0,1.85,0);part(new THREE.SphereGeometry(.4,12,8),mat(0x75452b),0,2.08,-.04,1.05,.65,1);part(new THREE.BoxGeometry(.72,.16,.22),mat(0xd83d37),0,1.48,.12);part(new THREE.BoxGeometry(.38,.55,.25),mat(0x9a6336),0,1.0,-.42);
for(let x of [-.19,.19]){part(new THREE.SphereGeometry(.045,8,8),mat(0x201a16),x,1.88,.34);part(new THREE.CylinderGeometry(.09,.12,.48,8),mat(0x74502d),x*.9,.38,0)}
// path tiles, bridges, stepping stones, collectible coins and word chests
const lanes=[-2.2,0,2.2];let obstacles=[],coins=[],chests=[];
for(let z=-8;z>-105;z-=5){let lane=lanes[Math.floor(Math.random()*3)];let tile=new THREE.Mesh(new THREE.BoxGeometry(6.8,.35,5.2),mat(0x9a7143));tile.position.set(0,-.35,z);tile.receiveShadow=true;scene.add(tile);
 if(Math.random()<.47){let rock=new THREE.Mesh(new THREE.DodecahedronGeometry(.65,0),stone);rock.position.set(lane,.25,z);scene.add(rock);obstacles.push({mesh:rock,z,lane})}
 if(Math.random()<.65){let c=new THREE.Mesh(new THREE.TorusGeometry(.28,.09,8,16),gold);c.position.set(lanes[Math.floor(Math.random()*3)],1.1,z-1.5);c.rotation.x=Math.PI/2;scene.add(c);coins.push({mesh:c,z:c.position.z,lane:c.position.x,got:false})}
 if(Math.random()<.15){let box=new THREE.Mesh(new THREE.BoxGeometry(.9,.85,.8),mat(0xe7a52d));box.position.set(lanes[Math.floor(Math.random()*3)],.35,z-2);scene.add(box);chests.push({mesh:box,z:box.position.z,lane:box.position.x,got:false})}
}
// bridge rails
for(let side of [-1,1]){let rail=new THREE.Mesh(new THREE.BoxGeometry(.12,.65,28),wood);rail.position.set(side*3.15,.55,-37);scene.add(rail);let deck=new THREE.Mesh(new THREE.BoxGeometry(6.2,.22,28),wood);deck.position.set(0,-.1,-37);scene.add(deck)}
let lane=1,playerZ=2,vy=0,jumping=false,score=0,coinCount=0,lives=3,running=false,paused=false,speed=12;
const $=id=>document.getElementById(id);function updateHUD(){$('score').textContent=score;$('coins').textContent=coinCount;$('lives').textContent=lives}
function say(t){$('toast').textContent=t;setTimeout(()=>{$('toast').textContent=''},1600)}
function quiz(){paused=true;$('quiz').classList.remove('hidden');let q=words[Math.floor(Math.random()*words.length)];$('question').textContent='คำว่า “'+q.word+'” เป็นคำแม่กดหรือไม่?';$('answers').innerHTML='';[['เป็นแม่กด',q.correct],['ไม่ใช่แม่กด',!q.correct]].forEach(([label,val])=>{let b=document.createElement('button');b.textContent=label;b.onclick=()=>{$('quiz').classList.add('hidden');paused=false;if(val){score+=100;say('เก่งมาก! +100 คะแนน')}else{lives--;say('ลองใหม่นะ!');updateHUD();if(lives<=0)endGame()}updateHUD()};$('answers').append(b)})}
const words=[{word:'รถ',correct:true},{word:'มด',correct:true},{word:'พืช',correct:true},{word:'บัตร',correct:true},{word:'อากาศ',correct:true},{word:'บ้าน',correct:false},{word:'นก',correct:false},{word:'ลม',correct:false},{word:'แมว',correct:false},{word:'มือ',correct:false}];
function endGame(){running=false;$('overlay').classList.remove('hidden');$('overlay').querySelector('h1').textContent='จบการผจญภัย!';$('overlay').querySelector('p').textContent='คะแนน '+score+' · เหรียญ '+coinCount;$('start').textContent='เล่นอีกครั้ง'}
function start(){score=0;coinCount=0;lives=3;lane=1;playerZ=2;vy=0;avatar.position.set(0,0,2);updateHUD();$('overlay').classList.add('hidden');running=true;paused=false}
$('start').onclick=start;addEventListener('keydown',e=>{if(e.code==='Escape'){paused=!paused;say(paused?'หยุดเกม':'เล่นต่อ')}if(!running||paused)return;if(e.code==='ArrowLeft'||e.code==='KeyA')lane=Math.max(0,lane-1);if(e.code==='ArrowRight'||e.code==='KeyD')lane=Math.min(2,lane+1);if(e.code==='Space'&&!jumping){vy=8.5;jumping=true}if(e.code==='ShiftLeft')speed=18});addEventListener('keyup',e=>{if(e.code==='ShiftLeft')speed=12});
let last=performance.now();function animate(now){requestAnimationFrame(animate);let dt=Math.min((now-last)/1000,.04);last=now;if(running&&!paused){avatar.position.x=THREE.MathUtils.damp(avatar.position.x,lanes[lane],12,dt);avatar.position.z=playerZ;if(jumping){avatar.position.y+=vy*dt;vy-=19*dt;if(avatar.position.y<=0){avatar.position.y=0;vy=0;jumping=false}}
for(let o of obstacles){if(Math.abs(o.z-playerZ)<.8&&Math.abs(o.lane-avatar.position.x)<.8&&avatar.position.y<.65){o.z=999; o.mesh.visible=false;lives--;updateHUD();say('ชนสิ่งกีดขวาง!');if(lives<=0)endGame()}}
for(let c of coins){if(!c.got&&Math.abs(c.z-playerZ)<1&&Math.abs(c.lane-avatar.position.x)<.8){c.got=true;c.mesh.visible=false;coinCount++;score+=10;updateHUD()}}
for(let b of chests){if(!b.got&&Math.abs(b.z-playerZ)<1&&Math.abs(b.lane-avatar.position.x)<.8){b.got=true;b.mesh.visible=false;quiz()}}
playerZ-=speed*dt;score+=Math.round(dt*2);if(playerZ<-105){endGame()}
}camera.position.x=THREE.MathUtils.damp(camera.position.x,avatar.position.x*.35,3,dt);camera.position.y=5+avatar.position.y*.25;camera.position.z=avatar.position.z+10;camera.lookAt(avatar.position.x*.25,1,avatar.position.z-9);renderer.render(scene,camera)}requestAnimationFrame(animate);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
