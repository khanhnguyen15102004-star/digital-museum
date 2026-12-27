import { CanvasTexture, SRGBColorSpace } from 'three';

const TAU = Math.PI * 2;

// Vẽ hoa văn mặt trống đồng Đông Sơn (cách điệu) lên canvas.
export function createDrumTexture() {
  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const c = canvas.getContext('2d')!;
  c.translate(size / 2, size / 2);

  const bronze = '#7a5520';
  const gold = '#d9b463';

  const disc = (r: number, color: string) => {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.fillStyle = color;
    c.fill();
  };
  const ring = (r: number, width: number) => {
    c.beginPath();
    c.arc(0, 0, r, 0, TAU);
    c.strokeStyle = gold;
    c.lineWidth = width;
    c.stroke();
  };
  const around = (count: number, draw: (i: number) => void) => {
    for (let i = 0; i < count; i++) {
      c.save();
      c.rotate((i * TAU) / count);
      draw(i);
      c.restore();
    }
  };

  disc(505, bronze);
  [500, 478, 415, 395, 275, 255, 190, 170].forEach((r) => ring(r, 7));

  c.fillStyle = gold;

  // Ngôi sao 14 cánh
  c.beginPath();
  for (let i = 0; i < 28; i++) {
    const r = i % 2 ? 62 : 158;
    const a = (i * TAU) / 28;
    c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  c.closePath();
  c.fill();

  // Vành chấm tròn
  around(36, () => {
    c.beginPath();
    c.arc(0, -222, 14, 0, TAU);
    c.lineWidth = 5;
    c.strokeStyle = gold;
    c.stroke();
    c.beginPath();
    c.arc(0, -222, 4, 0, TAU);
    c.fill();
  });

  // Chim Lạc bay ngược chiều kim đồng hồ
  around(8, () => {
    c.translate(0, -335);
    c.beginPath();
    c.moveTo(-95, -6); // mỏ
    c.lineTo(-38, -12);
    c.quadraticCurveTo(-28, -26, -12, -12); // đầu
    c.quadraticCurveTo(0, -30, 34, -56); // cánh trên
    c.quadraticCurveTo(26, -28, 24, -8);
    c.lineTo(92, -18); // đuôi
    c.lineTo(62, 2);
    c.lineTo(88, 20);
    c.lineTo(24, 10);
    c.quadraticCurveTo(22, 32, 34, 52); // cánh dưới
    c.quadraticCurveTo(-4, 30, -14, 8);
    c.quadraticCurveTo(-36, 6, -38, -4);
    c.closePath();
    c.fill();
  });

  // Răng cưa ngoài cùng
  around(64, () => {
    c.beginPath();
    c.moveTo(-19, -421);
    c.lineTo(0, -470);
    c.lineTo(19, -421);
    c.closePath();
    c.fill();
  });

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}
