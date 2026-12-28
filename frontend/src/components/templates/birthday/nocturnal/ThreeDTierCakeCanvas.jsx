import React, { useEffect, useRef } from 'react';

const drawEllipse = (ctx, cx, cy, rx, ry, fill, stroke = null, lineWidth = 1) => {
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
};

const drawTierCylinder = (ctx, cx, topY, height, rx, ry, sideGrad, topFill) => {
  ctx.beginPath();
  ctx.moveTo(cx - rx, topY);
  ctx.lineTo(cx - rx, topY + height);
  ctx.ellipse(cx, topY + height, rx, ry, 0, Math.PI, 0, true);
  ctx.lineTo(cx + rx, topY);
  ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI, false);
  ctx.closePath();
  ctx.fillStyle = sideGrad;
  ctx.fill();

  drawEllipse(ctx, cx, topY, rx, ry, topFill, 'rgba(242,202,80,0.22)', 1);
};

const drawGanacheDrips = (ctx, cx, topY, rx, ry, maxDrop, rotAngle) => {
  const dripCount = 15;
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, topY, rx + 0.5, ry + 0.5, 0, Math.PI, Math.PI * 2, false);
  ctx.lineTo(cx + rx + 0.5, topY + 6);

  const visible = [];
  for (let i = 0; i < dripCount; i++) {
    const theta = (i / dripCount) * Math.PI * 2 + rotAngle;
    if (Math.sin(theta) >= -0.05) {
      const px = cx + Math.cos(theta) * rx;
      const py = topY + Math.sin(theta) * ry;
      const wave = 0.55 + 0.45 * Math.sin(i * 2.3 + 0.7);
      const drop = maxDrop * wave;
      visible.push({ px, py, drop, theta });
    }
  }
  visible.sort((a, b) => a.px - b.px);

  ctx.beginPath();
  ctx.ellipse(cx, topY, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#2B1612';
  ctx.fill();

  // Front ganache band
  ctx.beginPath();
  ctx.ellipse(cx, topY, rx + 0.5, ry, 0, 0, Math.PI, false);
  if (visible.length > 0) {
    for (let i = visible.length - 1; i >= 0; i--) {
      const d = visible[i];
      const nextX = i > 0 ? visible[i - 1].px : cx - rx;
      const midX = (d.px + nextX) / 2;
      ctx.quadraticCurveTo(d.px, d.py + d.drop + 10, midX, topY + ry * 0.65);
    }
  }
  ctx.closePath();
  const dripGrad = ctx.createLinearGradient(cx - rx, topY, cx + rx, topY + maxDrop);
  dripGrad.addColorStop(0, '#1D0E0B');
  dripGrad.addColorStop(0.35, '#3A1F18');
  dripGrad.addColorStop(0.55, '#4A281E');
  dripGrad.addColorStop(1, '#1B0D0A');
  ctx.fillStyle = dripGrad;
  ctx.fill();

  // Specular highlights on drips
  for (const d of visible) {
    if (d.drop > maxDrop * 0.45) {
      ctx.beginPath();
      ctx.ellipse(d.px - 2.5, d.py + d.drop * 0.55, 2.2, d.drop * 0.24, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,244,230,0.22)';
      ctx.fill();
    }
  }
  ctx.restore();
};

const drawRosetteRing = (ctx, cx, cy, rx, ry, count, rotAngle, scale = 1) => {
  const items = [];
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2 + rotAngle;
    const x = cx + Math.cos(theta) * rx;
    const y = cy + Math.sin(theta) * ry;
    items.push({ x, y, z: Math.sin(theta), idx: i });
  }
  items.sort((a, b) => a.z - b.z);

  for (const it of items) {
    const r = (6.5 + it.z * 1.4) * scale;
    const g = ctx.createRadialGradient(it.x - r * 0.3, it.y - r * 0.3, r * 0.1, it.x, it.y, r);
    g.addColorStop(0, '#FFFDF9');
    g.addColorStop(0.65, '#F5E7D2');
    g.addColorStop(1, '#D3BDA0');
    ctx.beginPath();
    ctx.arc(it.x, it.y, r, 0, Math.PI * 2);
    ctx.fillStyle = g;
    ctx.fill();

    // Subtle swirl highlight
    ctx.beginPath();
    ctx.arc(it.x - r * 0.15, it.y - r * 0.15, r * 0.42, 0.2, Math.PI * 1.5);
    ctx.strokeStyle = 'rgba(212,175,55,0.28)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }
};

