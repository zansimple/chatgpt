// 由 assets/icon.svg 生成 build/icon.ico 与 build/icon.png（多尺寸 PNG 用于 Linux/源数据）
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const pngToIco = require('png-to-ico');

const SVG = path.join(__dirname, 'assets', 'icon.svg');
const OUT_DIR = path.join(__dirname, 'build');
const SIZES = [16, 24, 32, 48, 64, 128, 256, 512];

(async () => {
  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true });
  const svg = fs.readFileSync(SVG);

  const pngBuffers = {};
  for (const size of SIZES) {
    const buf = await sharp(svg).resize(size, size).png().toBuffer();
    pngBuffers[size] = buf;
    fs.writeFileSync(path.join(OUT_DIR, `icon-${size}.png`), buf);
  }

  // 主图标 PNG（窗口用）
  fs.writeFileSync(path.join(OUT_DIR, 'icon.png'), pngBuffers[512]);

  // ICO（Windows 安装包用），打包多个尺寸
  const ico = await pngToIco([16, 24, 32, 48, 64, 128, 256].map(s => pngBuffers[s]));
  fs.writeFileSync(path.join(OUT_DIR, 'icon.ico'), ico);

  console.log('Icon generated:', path.join(OUT_DIR, 'icon.ico'));
})().catch(err => {
  console.error(err);
  process.exit(1);
});
