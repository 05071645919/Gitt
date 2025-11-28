const canvas=document.getElementById("game");
const ctx=canvas.getContext("2d");
let dpr=window.devicePixelRatio||1;
function resize(){
 canvas.width=canvas.clientWidth*dpr;
 canvas.height=canvas.clientHeight*dpr;
 ctx.setTransform(dpr,0,0,dpr,0,0);
}
resize(); window.addEventListener("resize",resize);

let player={x:window.innerWidth/2, y:window.innerHeight-140, w:80, h:80};
let enemies=[];
let bullets=[];
let lastSpawn=0;
let running=true;

const playerImg=new Image();
playerImg.src="airplane1.png";

const enemyImg=new Image();
enemyImg.src="airplane2.png";

document.getElementById("fireBtn").addEventListener("click",()=>fire());

function fire(){
 bullets.push({x:player.x-5, y:player.y-20, w:10, h:20});
}

let swipeStartX=null;
canvas.addEventListener("touchstart",e=>{
 swipeStartX=e.touches[0].clientX;
});
canvas.addEventListener("touchend",e=>{
 if(swipeStartX===null) return;
 let dx=e.changedTouches[0].clientX-swipeStartX;
 if(Math.abs(dx)>40){
   if(dx<0) player.x-=120;
   else player.x+=120;
 }
 swipeStartX=null;
});

function spawnEnemy(){
 enemies.push({
   x:Math.random()*canvas.clientWidth,
   y:-100,
   w:80, h:80
 });
}

function update(dt){
 if(!running) return;
 if(Date.now()-lastSpawn>1000){
   spawnEnemy(); lastSpawn=Date.now();
 }
 enemies.forEach(e=> e.y += 0.25*dt);
 bullets.forEach(b=> b.y -= 0.6*dt);

 enemies=enemies.filter(e=> e.y < canvas.clientHeight+200);
 bullets=bullets.filter(b=> b.y > -50);

 enemies=enemies.filter(e=>{
   for(let b of bullets){
     if(b.x<b.x+e.w && b.x+b.w>e.x && b.y<e.y+e.h && b.y+b.h>e.y){
       e.dead=true;
       b.dead=true;
     }
   }
   return !e.dead;
 });
 bullets=bullets.filter(b=> !b.dead);
}

function draw(){
 ctx.clearRect(0,0,canvas.width,canvas.height);
 if(playerImg.complete){
   ctx.drawImage(playerImg, player.x-player.w/2, player.y, player.w, player.h);
 }
 enemies.forEach(e=>{
   if(enemyImg.complete){
     ctx.drawImage(enemyImg, e.x, e.y, e.w, e.h);
   }
 });
 ctx.fillStyle="yellow";
 bullets.forEach(b=> ctx.fillRect(b.x, b.y, b.w, b.h));
}

let last=0;
function loop(t){
 let dt=t-last; last=t;
 update(dt);
 draw();
 requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
