// 敵：作る・入れる・動かす・描く（足すものの形）
const MAX_ENEMIES = 6;   // 敵は、同時にこの数まで

// ① 作る：敵を1体作って返す関数（呼ぶたびに、新しい敵が1体できる）
function createEnemy(x, vx) {
  return { x: x, y: floor.y - 32, w: 32, h: 32, vx: vx, alive: true };
}

// ② 入れる：敵をまとめて入れる配列（７-６で入れ直すので let）
let enemies = [];
let spawnTimer = 0;   // 敵を出すタイマー
let nextSpawn = 2;    // 次の敵を出すまでの時間（秒）

// 最初の敵を入れ直す（★ main.js の resetGame から呼ばれる）
function resetEnemies() {
  enemies = [];
  enemies.push(createEnemy(200, 80));
  enemies.push(createEnemy(380, -120));
  enemies.push(createEnemy(540, 60));

  const guard = createEnemy(500, 80); // 作る（ほかの敵と同じ）
  guard.type = "guard";               // 敵の種類を表す値
  guard.startX = 500;                 // 生まれたときの位置
  enemies.push(guard);    
  spawnTimer = 0;
  nextSpawn = 2;

  const wave = createEnemy(100, 120);   // 敵を作る（x=100, 横の速さ=120）
  wave.type = "wave";                   // 種類を "wave" にする
  wave.baseY = 200;                     // 最初の高さ（基準の y）
  wave.angle = 0;                       // 角度（最初は 0）
  enemies.push(wave);                   // 配列に入れる
}

// 敵を時間で出す（タイマーの形・くり返す）
function spawnEnemies(dt) {
  spawnTimer = spawnTimer + dt;
  if (spawnTimer >= nextSpawn) {
    if (enemies.length < MAX_ENEMIES) {
      // 左の端か右の端か、くじで決める（１１-５：今見えている画面の端から出す）
      if (Math.random() < 0.5) {
        enemies.push(createEnemy(camera.x, 100));                        // 画面の左の端から、右へ
      } else {
        enemies.push(createEnemy(camera.x + canvas.width - 32, -100));   // 画面の右の端から、左へ
      }
    }
    spawnTimer = 0;
    nextSpawn = 1 + Math.random() * 2;   // 次は 1〜3 秒のどれか
  }
}

// ③ 動かす：配列の敵を1体ずつ取り出して、同じ処理をする
function updateEnemies(dt) {
  for (const enemy of enemies) {
    enemy.x = enemy.x + enemy.vx * dt;

    if (enemy.type === "guard") {
      if (enemy.x < enemy.startX - 80) {
        enemy.x = enemy.startX - 80;
        enemy.vx = -enemy.vx;
      }
      if (enemy.x + enemy.w > enemy.startX + 80) {
        enemy.x = enemy.startX + 80 - enemy.w;
        enemy.vx = -enemy.vx;
      }
      enemy.y = floor.y - enemy.h;

    } else if (enemy.type === "wave") {
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = -enemy.vx;
      }
      if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
        enemy.x = STAGE_W - enemy.w;
        enemy.vx = -enemy.vx;
      }
      enemy.angle = enemy.angle + 4 * dt;
      enemy.y = enemy.baseY + Math.sin(enemy.angle) * 40;

    } else {
      if (enemy.x < 0) {
        enemy.x = 0;
        enemy.vx = -enemy.vx;
      }
      if (enemy.x + enemy.w > STAGE_W) {      // ステージの右の端（１１-５）
        enemy.x = STAGE_W - enemy.w;
        enemy.vx = -enemy.vx;
      }
      enemy.y = floor.y - enemy.h;
    }
  }
}

// プレイヤーとぶつかったとき：上から落ちてきたときだけ、敵を倒す
function collideWithEnemies(prevBottom) {
  for (const enemy of enemies) {
    if (aabb(player, enemy) && prevBottom <= enemy.y && player.vy > 0) {
      enemy.alive = false;            // 倒した（状態を書き換える）
      player.vy = -JUMP_SPEED / 2;    // 踏んだら、少し跳ねる
      spawnExplosion(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2); // ★追加：踏んだときも爆発を出す
      
      if (enemy.type === "guard") {
        score = score + 2;            // 青い敵なら2点
      } else {
        score = score + 1;            // 普通の敵なら1点
      }

    } else if (aabb(player, enemy) && player.hitTimer <= 0) {
      player.hp = player.hp - 1;      // 横から当たった：HP を減らす（★ player.js の値を書き換える）
      player.hitTimer = HIT_TIME;     // しばらく当たらない
    } 
  }
  enemies = enemies.filter((enemy) => enemy.alive);   // 生きている敵だけを残す
}

// ④ 描く：配列の敵を1体ずつ取り出して描く
function drawEnemies() {
  ctx.fillStyle = "#ff6b6b";
  for (const enemy of enemies) {
    if (enemy.type === "guard") {
      ctx.fillStyle = "#6699ff";
    } else if (enemy.type === "wave") {
      ctx.fillStyle = "#c77dff";
    } else {
      ctx.fillStyle = "#ff6b6b";
    }
    ctx.fillRect(enemy.x, enemy.y, enemy.w, enemy.h);
  }

  ctx.fillStyle = "#e8eeff";
  ctx.fillText("敵 = " + enemies.length, 10, 40);
}
