// 弾：作る・入れる・動かす・描く（足すものの形）（１０-５）
// 持つもの：BULLET_SPEED・BULLET_SIZE・SHOOT_TIME・bullets・shootTimer
// 毎回どう変えるか：createBullet・resetBullets・shoot・updateBullets・collideBullets
// どう描くか：drawBullets

const BULLET_SPEED = 500;     // 弾の速さ（px/秒）
const BULLET_SIZE = 8;
const SHOOT_TIME = 0.25;      // 次に撃てるまでの時間（秒）

// ① 作る：中心の位置と、向き（角度）から弾を作る
function createBullet(cx, cy, angle) {
  return {
    x: cx - BULLET_SIZE / 2,
    y: cy - BULLET_SIZE / 2,
    w: BULLET_SIZE,
    h: BULLET_SIZE,
    vx: Math.cos(angle) * BULLET_SPEED,   // 向き（長さ1）× 速さ
    vy: Math.sin(angle) * BULLET_SPEED,
    alive: true,
    bounced: false                        // 追加：壁に跳ね返ったか
  };
}

// ② 入れる
let bullets = [];
let shootTimer = 0;   // 次に撃てるまでの残り時間（タイマーの形・続ける）

// 最初の値（★ main.js の resetGame から呼ばれる）
function resetBullets() {
  bullets = [];
  shootTimer = 0;
  explosions = [];   // 追加：爆発もリセット
}

// 撃つ：砲身の先から、照準の向きに1発
function shoot() {
  if (shootTimer > 0) {
    return;
  }
  const pcx = player.x + player.w / 2;
  const pcy = player.y + player.h / 2;
  const tipX = pcx + Math.cos(player.aim) * 28;   // 砲身の先（９-６の長さ 28）
  const tipY = pcy + Math.sin(player.aim) * 28;
  bullets.push(createBullet(tipX, tipY, player.aim));
  shootTimer = SHOOT_TIME;
}

// プレイ中にクリックしたら撃つ
canvas.addEventListener("pointerdown", () => {
  if (gameState === "play") {
    shoot();
  }
});

// ③ 動かす：全部の弾を進め、画面の外に出た弾は外す
function updateBullets(dt) {
  if (shootTimer > 0) {
    shootTimer = shootTimer - dt;
  }
  for (const b of bullets) {
    b.x = b.x + b.vx * dt;
    b.y = b.y + b.vy * dt;

    // ★追加：まだ跳ね返っていなければ、ステージの壁で1回だけ跳ね返る
    if (!b.bounced) {
      if (b.x < 0 || b.x + b.w > STAGE_W) {
        b.vx = -b.vx;
        b.bounced = true;
      } else if (b.y < 0 || b.y + b.h > canvas.height) {
        b.vy = -b.vy;
        b.bounced = true;
      }
    }

    if (b.x < camera.x - 20 || b.x > camera.x + canvas.width + 20 || b.y < -20 || b.y > canvas.height + 20) {
      b.alive = false;   // 画面の外（横はカメラから見る）（１１-５）
    }
  }
  bullets = bullets.filter((b) => b.alive);
}

// 弾が敵に当たったら、両方を消して点数
function collideBullets() {
  for (const b of bullets) {
    for (const enemy of enemies) {
      if (b.alive && enemy.alive && aabb(b, enemy)) {
        b.alive = false;
        enemy.alive = false;     // ★ enemy.js の敵を書き換える
        score = score + 1;       // ★ main.js の値を書き換える
        spawnExplosion(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2); // ★追加：爆発を出す
        player.squishTimer = 0.15;                                    // ★追加：プレイヤーを伸び縮みさせる
      }
    }
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // ★ enemy.js の配列を書き換える（消えた弾は、次の updateBullets で外れる）
}

// ④ 描く
function drawBullets() {
  ctx.fillStyle = "#ffd166";
  for (const b of bullets) {
    ctx.fillRect(b.x, b.y, b.w, b.h);
  }
  ctx.fillStyle = "#e8eeff";
  ctx.fillText("弾 = " + bullets.length, 10, 60);
}

// ★追加：爆発（画像）（1コマ 64×64、横に8コマ）
const explosionImg = new Image();
explosionImg.src = "explosion.png";
let explosions = [];

function spawnExplosion(cx, cy) {
  explosions.push({ x: cx, y: cy, frameIndex: 0, frameTimer: 0 });
}

function updateExplosions(dt) {
  for (const ex of explosions) {
    ex.frameTimer += dt;
    if (ex.frameTimer >= 0.05) {   // 0.05秒ごとにコマを進める
      ex.frameIndex += 1;
      ex.frameTimer = 0;
    }
  }
  explosions = explosions.filter((ex) => ex.frameIndex < 8); // 8コマ目まで行ったら消す
}

function drawExplosions() {
  for (const ex of explosions) {
    const sx = ex.frameIndex * 64;
    ctx.drawImage(explosionImg, sx, 0, 64, 64, ex.x - 32, ex.y - 32, 64, 64);
  }
}