const drawBerries = (ctx, cx, cy, rx, ry, count, rotAngle) => {
  const berries = [];
  for (let i = 0; i < count; i++) {
    const theta = (i / count) * Math.PI * 2 + rotAngle + 0.25;
    berries.push({
      x: cx + Math.cos(theta) * rx,
      y: cy + Math.sin(theta) * ry,
      z: Math.sin(theta),
      isCherry: i % 2 === 1,
    });
  }
  berries.sort((a, b) => a.z - b.z);

  for (const b of berries) {
    if (b.isCherry) {
      const cg = ctx.createRadialGradient(b.x - 2, b.y - 3, 1, b.x, b.y, 7.5);
      cg.addColorStop(0, '#FF7A8F');
      cg.addColorStop(0.45, '#B61734');
      cg.addColorStop(1, '#5A0818');
      ctx.beginPath();
      ctx.arc(b.x, b.y - 2, 6.8, 0, Math.PI * 2);
      ctx.fillStyle = cg;
      ctx.fill();
      ctx.beginPath();
      ctx.arc(b.x - 2.2, b.y - 4.2, 1.8, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255,255,255,0.65)';
      ctx.fill();
    } else {
      // Strawberry
      ctx.save();
      ctx.translate(b.x, b.y - 3);
      const sg = ctx.createRadialGradient(-2, -3, 1, 0, 0, 9);
      sg.addColorStop(0, '#F54B64');
      sg.addColorStop(0.65, '#B9162D');
      sg.addColorStop(1, '#680B18');
      ctx.beginPath();
      ctx.moveTo(0, 8);
      ctx.bezierCurveTo(-8, 2, -9, -7, 0, -7);
      ctx.bezierCurveTo(9, -7, 8, 2, 0, 8);
      ctx.fillStyle = sg;
      ctx.fill();
      // Leaf calyx
      ctx.fillStyle = '#3C6B47';
      ctx.beginPath();
      ctx.ellipse(-2.5, -7, 3.5, 1.8, -0.35, 0, Math.PI * 2);
      ctx.ellipse(2.5, -7, 3.5, 1.8, 0.35, 0, Math.PI * 2);
      ctx.fill();
      // Seed sparkle
      ctx.fillStyle = 'rgba(255,220,180,0.65)';
      ctx.fillRect(-3, -2, 1.2, 1.2);
      ctx.fillRect(2, -1, 1.2, 1.2);
      ctx.fillRect(-0.5, 2, 1.2, 1.2);
      ctx.restore();
    }
  }
};

