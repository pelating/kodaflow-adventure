const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
resizeCanvas();
window.addEventListener("resize", resizeCanvas);
function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

const tileSize = 48;

const levelMap = [
  [1,1,1,1,1,1,1,1,1,1],
  [1,5,0,2,0,0,0,0,3,1],
  [1,0,1,0,1,0,1,0,0,1],
  [1,0,0,0,0,0,0,4,0,1],
  [1,1,1,1,1,1,1,1,1,1]
];

const playerSprite = new Image(); playerSprite.src = "assets/player.png";
const enemySprite = new Image(); enemySprite.src = "assets/enemy.png";
const coinSprite = new Image(); coinSprite.src = "assets/coin.png";
const portalSprite = new Image(); portalSprite.src = "assets/portal.png";
const tileSprite = new Image(); tileSprite.src = "assets/tile.png";
const wallSprite = new Image(); wallSprite.src = "assets/wall.png";

const sCoin = new Audio("assets/coin.wav");
const sHit = new Audio("assets/hit.wav");
const sWin = new Audio("assets/win.wav");
const sGameOver = new Audio("assets/gameover.wav");

let player={x:0,y:0,r:20,speed:4};
let enemies=[]; let coins=[]; let portal=null;
let lives=3; let coinsCollected=0; let totalCoins=0;
let keys={};

function init(){
  for(let y=0;y<levelMap.length;y++){
    for(let x=0;x<levelMap[y].length;x++){
      let v=levelMap[y][x];
      let cx=x*tileSize+tileSize/2, cy=y*tileSize+tileSize/2;
      if(v===5){player.x=cx;player.y=cy;}
      if(v===2){coins.push({x:cx,y:cy,r:16}); totalCoins++;}
      if(v===3){portal={x:cx,y:cy,r:20};}
      if(v===4){enemies.push({x:cx,y:cy,r:20,dir:1});}
    }
  }
}
init();

function draw(){
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for(let y=0;y<levelMap.length;y++){
    for(let x=0;x<levelMap[y].length;x++){
      let v=levelMap[y][x]; let px=x*tileSize,py=y*tileSize;
      if(v===1) ctx.drawImage(wallSprite,px,py,tileSize,tileSize);
      else ctx.drawImage(tileSprite,px,py,tileSize,tileSize);
    }
  }
  coins.forEach(c=>ctx.drawImage(coinSprite,c.x-16,c.y-16,32,32));
  if(portal) ctx.drawImage(portalSprite,portal.x-24,portal.y-24,48,48);
  enemies.forEach(e=>ctx.drawImage(enemySprite,e.x-20,e.y-20,40,40));
  ctx.drawImage(playerSprite,player.x-20,player.y-20,40,40);
}

function update(){
  if(keys["ArrowUp"]) player.y-=player.speed;
  if(keys["ArrowDown"]) player.y+=player.speed;
  if(keys["ArrowLeft"]) player.x-=player.speed;
  if(keys["ArrowRight"]) player.x+=player.speed;
  enemies.forEach(e=>{e.x+=e.dir*2; if(Math.random()<0.01) e.dir*=-1;});
  coins=coins.filter(c=>{let d=Math.hypot(player.x-c.x,player.y-c.y);
    if(d<player.r+c.r){coinsCollected++; sCoin.play(); return false;} return true;});
  enemies.forEach(e=>{let d=Math.hypot(player.x-e.x,player.y-e.y);
    if(d<player.r+e.r){lives--; sHit.play();
      if(lives<=0){showOverlay("😵 Game Over",()=>location.reload()); sGameOver.play();}
      else{player.x=tileSize*1.5; player.y=tileSize*1.5;}}});
  if(portal && coinsCollected>=totalCoins){
    let d=Math.hypot(player.x-portal.x,player.y-portal.y);
    if(d<player.r+portal.r){showOverlay("🎉 Kamu Menang!",()=>location.reload()); sWin.play();}
  }
}

function showOverlay(text,onClick){
  const div=document.createElement("div");
  div.className="overlay";
  div.innerHTML=`<h1>${text}</h1>`;
  const btn=document.createElement("button");
  btn.textContent="Main Lagi"; btn.onclick=onClick;
  div.appendChild(btn);
  document.body.appendChild(div);
  clearInterval(loop);
}

document.addEventListener("keydown",e=>keys[e.key]=true);
document.addEventListener("keyup",e=>keys[e.key]=false);

document.getElementById("btnUp").addEventListener("touchstart",()=>keys["ArrowUp"]=true);
document.getElementById("btnUp").addEventListener("touchend",()=>keys["ArrowUp"]=false);
document.getElementById("btnDown").addEventListener("touchstart",()=>keys["ArrowDown"]=true);
document.getElementById("btnDown").addEventListener("touchend",()=>keys["ArrowDown"]=false);
document.getElementById("btnLeft").addEventListener("touchstart",()=>keys["ArrowLeft"]=true);
document.getElementById("btnLeft").addEventListener("touchend",()=>keys["ArrowLeft"]=false);
document.getElementById("btnRight").addEventListener("touchstart",()=>keys["ArrowRight"]=true);
document.getElementById("btnRight").addEventListener("touchend",()=>keys["ArrowRight"]=false);

function gameLoop(){update();draw();}
let loop=setInterval(gameLoop,30);
