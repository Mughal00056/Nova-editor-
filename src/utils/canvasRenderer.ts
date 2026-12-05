import { EasingKind, Keyframe, Layer, Project } from '../types/editor';

function cubicBezierY(t: number, p1x: number, p1y: number, p2x: number, p2y: number): number {
  const x = Math.max(0, Math.min(1, t));
  // Solve u for x(u) = t using Newton-Raphson / binary fallback
  let u = x;
  for (let i = 0; i < 6; i++) {
    const cx = 3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
    const dx =
      3 * (1 - u) * (1 - u) * p1x +
      6 * (1 - u) * u * (p2x - p1x) +
      3 * u * u * (1 - p2x);
    if (Math.abs(dx) < 1e-5) break;
    u = Math.max(0, Math.min(1, u - (cx - x) / dx));
  }
  return 3 * (1 - u) * (1 - u) * u * p1y + 3 * (1 - u) * u * u * p2y + u * u * u;
}

function applyEasing(t: number, easing: EasingKind, bezier?: [number, number, number, number]): number {
  const x = Math.max(0, Math.min(1, t));
  if (bezier) {
    return cubicBezierY(x, bezier[0], bezier[1], bezier[2], bezier[3]);
  }
  switch (easing) {
    case 'ease-in':
      return x * x;
    case 'ease-out':
      return 1 - (1 - x) * (1 - x);
    case 'ease-in-out':
      return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
    case 'bounce': {
      const n1 = 7.5625;
      const d1 = 2.75;
      if (x < 1 / d1) return n1 * x * x;
      if (x < 2 / d1) {
        const y = x - 1.5 / d1;
        return n1 * y * y + 0.75;
      }
      if (x < 2.5 / d1) {
        const y = x - 2.25 / d1;
        return n1 * y * y + 0.9375;
      }
      const y = x - 2.625 / d1;
      return n1 * y * y + 0.984375;
    }
    default:
      return x;
  }
}

export function getInterpolatedProp(
  layer: Layer,
  prop: Keyframe['property'],
  time: number,
  fallback: number
): number {
  const kfs = layer.keyframes
    .filter((k) => k.property === prop)
    .sort((a, b) => a.time - b.time);

  if (kfs.length === 0) return fallback;
  if (time <= kfs[0].time) return kfs[0].value;
  if (time >= kfs[kfs.length - 1].time) return kfs[kfs.length - 1].value;

  for (let i = 0; i < kfs.length - 1; i++) {
    const a = kfs[i];
    const b = kfs[i + 1];
    if (time >= a.time && time <= b.time) {
      const span = Math.max(0.0001, b.time - a.time);
      const progress = applyEasing((time - a.time) / span, b.easing, b.bezier);
      return a.value + (b.value - a.value) * progress;
    }
  }
  return fallback;
}

const imageCache = new Map<string, HTMLImageElement>();

export function getCachedImage(src: string): HTMLImageElement | null {
  if (!src) return null;
  const existing = imageCache.get(src);
  if (existing) {
    return existing.complete ? existing : null;
  }
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.src = src;
  imageCache.set(src, img);
  return img.complete ? img : null;
}

export function resolveBackgroundColor(project: Project): string | null {
  switch (project.background) {
    case 'Black':
      return '#000000';
    case 'Dark gray':
      return '#2a2d36';
    case 'Light gray':
      return '#d4d4d8';
    case 'White':
      return '#ffffff';
    case 'Green':
      return '#16a34a';
    case 'Blue':
      return '#2563eb';
    case 'Transparent':
      return null;
    case 'Custom':
      return project.customBgColor || '#1e1b4b';
    default:
      return '#000000';
  }
}