export function ThreeDTierCakeCanvas({
  candlesLit = true,
  isCut = false,
  topperText = 'Happy 25th',
  spotlightPulse = false,
}) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    rot: 0,
    dragging: false,
    lastX: 0,
    entrance: 0,
    cutProgress: 0,
    knifeProgress: 0,
    smoke: [],
    prevLit: true,
    candlesLit,
    isCut,
    topperText,
    spotlightPulse,
  });

  useEffect(() => {
    const s = stateRef.current;
    if (s.prevLit && !candlesLit) {
      // Spawn smoke puffs from all 5 candle positions
      for (let i = 0; i < 5; i++) {
        for (let p = 0; p < 7; p++) {
          s.smoke.push({
            candleIdx: i,
            ox: (Math.random() - 0.5) * 10,
            oy: Math.random() * 6,
            vx: (Math.random() - 0.5) * 0.45,
            vy: -(0.7 + Math.random() * 0.9),
            r: 4 + Math.random() * 5,
            alpha: 0.72,
          });
        }
      }
    }
    s.prevLit = candlesLit;
    s.candlesLit = candlesLit;
  }, [candlesLit]);

  useEffect(() => {
    stateRef.current.isCut = isCut;
    if (!isCut) {
      stateRef.current.cutProgress = 0;
      stateRef.current.knifeProgress = 0;
    }
  }, [isCut]);

  useEffect(() => {
    stateRef.current.topperText = topperText;
  }, [topperText]);

  useEffect(() => {
    stateRef.current.spotlightPulse = spotlightPulse;
  }, [spotlightPulse]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    let width = 460;
    let height = 430;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(300, rect.width || 460);
      height = Math.max(340, rect.height || 430);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = (t) => {
      const s = stateRef.current;
      ctx.clearRect(0, 0, width, height);

      if (!s.dragging && !prefersReduced) {
        s.rot += 0.0045;
      }
      s.entrance = Math.min(1, s.entrance + 0.028);
      const easeOut = 1 - Math.pow(1 - s.entrance, 3);

      if (s.isCut) {
        s.knifeProgress = Math.min(1, s.knifeProgress + 0.032);
        if (s.knifeProgress > 0.55) {
          s.cutProgress = Math.min(1, s.cutProgress + 0.028);
        }
      }

      const scaleFactor = Math.min(width / 460, height / 430) * (0.86 + 0.14 * easeOut);
      const cx = width / 2;
      const baseY = height * 0.8 + (1 - easeOut) * 34;

      // Spotlight glow behind cake
      const glowPulse = s.spotlightPulse ? 1.35 + Math.sin(t * 0.01) * 0.2 : 1;
      const bgGlow = ctx.createRadialGradient(
        cx,
        height * 0.48,
        20,
        cx,
        height * 0.48,
        width * 0.48 * glowPulse
      );
      bgGlow.addColorStop(0, s.spotlightPulse ? 'rgba(242,202,80,0.38)' : 'rgba(242,202,80,0.18)');
      bgGlow.addColorStop(0.55, 'rgba(249,180,191,0.08)');
      bgGlow.addColorStop(1, 'rgba(18,15,22,0)');
      ctx.fillStyle = bgGlow;
      ctx.fillRect(0, 0, width, height);

      ctx.save();
      ctx.translate(cx, baseY);
      ctx.scale(scaleFactor, scaleFactor);

      // Floor contact shadow
      drawEllipse(ctx, 0, 26, 146, 20, 'rgba(0,0,0,0.55)');

      // Brushed gold pedestal base
      const pedBaseGrad = ctx.createLinearGradient(-85, 0, 85, 0);
      pedBaseGrad.addColorStop(0, '#8A6B1C');
      pedBaseGrad.addColorStop(0.3, '#F2CA50');
      pedBaseGrad.addColorStop(0.55, '#FFF0B8');
      pedBaseGrad.addColorStop(0.85, '#B68E2B');
      pedBaseGrad.addColorStop(1, '#6E5312');

      ctx.beginPath();
      ctx.moveTo(-28, -22);
      ctx.quadraticCurveTo(-34, 8, -78, 18);
      ctx.lineTo(78, 18);
      ctx.quadraticCurveTo(34, 8, 28, -22);
      ctx.closePath();
      ctx.fillStyle = pedBaseGrad;
      ctx.fill();
      drawEllipse(ctx, 0, 18, 78, 11, pedBaseGrad);

      // Pedestal plate
      drawEllipse(ctx, 0, -22, 138, 24, '#8A6B1C');
      const plateGrad = ctx.createLinearGradient(-138, -26, 138, -26);
      plateGrad.addColorStop(0, '#9E7B23');
      plateGrad.addColorStop(0.32, '#F2CA50');
      plateGrad.addColorStop(0.52, '#FFF2C2');
      plateGrad.addColorStop(0.8, '#C9A238');
      plateGrad.addColorStop(1, '#7D5E15');
      drawEllipse(ctx, 0, -27, 138, 24, plateGrad, 'rgba(255,250,230,0.4)', 1.2);

      // Lower tier
      const lowerSideGrad = ctx.createLinearGradient(-112, 0, 112, 0);
      lowerSideGrad.addColorStop(0, '#CBB394');
      lowerSideGrad.addColorStop(0.28, '#FBF4E9');
      lowerSideGrad.addColorStop(0.52, '#FFFDF9');
      lowerSideGrad.addColorStop(0.82, '#E6D6BF');
      lowerSideGrad.addColorStop(1, '#BBA284');
      drawTierCylinder(ctx, 0, -112, 82, 112, 22, lowerSideGrad, '#FBF4E9');

      // Subtle gold ribbon trim at bottom of lower tier
      ctx.beginPath();
      ctx.ellipse(0, -33, 112, 21, 0, 0, Math.PI, false);
      ctx.strokeStyle = 'rgba(242,202,80,0.65)';
      ctx.lineWidth = 3;
      ctx.stroke();

      // Lower ganache drips
      drawGanacheDrips(ctx, 0, -112, 112, 22, 34, s.rot);

      // Lower tier rosette ring & berries
      drawRosetteRing(ctx, 0, -112, 97, 18, 16, s.rot, 0.92);
      drawBerries(ctx, 0, -112, 90, 17, 6, s.rot);

      // Upper tier
      const upperSideGrad = ctx.createLinearGradient(-74, 0, 74, 0);
      upperSideGrad.addColorStop(0, '#CBB394');
      upperSideGrad.addColorStop(0.3, '#FBF4E9');
      upperSideGrad.addColorStop(0.52, '#FFFFFF');
      upperSideGrad.addColorStop(0.82, '#E8DAC6');
      upperSideGrad.addColorStop(1, '#BAA082');
      drawTierCylinder(ctx, 0, -184, 72, 74, 15.5, upperSideGrad, '#FFFDF9');

      // Upper ganache drips
      drawGanacheDrips(ctx, 0, -184, 74, 15.5, 27, s.rot * 1.25);
      drawRosetteRing(ctx, 0, -184, 62, 12.5, 12, s.rot * 1.15, 0.78);
      drawBerries(ctx, 0, -184, 53, 10.5, 5, -s.rot * 0.8);

      // Golden Cake Topper
      ctx.save();
      ctx.strokeStyle = '#D4AF37';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-16, -188);
      ctx.lineTo(-16, -242);
      ctx.moveTo(16, -188);
      ctx.lineTo(16, -242);
      ctx.stroke();

      ctx.font = "italic 600 26px 'Playfair', Georgia, serif";
      ctx.textAlign = 'center';
      ctx.shadowColor = 'rgba(242,202,80,0.85)';
      ctx.shadowBlur = 16;
      const topGrad = ctx.createLinearGradient(-64, -264, 64, -238);
      topGrad.addColorStop(0, '#D4AF37');
      topGrad.addColorStop(0.5, '#FFF3BE');
      topGrad.addColorStop(1, '#F2CA50');
      ctx.fillStyle = topGrad;
      ctx.fillText(s.topperText || 'Happy 25th', 0, -246);
      ctx.restore();

      // 5 Taper Candles
      const candleTops = [];
      for (let i = 0; i < 5; i++) {
        const theta = ((i / 5) * Math.PI * 2) + s.rot * 0.9;
        const cxCandle = Math.cos(theta) * 34;
        const cyCandle = -188 + Math.sin(theta) * 7.5;
        candleTops.push({ x: cxCandle, y: cyCandle, z: Math.sin(theta), idx: i });
      }
      candleTops.sort((a, b) => a.z - b.z);

      for (const c of candleTops) {
        const cH = 38;
        const cGrad = ctx.createLinearGradient(c.x - 3, 0, c.x + 3, 0);
        cGrad.addColorStop(0, '#D9C2A3');
        cGrad.addColorStop(0.45, '#FBF4E9');
        cGrad.addColorStop(1, '#C5AD8E');
        ctx.fillStyle = cGrad;
        ctx.fillRect(c.x - 3.2, c.y - cH, 6.4, cH);

        // Gold stripe on taper
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(c.x - 3.2, c.y - cH + 9, 6.4, 2.2);

        // Wick
        ctx.strokeStyle = '#1D1411';
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(c.x, c.y - cH);
        ctx.lineTo(c.x, c.y - cH - 5);
        ctx.stroke();

        if (s.candlesLit) {
          const flick = Math.sin(t * 0.018 + c.idx * 2.1) * 1.9;
          const fx = c.x + flick * 0.45;
          const fy = c.y - cH - 12;

          // Flame halo
          const halo = ctx.createRadialGradient(fx, fy, 1, fx, fy, 20);
          halo.addColorStop(0, 'rgba(255,228,128,0.85)');
          halo.addColorStop(0.4, 'rgba(242,160,40,0.35)');
          halo.addColorStop(1, 'rgba(242,160,40,0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(fx, fy, 20, 0, Math.PI * 2);
          ctx.fill();

          // Outer teardrop flame
          ctx.beginPath();
          ctx.moveTo(c.x, c.y - cH - 4);
          ctx.quadraticCurveTo(c.x - 6, fy + 2, fx, fy - 7 - flick * 0.4);
          ctx.quadraticCurveTo(c.x + 6, fy + 2, c.x, c.y - cH - 4);
          ctx.fillStyle = '#FFB43B';
          ctx.fill();

          // Inner bright core
          ctx.beginPath();
          ctx.ellipse(fx * 0.35 + c.x * 0.65, fy + 2, 2.1, 4.4, 0, 0, Math.PI * 2);
          ctx.fillStyle = '#FFFCE6';
          ctx.fill();
        }
      }

      // Smoke puffs after candles are extinguished
      for (let i = s.smoke.length - 1; i >= 0; i--) {
        const sm = s.smoke[i];
        const anchor = candleTops.find((c) => c.idx === sm.candleIdx) || candleTops[0];
        sm.ox += sm.vx;
        sm.oy += sm.vy;
        sm.r += 0.14;
        sm.alpha -= 0.011;
        if (sm.alpha <= 0) {
          s.smoke.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, sm.alpha);
        ctx.fillStyle = '#E6DFD6';
        ctx.beginPath();
        ctx.arc(anchor.x + sm.ox, anchor.y - 44 + sm.oy, sm.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Animated Cut Wedge Slice revealing sponge, cream & berry layers
      if (s.cutProgress > 0.01) {
        const slide = s.cutProgress * 58;
        ctx.save();
        ctx.translate(slide * 0.85, slide * 0.45);

        // Exposed wedge shadow
        drawEllipse(ctx, 20, -24, 34, 9, 'rgba(0,0,0,0.42)');

        // Sponge / cream / berry layered cross-section
        const sx = 6;
        const sy = -98;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 48, sy + 14);
        ctx.lineTo(sx + 48, sy + 68);
        ctx.lineTo(sx, sy + 54);
        ctx.closePath();
        ctx.fillStyle = '#D9A76E'; // golden sponge
        ctx.fill();

        // Whipped cream layer
        ctx.fillStyle = '#FFFDF9';
        ctx.beginPath();
        ctx.moveTo(sx, sy + 18);
        ctx.lineTo(sx + 48, sy + 32);
        ctx.lineTo(sx + 48, sy + 39);
        ctx.lineTo(sx, sy + 25);
        ctx.closePath();
        ctx.fill();

        // Berry jam layer
        ctx.fillStyle = '#A81834';
        ctx.beginPath();
        ctx.moveTo(sx, sy + 35);
        ctx.lineTo(sx + 48, sy + 49);
        ctx.lineTo(sx + 48, sy + 55);
        ctx.lineTo(sx, sy + 41);
        ctx.closePath();
        ctx.fill();

        // Ganache cap on slice
        ctx.fillStyle = '#2B1612';
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx + 48, sy + 14);
        ctx.lineTo(sx + 26, sy - 6);
        ctx.closePath();
        ctx.fill();

        // Slice side frosting
        ctx.fillStyle = '#F5E7D2';
        ctx.beginPath();
        ctx.moveTo(sx + 48, sy + 14);
        ctx.lineTo(sx + 60, sy + 5);
        ctx.lineTo(sx + 60, sy + 59);
        ctx.lineTo(sx + 48, sy + 68);
        ctx.closePath();
        ctx.fill();

        ctx.restore();
      }

      // Gleaming silver-and-gold knife descending during cut animation
      if (s.isCut && s.knifeProgress > 0 && s.knifeProgress < 0.99) {
        const dropY = -280 + Math.sin(s.knifeProgress * Math.PI) * 185;
        ctx.save();
        ctx.translate(22, dropY);
        ctx.rotate(-0.42);
        const bladeGrad = ctx.createLinearGradient(0, -8, 0, 8);
        bladeGrad.addColorStop(0, '#FFFFFF');
        bladeGrad.addColorStop(0.5, '#C8CFD8');
        bladeGrad.addColorStop(1, '#848C98');
        ctx.fillStyle = bladeGrad;
        ctx.beginPath();
        ctx.moveTo(-6, -4);
        ctx.lineTo(66, -2);
        ctx.quadraticCurveTo(78, 2, 66, 8);
        ctx.lineTo(-6, 7);
        ctx.closePath();
        ctx.fill();
        // Gold handle
        ctx.fillStyle = '#D4AF37';
        ctx.fillRect(-42, -4, 36, 10);
        ctx.restore();
      }

      // Orbiting golden sparkles
      if (!prefersReduced) {
        for (let i = 0; i < 10; i++) {
          const ang = t * 0.0012 + (i / 10) * Math.PI * 2;
          const ox = Math.cos(ang) * (145 + (i % 2) * 18);
          const oy = -125 + Math.sin(ang * 1.4) * 58;
          ctx.save();
          ctx.globalAlpha = 0.4 + 0.5 * Math.sin(t * 0.004 + i);
          ctx.fillStyle = i % 3 === 0 ? '#F9B4BF' : '#F2CA50';
          ctx.beginPath();
          ctx.arc(ox, oy, 1.8 + (i % 2), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.restore();

      if (!prefersReduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const handlePointerDown = (e) => {
    stateRef.current.dragging = true;
    stateRef.current.lastX = e.clientX;
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const handlePointerMove = (e) => {
    if (!stateRef.current.dragging) return;
    const dx = e.clientX - stateRef.current.lastX;
    stateRef.current.lastX = e.clientX;
    stateRef.current.rot += dx * 0.012;
  };
  const handlePointerUp = () => {
    stateRef.current.dragging = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerUp}
      role="img"
      aria-label={`Interactive 3D two-tier birthday cake topped with ${topperText}`}
      className="w-full h-[290px] sm:h-[430px] cursor-grab active:cursor-grabbing touch-none select-none"
    />
  );
}

export default ThreeDTierCakeCanvas;
