// Generates crisp deterministic local Canvas data URLs for thumbnails and built-in media library
// Zero external image requests — works offline and in hermetic environments.

function createCanvasDataUrl(width: number, height: number, draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void): string {
  if (typeof document === 'undefined') return '';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  draw(ctx, width, height);
  return canvas.toDataURL('image/png');
}

let cachedSamples: Array<{ id: string; name: string; width: number; height: number; src: string; tag: string }> | null = null;

export function getSampleMediaAssets() {
  if (cachedSamples) return cachedSamples;

  const portraitGlow = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#ff8a65');
    grad.addColorStop(0.45, '#ec407a');
    grad.addColorStop(1, '#311b92');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Warm sunlit geometric doorway rays (nod to Project 1 thumbnail aesthetic)
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#fff59d';
    ctx.beginPath();
    ctx.moveTo(w * 0.15, 0);
    ctx.lineTo(w * 0.85, 0);
    ctx.lineTo(w * 0.6, h);
    ctx.lineTo(0, h * 0.8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Stylized silhouette portrait + glasses highlight
    ctx.fillStyle = '#1e132b';
    ctx.beginPath();
    ctx.arc(w * 0.48, h * 0.44, w * 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(w * 0.5, h * 0.88, w * 0.42, h * 0.32, 0, Math.PI, 0, false);
    ctx.fill();

    // Glasses rim highlight
    ctx.strokeStyle = '#ffeb3b';
    ctx.lineWidth = 6;
    ctx.strokeRect(w * 0.31, h * 0.39, w * 0.15, h * 0.06);
    ctx.strokeRect(w * 0.52, h * 0.39, w * 0.15, h * 0.06);
  });

  const cyberGrid = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#0f0c29');
    grad.addColorStop(0.55, '#302b63');
    grad.addColorStop(1, '#24243e');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Glowing sun
    const sunGrad = ctx.createLinearGradient(0, h * 0.2, 0, h * 0.5);
    sunGrad.addColorStop(0, '#00f076');
    sunGrad.addColorStop(1, '#7c4dff');
    ctx.fillStyle = sunGrad;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.35, w * 0.26, 0, Math.PI * 2);
    ctx.fill();

    // Horizon grid
    ctx.strokeStyle = 'rgba(0, 240, 118, 0.35)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) {
      const y = h * 0.56 + i * 36;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    for (let i = -6; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + i * 25, h * 0.56);
      ctx.lineTo(w * 0.5 + i * 110, h);
      ctx.stroke();
    }
  });

  const emeraldAurora = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    ctx.fillStyle = '#070b14';
    ctx.fillRect(0, 0, w, h);
    const orb1 = ctx.createRadialGradient(w * 0.3, h * 0.35, 10, w * 0.3, h * 0.35, w * 0.65);
    orb1.addColorStop(0, 'rgba(0, 240, 118, 0.85)');
    orb1.addColorStop(1, 'rgba(0, 240, 118, 0)');
    ctx.fillStyle = orb1;
    ctx.fillRect(0, 0, w, h);

    const orb2 = ctx.createRadialGradient(w * 0.75, h * 0.68, 10, w * 0.75, h * 0.68, w * 0.65);
    orb2.addColorStop(0, 'rgba(124, 77, 255, 0.85)');
    orb2.addColorStop(1, 'rgba(124, 77, 255, 0)');
    ctx.fillStyle = orb2;
    ctx.fillRect(0, 0, w, h);
  });

  const mangaFrame = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    ctx.fillStyle = '#11131f';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, w - 48, h * 0.44);
    ctx.strokeRect(24, h * 0.5 + 12, w - 48, h * 0.44);

    // Speed lines
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 24; i++) {
      const angle = (i / 24) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + Math.cos(angle) * 70, h * 0.25 + Math.sin(angle) * 70);
      ctx.lineTo(w * 0.5 + Math.cos(angle) * 240, h * 0.25 + Math.sin(angle) * 240);
      ctx.stroke();
    }
    ctx.fillStyle = '#7c4dff';
    ctx.font = 'bold 42px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('ACTION', w * 0.5, h * 0.74);
  });

  const goldenFlare = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, h);
    grad.addColorStop(0, '#f97316');
    grad.addColorStop(0.5, '#db2777');
    grad.addColorStop(1, '#1e1b4b');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath();
    ctx.arc(w * 0.65, h * 0.3, 140, 0, Math.PI * 2);
    ctx.fill();
  });

  const studioTexture = createCanvasDataUrl(540, 960, (ctx, w, h) => {
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 32) {
      for (let x = 0; x < w; x += 32) {
        ctx.fillStyle = (x + y) % 64 === 0 ? 'rgba(255,255,255,0.06)' : 'rgba(124,77,255,0.08)';
        ctx.fillRect(x, y, 28, 28);
      }
    }
  });

  cachedSamples = [
    { id: 'media-1', name: 'Warm Portrait', width: 540, height: 960, src: portraitGlow, tag: 'Photos' },
    { id: 'media-2', name: 'Cyber Horizon', width: 540, height: 960, src: cyberGrid, tag: 'VFX' },
    { id: 'media-3', name: 'Emerald Aurora', width: 540, height: 960, src: emeraldAurora, tag: 'Overlays' },
    { id: 'media-4', name: 'Manga Split', width: 540, height: 960, src: mangaFrame, tag: 'Frames' },
    { id: 'media-5', name: 'Golden Flare', width: 540, height: 960, src: goldenFlare, tag: 'Overlays' },
    { id: 'media-6', name: 'Grid Texture', width: 540, height: 960, src: studioTexture, tag: 'PSD' },
  ];

  return cachedSamples;
}

export function formatTimecode(seconds: number, fps = 60): string {
  const safe = Math.max(0, seconds);
  const mins = Math.floor(safe / 60);
  const secs = Math.floor(safe % 60);
  const frames = Math.floor((safe - Math.floor(safe)) * fps);
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}:${pad(frames)}`;
}
