// ステージ：画面（canvas）と床

const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

const floor = { x: 0, y: 320, w: 640, h: 40 };


// 坂：x が SLOPE_START から SLOPE_END までのあいだで、床が floor.y から SLOPE_TOP まで上がる
const SLOPE_START = 300;
const SLOPE_END = 460;
const SLOPE_TOP = 240;
 
// x の所の床の高さを返す
function floorYAt(x) {
  if (x < SLOPE_START) {
    return floor.y;
  }
  if (x > SLOPE_END) {
    return SLOPE_TOP;
  }
  return floor.y + (x - SLOPE_START) / (SLOPE_END - SLOPE_START) * (SLOPE_TOP - floor.y);
}




// 床を描く（★ main.js の draw から呼ばれる）
function drawStage() {
  ctx.fillStyle = "#203060";
  ctx.beginPath();
  ctx.moveTo(0, canvas.height);
  ctx.lineTo(0, floor.y);
  ctx.lineTo(SLOPE_START, floor.y);
  ctx.lineTo(SLOPE_END, SLOPE_TOP);
  ctx.lineTo(canvas.width, SLOPE_TOP);
  ctx.lineTo(canvas.width, canvas.height);
  ctx.closePath();
  ctx.fill();
}