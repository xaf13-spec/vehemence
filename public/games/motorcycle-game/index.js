const c = document.createElement("canvas");
const ctx = c.getContext("2d");
c.width = 500;
c.height = 350;
document.body.appendChild(c);

let perm = [];
while (perm.length < 255) {
  perm.push(Math.floor(Math.random() * 255));
}

const lerp = (a, b, t) => a + ((b - a) * (1 - Math.cos(t * Math.PI))) / 2;
const noise = (x) => {
  x = ((x * 0.01) % 255 + 255) % 255;
  return lerp(perm[Math.floor(x)], perm[Math.ceil(x) % 255], x - Math.floor(x));
};

const player = new (function () {
  this.reset = () => {
    this.x = c.width / 2;
    this.y = 0;
    this.ySpeed = 0;
    this.rot = 0;
    this.rSpeed = 0;
  };

  this.reset();
  this.img = new Image();
  this.img.src = "bike.svg";
  this.draw = function () {
    const p1 = c.height - noise(t + this.x) * 0.25;
    const p2 = c.height - noise(t + 5 + this.x) * 0.25;

    let grounded = 0;

    if (p1 - 15 > this.y) this.ySpeed += 0.1;
    else {
      this.ySpeed -= this.y - (p1 - 15);
      this.y = p1 - 15;
      grounded = 1;
    }

    if (!playing || (grounded && Math.abs(this.rot) > Math.PI * 0.5)) {
      playing = false;
      this.rSpeed = 0;
      k.ArrowUp = 1;
      this.x -= speed * 5;
    }

    const angle = Math.atan2(p2 - 15 - this.y, 5);
    this.y += this.ySpeed;

    if (grounded && playing) {
      this.rot -= (this.rot - angle) * 0.5;
      this.rSpeed -= angle - this.rot;
    }
    this.rSpeed += (k.ArrowLeft - k.ArrowRight) * 0.05;

    this.rot -= this.rSpeed * 0.1;
    if (this.rot > Math.PI) this.rot = -Math.PI;
    if (this.rot < -Math.PI) this.rot = Math.PI;

    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.rot);
    if (this.img.complete && this.img.naturalWidth) ctx.drawImage(this.img, -18, -18, 36, 36);
    ctx.restore();
  };
})();

let t = 0;
let speed = 0;
let playing = true;
const k = { ArrowUp: 0, ArrowDown: 0, ArrowLeft: 0, ArrowRight: 0 };
function loop() {
  if (player.x < 0) restart();
  speed -= (speed - (k.ArrowUp - k.ArrowDown)) * 0.01;
  t += 10 * speed;
  ctx.fillStyle = "#19f";
  ctx.fillRect(0, 0, c.width, c.height);

  ctx.fillStyle = "black";
  ctx.beginPath();
  ctx.moveTo(0, c.height);
  for (let i = 0; i < c.width; i++)
    ctx.lineTo(i, c.height - noise(t + i) * 0.25);
  ctx.lineTo(c.width, c.height);
  ctx.fill();

  player.draw();
  requestAnimationFrame(loop);
}
function restart(){t=0;speed=0;playing=true;Object.keys(k).forEach(key=>k[key]=0);player.reset()}
window.addEventListener("keydown",e=>{if(e.key in k){e.preventDefault();k[e.key]=1}});
window.addEventListener("keyup",e=>{if(e.key in k){e.preventDefault();k[e.key]=0}});
window.addEventListener("blur",()=>Object.keys(k).forEach(key=>k[key]=0));
document.querySelectorAll("[data-key]").forEach(b=>{const key=b.dataset.key;b.addEventListener("pointerdown",e=>{b.setPointerCapture(e.pointerId);k[key]=1});for(const event of ["pointerup","pointercancel","lostpointercapture"])b.addEventListener(event,()=>k[key]=0)});
document.querySelector("#restart").addEventListener("click",restart);

loop();