function drawShapePath(
  ctx: CanvasRenderingContext2D,
  kind: Layer['shapeKind'],
  w: number,
  h: number
) {
  const hw = w / 2;
  const hh = h / 2;
  ctx.beginPath();
  switch (kind) {
    case 'circle':
      ctx.ellipse(0, 0, hw, hh, 0, 0, Math.PI * 2);
      break;
    case 'rounded': {
      const r = Math.min(hw, hh) * 0.28;
      ctx.roundRect(-hw, -hh, w, h, r);
      break;
    }
    case 'triangle':
      ctx.moveTo(0, -hh);
      ctx.lineTo(hw, hh);
      ctx.lineTo(-hw, hh);
      ctx.closePath();
      break;
    case 'diamond':
      ctx.moveTo(0, -hh);
      ctx.lineTo(hw, 0);
      ctx.lineTo(0, hh);
      ctx.lineTo(-hw, 0);
      ctx.closePath();
      break;
    case 'arrow':
      ctx.moveTo(-hw, -hh * 0.28);
      ctx.lineTo(hw * 0.2, -hh * 0.28);
      ctx.lineTo(hw * 0.2, -hh * 0.72);
      ctx.lineTo(hw, 0);
      ctx.lineTo(hw * 0.2, hh * 0.72);
      ctx.lineTo(hw * 0.2, hh * 0.28);
      ctx.lineTo(-hw, hh * 0.28);
      ctx.closePath();
      break;
    case 'star': {
      const spikes = 5;
      const outer = Math.min(hw, hh);
      const inner = outer * 0.45;
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (i * Math.PI) / spikes - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'polygon': {
      const sides = 6;
      const r = Math.min(hw, hh);
      for (let i = 0; i < sides; i++) {
        const a = (i * Math.PI * 2) / sides - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      break;
    }
    case 'ring':
      ctx.arc(0, 0, Math.min(hw, hh), 0, Math.PI * 2);
      break;
    case 'line':
    case 'wide-line':
      ctx.moveTo(-hw, 0);
      ctx.lineTo(hw, 0);
      break;
    default:
      ctx.rect(-hw, -hh, w, h);
      break;
  }
}

export function renderComposition(
  ctx: CanvasRenderingContext2D,
  project: Project,
  time: number,
  options?: {
    upscaled?: boolean;
    ruleOfThirds?: boolean;
    selectedLayerId?: string | null;
    includeSelectionOverlay?: boolean;
  }
) {
  const cw = ctx.canvas.width;
  const ch = ctx.canvas.height;
  const scaleX = cw / project.width;
  const scaleY = ch / project.height;

  ctx.clearRect(0, 0, cw, ch);

  const bg = resolveBackgroundColor(project);
  if (bg) {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, cw, ch);
  }

  const activeLayers = project.layers.filter(
    (l) => l.visible && time >= l.startTime && time <= l.startTime + l.duration
  );

  for (const layer of activeLayers) {
    if (layer.type === 'audio' || layer.type === 'null') continue;

    const localTime = (time - layer.startTime) * (layer.speed || 1);
    let x = getInterpolatedProp(layer, 'x', time, layer.x);
    let y = getInterpolatedProp(layer, 'y', time, layer.y);
    let s = getInterpolatedProp(layer, 'scale', time, layer.scale);
    let rot = getInterpolatedProp(layer, 'rotation', time, layer.rotation);
    let opacity = getInterpolatedProp(layer, 'opacity', time, layer.opacity);

    // Post-keyframe motion modifiers (from video 00:45 Motion modal)
    const motion = layer.postMotion || 'none';
    if (motion === 'wiggle') {
      x += Math.sin(localTime * 11) * 18;
      y += Math.cos(localTime * 9) * 14;
      rot += Math.sin(localTime * 7) * 3;
    } else if (motion === 'oscillate') {
      x += Math.sin(localTime * 6) * 45;
    } else if (motion === 'pulse') {
      s *= 1 + Math.sin(localTime * 8) * 0.12;
    } else if (motion === 'blink') {
      opacity *= Math.sin(localTime * 12) > 0 ? 1 : 0.2;
    } else if (motion === 'exaggerate') {
      s *= 1 + Math.abs(Math.sin(localTime * 5)) * 0.25;
      rot += Math.sin(localTime * 5) * 8;
    } else if (motion === 'bounce') {
      y -= Math.abs(Math.sin(localTime * 6)) * 42;
    }

    // Intro Animation
    const animDur = 0.55;
    if (layer.animationIn && layer.animationIn !== 'none' && localTime < animDur) {
      const p = applyEasing(localTime / animDur, 'ease-out');
      if (layer.animationIn === 'fade') opacity *= p;
      else if (layer.animationIn === 'pop') s *= 0.35 + 0.65 * p;
      else if (layer.animationIn === 'slide-up') y += (1 - p) * 180;
      else if (layer.animationIn === 'spin') rot += (1 - p) * 360;
    }

    if (layer.animationIn === 'shake') {
      x += Math.sin(localTime * 34) * 14;
      y += Math.cos(localTime * 27) * 10;
      rot += Math.sin(localTime * 22) * 2.5;
    }

    // Layer Effects
    let blurPx = 0;
    let glowPx = 0;
    let hueDeg = 0;
    let vignetteAmt = 0;
    let chromaticAmt = 0;

    for (const fx of layer.effects) {
      if (!fx.enabled) continue;
      const n = fx.name.toLowerCase();
      if (n.includes('shake') || n.includes('wiggle') || n.includes('turbulent')) {
        const amp = (fx.intensity / 100) * 24;
        x += Math.sin(localTime * 36) * amp;
        y += Math.cos(localTime * 29) * amp * 0.7;
      } else if (n.includes('blur') || n.includes('gaussian')) {
        blurPx += (fx.intensity / 100) * 18;
      } else if (n.includes('glow') || n.includes('bloom') || n.includes('light')) {
        glowPx += (fx.intensity / 100) * 32;
      } else if (n.includes('hue') || n.includes('color') || n.includes('cc')) {
        hueDeg += (fx.intensity / 100) * 360;
      } else if (n.includes('vignette')) {
        vignetteAmt = Math.max(vignetteAmt, fx.intensity / 100);
      } else if (n.includes('chromatic') || n.includes('rgb')) {
        chromaticAmt = Math.max(chromaticAmt, (fx.intensity / 100) * 14);
      } else if (n.includes('tile') || n.includes('spin')) {
        rot += (localTime * fx.intensity * 1.2) % 360;
      }
    }

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, opacity / 100));
    ctx.globalCompositeOperation =
      layer.blendMode === 'normal' ? 'source-over' : (layer.blendMode as GlobalCompositeOperation);

    const filterParts: string[] = [];
    if (blurPx > 0.2) filterParts.push(`blur(${blurPx.toFixed(1)}px)`);
    if (hueDeg > 0.5) filterParts.push(`hue-rotate(${hueDeg.toFixed(0)}deg)`);
    if (options?.upscaled) filterParts.push('contrast(1.08) saturate(1.12)');
    if (filterParts.length > 0) ctx.filter = filterParts.join(' ');

    const cx = (project.width / 2 + x) * scaleX;
    const cy = (project.height / 2 + y) * scaleY;
    ctx.translate(cx, cy);
    ctx.rotate((rot * Math.PI) / 180);
    const syScale = layer.scaleY ?? s;
    ctx.scale((layer.flipX ? -1 : 1) * s * scaleX, (layer.flipY ? -1 : 1) * syScale * scaleY);

    if (layer.shadowBlur || glowPx > 0) {
      ctx.shadowBlur = (layer.shadowBlur || 0) + glowPx;
      ctx.shadowColor = glowPx > 0 ? '#7c4dff' : layer.shadowColor || 'rgba(0,0,0,0.75)';
    }

    const w = layer.width;
    const h = layer.height;

    if (layer.type === 'image' && layer.src) {
      const img = getCachedImage(layer.src);
      if (img) {
        if (chromaticAmt > 0.5) {
          ctx.save();
          ctx.globalAlpha *= 0.5;
          ctx.drawImage(img, -w / 2 - chromaticAmt, -h / 2, w, h);
          ctx.drawImage(img, -w / 2 + chromaticAmt, -h / 2, w, h);
          ctx.restore();
        }
        ctx.drawImage(img, -w / 2, -h / 2, w, h);
      } else {
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-w / 2, -h / 2, w, h);
      }
      if (layer.borderWidth && layer.borderWidth > 0) {
        ctx.strokeStyle = layer.borderColor || '#ffffff';
        ctx.lineWidth = layer.borderWidth;
        ctx.strokeRect(-w / 2, -h / 2, w, h);
      }
    } else if (layer.type === 'solid') {
      ctx.fillStyle = layer.color || '#7c4dff';
      ctx.fillRect(-w / 2, -h / 2, w, h);
    } else if (layer.type === 'shape') {
      drawShapePath(ctx, layer.shapeKind || 'rounded', w, h);
      if (
        layer.shapeKind === 'ring' ||
        layer.shapeKind === 'line' ||
        layer.shapeKind === 'wide-line'
      ) {
        ctx.strokeStyle = layer.color || '#00f076';
        ctx.lineWidth =
          layer.shapeKind === 'wide-line'
            ? Math.max(24, layer.borderWidth || 28)
            : Math.max(8, layer.borderWidth || 16);
        ctx.lineCap = 'round';
        ctx.stroke();
      } else {
        ctx.fillStyle = layer.color || '#7c4dff';
        ctx.fill();
        if (layer.borderWidth && layer.borderWidth > 0) {
          ctx.strokeStyle = layer.borderColor || '#ffffff';
          ctx.lineWidth = layer.borderWidth;
          ctx.stroke();
        }
      }
    } else if (layer.type === 'text') {
      const fSize = layer.fontSize || 96;
      const fFamily = layer.fontFamily || 'Plus Jakarta Sans';
      ctx.font = `${layer.fontWeight || 800} ${fSize}px "${fFamily}", "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = layer.textAlign || 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = layer.color || '#ffffff';

      let rawText = layer.text || 'Text';
      if (layer.aeTextAnimator === 'typewriter') {
        const count = Math.max(1, Math.floor(Math.min(1, localTime / 1.2) * rawText.length));
        rawText = rawText.slice(0, count);
      }

      const lines = rawText.split('\n');
      const lh = fSize * (layer.lineSpacing ?? 1.15);
      const spacingPx = (layer.letterSpacing ?? 0) * fSize * 0.1;

      lines.forEach((line, idx) => {
        const ly =
          (idx - (lines.length - 1) / 2) * lh +
          (layer.aeTextAnimator === 'wave-char' ? Math.sin(localTime * 6 + idx) * 14 : 0);

        if (spacingPx !== 0 && 'letterSpacing' in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = `${spacingPx}px`;
        }
        if ((layer.borderWidth && layer.borderWidth > 0) || layer.outlineOnly) {
          ctx.strokeStyle = layer.borderColor || layer.color || '#ffffff';
          ctx.lineWidth = Math.max(3, layer.borderWidth || 4);
          ctx.strokeText(line, 0, ly);
        }
        if (!layer.outlineOnly) {
          ctx.fillText(line, 0, ly);
        }
      });
    } else if (layer.type === 'light') {
      const rad = Math.max(w, h) * 0.6;
      const g = ctx.createRadialGradient(0, 0, 10, 0, 0, rad);
      g.addColorStop(0, layer.color || 'rgba(255, 240, 180, 0.9)');
      g.addColorStop(0.5, 'rgba(124, 77, 255, 0.25)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.fill();
    } else if (layer.type === 'adjustment') {
      ctx.fillStyle = 'rgba(124, 77, 255, 0.14)';
      ctx.fillRect(-w / 2, -h / 2, w, h);
    } else if (layer.type === '3d') {
      const r = Math.min(w, h) * 0.35;
      ctx.strokeStyle = layer.color || '#38bdf8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + localTime * 0.7;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.85;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
        ctx.lineTo(0, 0);
        ctx.moveTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else if (layer.type === 'draw' && layer.drawPaths) {
      for (const stroke of layer.drawPaths) {
        if (stroke.points.length < 2) continue;
        ctx.beginPath();
        ctx.strokeStyle = stroke.color;
        ctx.lineWidth = stroke.size;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.moveTo(stroke.points[0].x, stroke.points[0].y);
        for (let i = 1; i < stroke.points.length; i++) {
          ctx.lineTo(stroke.points[i].x, stroke.points[i].y);
        }
        ctx.stroke();
      }
    }

    ctx.restore();

    if (vignetteAmt > 0) {
      ctx.save();
      const vGrad = ctx.createRadialGradient(cw / 2, ch / 2, cw * 0.2, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
      vGrad.addColorStop(0, 'rgba(0,0,0,0)');
      vGrad.addColorStop(1, `rgba(0,0,0,${(vignetteAmt * 0.88).toFixed(2)})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, cw, ch);
      ctx.restore();
    }
  }

  if (options?.ruleOfThirds) {
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cw / 3, 0);
    ctx.lineTo(cw / 3, ch);
    ctx.moveTo((cw * 2) / 3, 0);
    ctx.lineTo((cw * 2) / 3, ch);
    ctx.moveTo(0, ch / 3);
    ctx.lineTo(cw, ch / 3);
    ctx.moveTo(0, (ch * 2) / 3);
    ctx.lineTo(cw, (ch * 2) / 3);
    ctx.stroke();
    ctx.restore();
  }

  // Selection Bounding Box with White Handles & Yellow Center Crosshair
  if (options?.includeSelectionOverlay && options.selectedLayerId) {
    const sel = activeLayers.find((l) => l.id === options.selectedLayerId);
    if (sel) {
      const x = getInterpolatedProp(sel, 'x', time, sel.x);
      const y = getInterpolatedProp(sel, 'y', time, sel.y);
      const s = getInterpolatedProp(sel, 'scale', time, sel.scale);
      const rot = getInterpolatedProp(sel, 'rotation', time, sel.rotation);
      const cx = (project.width / 2 + x) * scaleX;
      const cy = (project.height / 2 + y) * scaleY;
      const bw = Math.max(40, sel.width * s * scaleX);
      const bh = Math.max(40, sel.height * (sel.scaleY ?? s) * scaleY);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((rot * Math.PI) / 180);

      ctx.strokeStyle = '#3b82f6';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.moveTo(0, -9);
      ctx.lineTo(0, 9);
      ctx.stroke();

      const pts = [
        [-bw / 2, -bh / 2],
        [bw / 2, -bh / 2],
        [-bw / 2, bh / 2],
        [bw / 2, bh / 2],
        [0, -bh / 2],
        [0, bh / 2],
        [-bw / 2, 0],
        [bw / 2, 0],
      ];
      ctx.fillStyle = '#ffffff';
      for (const [px, py] of pts) {
        ctx.fillRect(px - 3.5, py - 3.5, 7, 7);
      }

      ctx.beginPath();
      ctx.strokeStyle = '#3b82f6';
      ctx.moveTo(bw / 2, 0);
      ctx.lineTo(bw / 2 + 18, 0);
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(bw / 2 + 18, 0, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#00f076';
      ctx.stroke();

      ctx.restore();
    }
  }
}
