let img, spoonMask, song, amp, gfx;
const cols = 140;         // 字符列数（越大越清晰）
const aspect = 2.0;       // 字符纵横比补偿
const code = `
model: SDXL; lora rank:16 alpha:16; adamw lr:1.5e-4; steps:1200; res:768;
dataset: bamboo_clean/bamboo_spoon; export: *.safetensors; scheduler: cosine
`.replace(/\s+/g,' ');
let ci = 0;

// —— 与作品一致的配色方案（不含深灰黑，避免文字过暗）——
const palette = [
  [63, 227, 120],   // 亮绿
  [248, 229, 106],  // 荧光黄
  [196, 99, 247],   // 亮紫
  [246, 90, 90],    // 粉红红
  [78, 194, 247],   // 青蓝
  [255, 255, 255]   // 白
];

// —— 新增：覆盖系数（>1 会让背景字符覆盖更多面积）——
const COVERAGE = 1.2;   // 可改为 1.1~1.6，数值越大覆盖越多

function preload(){
  img = loadImage('MrSpoon.jpg');     // 
  song = loadSound('pur-remix-2025.wav');        // 
}
function setup(){
  createCanvas(windowWidth, windowHeight);
  textFont('monospace'); textAlign(LEFT,TOP);
  amp = new p5.Amplitude(); amp.smooth(0.8);
  gfx = createGraphics(cols, int(cols*(img.height/img.width)/aspect));
}
function draw(){
  background(15);

  // 缩成字符网格的灰度底图
  gfx.image(img,0,0,gfx.width,gfx.height);
  gfx.filter(GRAY);

  const level = amp.getLevel();                 // 音量 0~1
  const jitter = map(level,0,0.3,0,0.6,true);   // 抖动幅度
  const bias   = map(level,0,0.3,0.18,0.45,true); // 字符密度阈值

  // 网格到屏幕的缩放
  const stepX = width/gfx.width, stepY = height/gfx.height;
  // —— 修改点：加入 COVERAGE 放大字符尺寸，从而覆盖更多面积 ——
  const chSize = min(stepX, stepY) * COVERAGE;

  // 轻微全局闪烁
  fill(255, 10); rect(0,0,width,height);

  // 代码“流动”的位移（随时间）
  const flow = (millis()*0.0006) % code.length;

  push();
  // 放大后区域会超过原先可见范围，这里仍然居中显示
  translate((width-gfx.width*chSize)/2, (height-gfx.height*chSize)/2);

  for (let y=0; y<gfx.height; y++){
    for (let x=0; x<gfx.width; x++){
      const g = gfx.get(x,y)[0]/255;      // 亮度 0~1
      if (g < (bias + random(-jitter,jitter))){
        const ch = code[(ci + int(flow)) % code.length]; ci++;
        const sz = chSize * map(1-g, 0,1, 0.6,1.25);
        const a  = map(1-g, 0,1, 120,255);

        // 使用调色板取色（带 alpha）
        const c = palette[int(random(palette.length))];
        fill(c[0], c[1], c[2], a);

        textSize(sz);
        const jx = random(-jitter,jitter) * chSize*0.8;
        const jy = random(-jitter,jitter) * chSize*0.8;
        text(ch, x*chSize + jx, y*chSize + jy);
      }
    }
  }
  pop();

  // Mr Spoon “呼吸式”缩放（叠加在上层）
  push();
  const s = 1.0 + 0.03 * sin(millis()*0.003) + 0.05*level;
  translate(width*0.5, height*0.45);
  imageMode(CENTER);
  image(img, 0, 0, img.width*0.4, img.height*0.4); // 若想只放 Mr Spoon 局部，可用裁好的透明PNG
  pop();
}



function mousePressed(){ song.isPlaying() ? song.pause() : song.loop(); }
function windowResized(){ resizeCanvas(windowWidth, windowHeight); }
