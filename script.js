const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const W = canvas.width;
const H = canvas.height;

const paddleWidth = 12;
const paddleHeight = 110;
const paddleSpeed = 420; 
const aiSpeed = 300; 
const leftPaddle = {
  x: 20,
  y: (H - paddleHeight) / 2,
  width: paddleWidth,
  height: paddleHeight
};

const rightPaddle = {
  x: W - 20 - paddleWidth,
  y: (H - paddleHeight) / 2,
  width: paddleWidth,
  height: paddleHeight
};

const ballRadius = 8;
let ball = {
  x: W / 2,
  y: H / 2,
  vx: 0,
  vy: 0,
  speed: 380 
};

let score = { left: 0, right: 0 };

let keys = { ArrowUp: false, ArrowDown: false };
let mouseControl = null; 
function resetBall(direction = (Math.random() > 0.5 ? 1 : -1)) {
  ball.x = W / 2;
  ball.y = H / 2;
  ball.speed = 380;
  const angle = (Math.random() * Math.PI / 3) - (Math.PI / 6); 
  ball.vx = direction * ball.speed * Math.cos(angle);
  ball.vy = ball.speed * Math.sin(angle);
}

function clamp(v, a, b) {
  return Math.max(a, Math.min(b, v));
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const y = e.clientY - rect.top;
  mouseControl = y;
});

canvas.addEventListener('mouseleave', () => {
  mouseControl = null;
});

window.addEventListener('keydown', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    keys[e.code] = true;
    e.preventDefault();
  }
});

window.addEventListener('keyup', (e) => {
  if (e.code === 'ArrowUp' || e.code === 'ArrowDown') {
    keys[e.code] = false;
    e.preventDefault();
  }
});

function paddleCollision(p, b) {
  return b.x - ballRadius < p.x + p.width &&
         b.x + ballRadius > p.x &&
         b.y - ballRadius < p.y + p.height &&
         b.y + ballRadius > p.y;
}

let lastTime = 0;

function update(dt) {
  if (!mouseControl) {
    if (keys.ArrowUp) leftPaddle.y -= paddleSpeed * dt;
    if (keys.ArrowDown) leftPaddle.y += paddleSpeed * dt;
  } else {
    leftPaddle.y = mouseControl - leftPaddle.height / 2;
  }
  leftPaddle.y = clamp(leftPaddle.y, 0, H - leftPaddle.height);

  const targetY = ball.y - rightPaddle.height / 2;
  const diff = targetY - rightPaddle.y;
  const maxMove = aiSpeed * dt;
  if (Math.abs(diff) > maxMove) {
    rightPaddle.y += Math.sign(diff) * maxMove;
  } else {
    rightPaddle.y = targetY;
  }
  rightPaddle.y = clamp(rightPaddle.y, 0, H - rightPaddle.height);

  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;

  if (ball.y - ballRadius < 0) {
    ball.y = ballRadius;
    ball.vy = -ball.vy;
  } else if (ball.y + ballRadius > H) {
    ball.y = H - ballRadius;
    ball.vy = -ball.vy;
  }

  if (ball.x - ballRadius < 0) {
    score.right += 1;
    resetBall(1);
    return;
  } else if (ball.x + ballRadius > W) {
    score.left += 1;
    resetBall(-1);
    return;
  }

  if (paddleCollision(leftPaddle, ball) && ball.vx < 0) {
    ball.x = leftPaddle.x + leftPaddle.width + ballRadius;
    const relative = (ball.y - (leftPaddle.y + leftPaddle.height / 2)) / (leftPaddle.height / 2);
    const maxBounce = Math.PI / 3; 
    const bounceAngle = relative * maxBounce;
    const speedIncrease = 1.05;
    ball.speed *= speedIncrease;
    ball.vx = ball.speed * Math.cos(bounceAngle);
    ball.vy = ball.speed * Math.sin(bounceAngle);
    if (ball.vx < 0) ball.vx = -ball.vx;
  }

  if (paddleCollision(rightPaddle, ball) && ball.vx > 0) {
    ball.x = rightPaddle.x - ballRadius;
    const relative = (ball.y - (rightPaddle.y + rightPaddle.height / 2)) / (rightPaddle.height / 2);
    const maxBounce = Math.PI / 3;
    const bounceAngle = relative * maxBounce;
    const speedIncrease = 1.05;
    ball.speed *= speedIncrease;
    ball.vx = -ball.speed * Math.cos(bounceAngle);
    ball.vy = ball.speed * Math.sin(bounceAngle);
    if (ball.vx > 0) ball.vx = -ball.vx;
  }
}

function drawNet() {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 2;
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();
  ctx.restore();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = 'rgba(255,255,255,0.02)';
  ctx.fillRect(0, 0, W, H);

  drawNet();

  ctx.fillStyle = '#e6fffb';
  roundRect(ctx, leftPaddle.x, leftPaddle.y, leftPaddle.width, leftPaddle.height, 6, true, false);
  roundRect(ctx, rightPaddle.x, rightPaddle.y, rightPaddle.width, rightPaddle.height, 6, true, false);

  ctx.beginPath();
  ctx.fillStyle = '#6ee7b7';
  ctx.arc(ball.x, ball.y, ballRadius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '32px system-ui, -apple-system, "Segoe UI", Roboto, Arial';
  ctx.textAlign = 'center';
  ctx.fillText(score.left, W * 0.25, 50);
  ctx.fillText(score.right, W * 0.75, 50);

  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('Left: You', W * 0.25, 72);
  ctx.fillText('Right: Computer', W * 0.75, 72);
}

function roundRect(ctx, x, y, w, h, r, fill, stroke) {
  if (r === undefined) r = 5;
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) ctx.fill();
  if (stroke) ctx.stroke();
}

function loop(timestamp) {
  if (!lastTime) lastTime = timestamp;
  const dt = (timestamp - lastTime) / 1000;
  lastTime = timestamp;

  update(dt);
  draw();

  requestAnimationFrame(loop);
}

resetBall((Math.random() > 0.5) ? 1 : -1);
requestAnimationFrame(loop);

(function scaleCanvasForHiDPI() {
  const dpr = window.devicePixelRatio || 1;
  if (dpr === 1) return;
  const cssW = canvas.width;
  const cssH = canvas.height;
  canvas.width = cssW * dpr;
  canvas.height = cssH * dpr;
  canvas.style.width = cssW + 'px';
  canvas.style.height = cssH + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
})();