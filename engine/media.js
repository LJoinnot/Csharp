// ============================================================================
// 1. PIXEL ART SVG ENGINE & 16-BIT SCENE CANVAS
// ============================================================================
const PAL = {
  '.': null, 'W': '#f8fafc', 'G': '#94a3b8', 'D': '#334155', 'K': '#0f172a',
  'C': '#38bdf8', 'T': '#14b8a6', 'B': '#1d4ed8', 'O': '#fb923c', 'R': '#ef4444',
  'Y': '#facc15', 'P': '#c084fc', 'E': '#4ade80', 'S': '#fde68a', 'M': '#92400e',
  'I': '#bae6fd', 'V': '#6d28d9'
};

function makeSVG(grid, size=64) {
  const h = grid.length, w = grid[0].length;
  let rects = '';
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const col = PAL[grid[y][x]];
      if (col) rects += `<rect x="${x}" y="${y}" width="1" height="1" fill="${col}"/>`;
    }
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${w} ${h}" shape-rendering="crispEdges">${rects}</svg>`;
}

const SPRITES = {
  cosmo: [
    "....WWWWWW......","...WGGGGGGW.....","..WGCCCCCCGW....","..WGCCWICCGW....",
    "..WGCCCCCCGW....","...WGGGGGGW.....","....TTTTTT......","..OOTWWWWTOO....",
    "..OOTWYYWTOO....","..OOTWWWWTOO....","...G.TTTT.G.....",".....WWWW.......",
    "....WW..WW......","....TT..TT......","...DDD..DDD.....","................"
  ],
  station: [
    ".......CC.......","......CCCC......",".....GWWWWG.....","....GWCCCCWG....",
    "..GGWWWWWWWWGG..",".GCCCCCCCCCCCCG.","GWWYWWYWWYWWYWWG",".GDDDDDDDDDDDDG.",
    "..GG..GGGG..GG..","......GTTG......",".....GTTTTG.....","......OOOO......"
  ],
  drone: [
    ".....DDDDDD.....","...DDGGGGGGDD...","..DGGGRRRRGGGD..","..DGGRYYYYRGGD..",
    "..DGGGRRRRGGGD..","...DDGGGGGGDD...","....D.DDDD.D....","...R..D..D..R...",
    "..R........R....","................"
  ],
  canyon: [
    "................","............YY..","...........YYYY.","MM............MM",
    "MMM..........MMM","MMMM........MMMM","MMMMM......MMMMM","MMMMMM....MMMMMM",
    "OOOOOO....OOOOOO","RRRRRRRRRRRRRRRR"
  ],
  pyramide: [
    ".......YY.......","......YYYY......",".....OYYYYO.....","....OOOOOOOO....",
    "...OOOCCCOOOO...","..OOOCCCCCOOOO..",".OOOOCCCCCOOOOO.","OOOOOOOOOOOOOOOO",
    "MMMMMMMMMMMMMMMM","DDDDDDDDDDDDDDDD"
  ],
  foret: [
    "......EEEE......","....EEEEEEEE....","...EEETTTTEEE...","..EEETCCCCTEEE..",
    "...EEEEEEEEEE...",".....EEEEEE.....",".......MM.......",".......MM.......",
    "......MMMM......","....EEEEEEEE...."
  ],
  kryx: [
    "..R..........R..","..RR..PPPP..RR..","...RPPPPPPPPR...","...PPKRRRRKPP...",
    "..PPPPPPPPPPPP..","..PPWWRRRRWWPP..","...PPPPPPPPPP...","..DDPPYYYYPPDD..",
    ".DDDPPPPPPPPDDD.","..DD..PPPP..DD..",".....DD..DD.....","................"
  ],
  calmar: [
    "....PPPPPPPP....","..PPPPPPPPPPPP..",".PPPKWPPPPWKPPP.",".PPPKKPPPPKKPPP.",
    "..PPPPPPPPPPPP..","...PP.PPPP.PP...","..PP..P..P..PP..",".PP..P....P..PP.",
    "................"
  ],
  spectre: [
    "....CCCCCCCC....","..CCIIIIIIIIIC..",".CCIIKIIIIKIICC.",".CCIIKIIIIKIICC.",
    ".CCIIIIIIIIIIIC.",".CCIIIIKKIIIIIC.","..CCIIIIIIIIIC..","..C..CC..CC..C..",
    "................"
  ],
  glacier: [
    "......II........",".....IIII...I...","....ICCCCI.III..","...IICCCCIIICCI.",
    "..IIICCCCCICCCCI",".IIIICCCCCICCCCI","IIIIICCCCCICCCCC","CCCCCCCCCCCCCCCC"
  ],
  flotte: [
    "..........RR....","....DDDDDDDDDD..","..DDGGGGGGGGGGD.",".DGCCGGCCGGCCGGD",
    "DDDDDDDDDDDDDDDD","..OO..OOOO..OO..","................"
  ],
  lyra: [
    ".....YYYYYY.....","....YSSSSSSY....","...YSSKSSKSSY...","...YSSSSSSSSY...",
    "....PPPPPPPP....","...PPPCWWCPPP...","...PPPPPPPPPP...","....PPP..PPP....",
    "....DDD..DDD....","................"
  ],
  tresor: [
    "................","..YYYYYYYYYYYY..",".YMMMMMMMMMMMMY.",".YMYYYYYYYYYYMY.",
    ".YMMMMMMMMMMMMY.",".YYYYYYCCYYYYYY.",".YMMMMYCCYMMMMY.",".YMMMMYYYYMMMMY.",
    ".YMMMMMMMMMMMMY.","..YYYYYYYYYYYY.."
  ]
};

document.getElementById('auth-hero-svg').innerHTML = makeSVG(SPRITES.cosmo, 52);

let sceneAnimTick = 0, sceneAnimTimer = null, sceneFlash = { color: null, until: 0 };
let sceneConfetti = [];

function triggerSceneFlash(col) {
  sceneFlash = { color: col, until: Date.now() + 450 };
  renderSceneCanvas();
}
function triggerSceneConfetti(count = 28) {
  if (!animsEnabled) return;
  const cv = document.getElementById('scene-canvas');
  const W = cv ? cv.width : 240, H = cv ? cv.height : 60;
  const cols = ['#facc15', '#38bdf8', '#4ade80', '#c084fc', '#fb923c', '#f8fafc'];
  for (let i = 0; i < count; i++) {
    sceneConfetti.push({
      x: Math.random() * W,
      y: Math.random() * (H * 0.4),
      vx: (Math.random() - 0.5) * 4,
      vy: 1 + Math.random() * 2.5,
      col: cols[i % cols.length],
      life: 6 + Math.floor(Math.random() * 6)
    });
  }
  renderSceneCanvas();
}

function drawSpriteOnCtx(ctx, grid, ox, oy, scale=1, shadow=false) {
  if (!grid) return;
  if (shadow) {
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(Math.floor(ox + 2), Math.floor(oy + grid.length * scale - 2), grid[0].length * scale - 4, 3);
  }
  for (let y = 0; y < grid.length; y++) {
    for (let x = 0; x < grid[y].length; x++) {
      const col = PAL[grid[y][x]];
      if (col) { ctx.fillStyle = col; ctx.fillRect(Math.floor(ox + x * scale), Math.floor(oy + y * scale), scale, scale); }
    }
  }
}

function drawDitherSky(ctx, W, y0, y1, colors) {
  const bands = colors.length, bh = (y1 - y0) / bands;
  for (let i = 0; i < bands; i++) {
    const sy = Math.floor(y0 + i * bh), ey = Math.floor(y0 + (i + 1) * bh);
    ctx.fillStyle = colors[i]; ctx.fillRect(0, sy, W, Math.max(1, ey - sy));
    if (i < bands - 1) {
      ctx.fillStyle = colors[i + 1];
      for (let x = 0; x < W; x += 2) { ctx.fillRect(x, ey - 2, 1, 1); ctx.fillRect(x + 1, ey - 1, 1, 1); }
    }
  }
}

function hashStar_(n) {
  let x = (n | 0) ^ 0x9e3779b9;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return ((x ^ (x >>> 16)) >>> 0) / 4294967296;
}

function drawPixelStars(ctx, w, h, seed, tick, count=28) {
  const usableW = Math.max(20, w - 8);
  const usableH = Math.max(10, h - 8);
  const n = Math.max(12, Math.min(count, Math.floor(usableW / 12)));
  const slotW = usableW / n;
  for (let i = 0; i < n; i++) {
    const base = (seed * 1009) + (i * 97);
    const rx = hashStar_(base + 1);
    const ry = hashStar_(base + 2);
    const rKind = hashStar_(base + 3);
    const phase = Math.floor(hashStar_(base + 4) * 23);
    const period = 9 + Math.floor(hashStar_(base + 5) * 11);

    // Distribution stratifiée : 1 étoile par tranche horizontale -> aucun essaim ni diagonale
    const sx = Math.floor(4 + i * slotW + rx * Math.max(1, slotW - 2));
    const sy = Math.floor(2 + ry * usableH);
    const twinkle = ((tick + phase) % period === 0);

    if (twinkle) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(sx, sy, 1, 1);
      // Léger halo discret sur quelques étoiles majeures
      if (rKind > 0.82 && sx > 2 && sx < w - 3 && sy > 2 && sy < h - 3) {
        ctx.fillStyle = 'rgba(186,230,253,0.45)';
        ctx.fillRect(sx - 1, sy, 1, 1);
        ctx.fillRect(sx + 1, sy, 1, 1);
        ctx.fillRect(sx, sy - 1, 1, 1);
        ctx.fillRect(sx, sy + 1, 1, 1);
      }
    } else if (rKind > 0.65) {
      ctx.fillStyle = '#93c5fd';
      ctx.fillRect(sx, sy, 1, 1);
    } else if (rKind > 0.25) {
      ctx.fillStyle = '#64748b';
      ctx.fillRect(sx, sy, 1, 1);
    } else {
      ctx.fillStyle = '#334155';
      ctx.fillRect(sx, sy, 1, 1);
    }
  }
}

function drawShadedMountain(ctx, peakX, peakY, halfW, baseY, litCol, midCol, darkCol) {
  const h = baseY - peakY;
  for (let dy = 0; dy <= h; dy++) {
    const w = Math.floor((dy / Math.max(1, h)) * halfW), y = peakY + dy;
    ctx.fillStyle = litCol; ctx.fillRect(peakX - w, y, Math.max(1, w), 1);
    ctx.fillStyle = midCol; ctx.fillRect(peakX, y, Math.max(1, Math.floor(w * 0.45)), 1);
    ctx.fillStyle = darkCol; ctx.fillRect(peakX + Math.floor(w * 0.45), y, Math.max(1, w - Math.floor(w * 0.45)), 1);
  }
}

function drawPerspectiveFloor(ctx, W, y0, H, baseCol, lineCol) {
  ctx.fillStyle = baseCol; ctx.fillRect(0, y0, W, H - y0);
  ctx.fillStyle = lineCol; ctx.fillRect(0, y0, W, 1);
  for (let d = 4; y0 + d < H; d = Math.floor(d * 1.55) + 2) ctx.fillRect(0, y0 + d, W, 1);
}

function syncSceneCanvasSize() {
  const cv = document.getElementById('scene-canvas');
  const banner = document.getElementById('scene-banner');
  if (!cv || !banner) return false;
  const rect = banner.getBoundingClientRect();
  if (rect.width < 20 || rect.height < 20) return false;
  // Lock pixel ratio to strict 1:1 square pixels (2x retro pixel density -> crisp, never stretched!)
  const pixelScale = rect.height <= 80 ? 2 : 2;
  const targetH = Math.max(36, Math.round(rect.height / pixelScale));
  const targetW = Math.max(120, Math.round(rect.width / pixelScale));
  if (cv.width !== targetW || cv.height !== targetH) {
    cv.width = targetW;
    cv.height = targetH;
    return true;
  }
  return false;
}

let sceneResizeBound = false;
function bindSceneResize() {
  if (sceneResizeBound) return;
  sceneResizeBound = true;
  const banner = document.getElementById('scene-banner');
  if (typeof ResizeObserver !== 'undefined' && banner) {
    new ResizeObserver(() => {
      if (syncSceneCanvasSize() && state) renderSceneCanvas();
    }).observe(banner);
  }
  window.addEventListener('resize', () => {
    if (syncSceneCanvasSize() && state) renderSceneCanvas();
  });
}

function drawGlowDisk(ctx, cx, cy, r, cols) {
  for (let i = cols.length - 1; i >= 0; i--) {
    const cr = Math.max(1, Math.floor(r * ((i + 1) / cols.length)));
    ctx.fillStyle = cols[i];
    ctx.fillRect(Math.floor(cx - cr), Math.floor(cy - cr * 0.7), cr * 2, Math.max(1, Math.floor(cr * 1.4)));
    ctx.fillRect(Math.floor(cx - cr * 0.7), Math.floor(cy - cr), Math.max(1, Math.floor(cr * 1.4)), cr * 2);
  }
}

function renderSceneCanvas() {
  const cv = document.getElementById('scene-canvas');
  if (!cv || !state) return;
  bindSceneResize();
  syncSceneCanvasSize();
  const ctx = cv.getContext('2d');
  const W = cv.width, H = cv.height, tick = sceneAnimTick;
  const m = getCurrentMission();
  const biome = m ? m.biome : 'orbit';
  const isDone = m ? !!getCampState().done[m.id] : false;
  const spScale = H >= 48 ? 2 : 1; // Square 1:1 sprite scale adapted to banner height
  const groundY = Math.floor(H * 0.72);
  const starCount = Math.max(20, Math.floor(W / 18));

  ctx.imageSmoothingEnabled = false;
  ctx.clearRect(0, 0, W, H);
  const px = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h)); };

  if (biome === 'orbit') {
    drawDitherSky(ctx, W, 0, H, ['#020514', '#06112b', '#0c204a']);
    drawPixelStars(ctx, W, groundY, 11, tick, starCount);

    // Distant nebula & ringed planet on the upper left
    drawGlowDisk(ctx, Math.floor(W * 0.12), Math.floor(H * 0.24), Math.min(7, Math.floor(H * 0.14)), ['#7e22ce', '#3b0764', '#1e1b4b']);
    drawGlowDisk(ctx, Math.floor(W * 0.16), Math.floor(H * 0.28), Math.min(5, Math.floor(H * 0.10)), ['#38bdf8', '#0284c7']);
    px(Math.floor(W * 0.16) - 9, Math.floor(H * 0.28), 18, 1, 'rgba(186,230,253,0.55)');

    // Orbital space station with solar panel wings on the right
    const stX = Math.floor(W * 0.64);
    const stY = Math.max(4, Math.floor(H * 0.34) + ((tick % 3 === 0) ? -1 : ((tick % 3 === 1) ? 1 : 0)));
    const wingW = Math.max(18, Math.min(34, Math.floor(W * 0.11)));
    const wingH = Math.max(7, Math.min(12, Math.floor(H * 0.16)));
    const drawSolarWing = (wx, wy, dir) => {
      // Strut connecting station core to solar wing
      px(wx + (dir < 0 ? wingW : -4), wy + Math.floor(wingH / 2) - 1, 4, 2, '#94a3b8');
      // Outer metallic frame
      px(wx - 1, wy - 1, wingW + 2, wingH + 2, '#1e293b');
      px(wx, wy, wingW, wingH, '#0284c7');
      // Photovoltaic cells & bright cyan sheen
      for (let gx = wx + 1; gx < wx + wingW - 1; gx += 3) {
        for (let gy = wy + 1; gy < wy + wingH - 1; gy += 3) {
          px(gx, gy, 2, 2, ((gx + gy) % 6 === 0) ? '#7dd3fc' : '#0369a1');
        }
      }
      // Subtle animated solar reflection
      const sheenOffset = (tick * 2) % Math.max(1, wingW - 2);
      px(wx + 1 + sheenOffset, wy + 1, 2, Math.max(1, wingH - 2), 'rgba(224,242,254,0.45)');
    };
    drawSolarWing(stX - wingW - 9, stY + 2, -1);
    drawSolarWing(stX + 13, stY + 2, 1);
    // Central station module + glowing reactor core + antennas
    px(stX - 1, stY - 2, 13, 15, '#334155');
    px(stX, stY - 1, 11, 13, '#64748b');
    px(stX + 2, stY + 2, 7, 6, isDone ? '#4ade80' : '#f59e0b');
    px(stX + 3, stY + 3, 5, 4, isDone ? '#dcfce7' : '#fef08a');
    px(stX + 5, stY - 6, 1, 4, '#cbd5e1');
    px(stX + 4, stY - 6, 3, 1, '#38bdf8');
    // Blinking beacon light on station top
    px(stX + 5, stY - 7, 1, 1, (tick % 2 === 0) ? '#ef4444' : '#facc15');

    // Astronaut floating / walking on the left with subtle thruster glow
    const cosX = Math.floor(W * 0.25);
    const cosY = Math.max(4, groundY - 15 * spScale + (tick % 2));
    drawSpriteOnCtx(ctx, SPRITES.cosmo, cosX, cosY, spScale, true);
    if (tick % 2 === 0) {
      px(cosX + 1, cosY + 10 * spScale, 2, 2, '#fb923c');
      px(cosX + 1, cosY + 11 * spScale, 1, 2, '#facc15');
    }

    // Horizon line & subtle data pulse
    px(0, groundY + 4, W, 1, 'rgba(56,189,248,0.25)');
    const pulseX = (tick * 11) % W;
    px(pulseX, groundY + 3, 7, 1, '#4ade80');
  } else if (biome === 'canyon') {
    const horizon = Math.floor(H * 0.56);
    drawDitherSky(ctx, W, 0, horizon, ['#1c0605', '#4a120a', '#8c280e', '#d95216']);
    drawDitherSky(ctx, W, horizon, H, ['#240705', '#6b160a', '#b91c1c']);
    drawGlowDisk(ctx, Math.floor(W * 0.82), Math.floor(H * 0.24), Math.min(8, Math.floor(H * 0.15)), ['#fef9c3', '#fde047', '#fb923c']);
    for (let x = 40; x < W - 40; x += 90) {
      drawShadedMountain(ctx, x, Math.floor(H * 0.28), 32, horizon, '#c2410c', '#7c2d12', '#3b0d06');
    }
    const cliffW = Math.floor(W * 0.28);
    px(0, horizon - 4, cliffW, H - horizon + 4, '#7c2d12'); px(0, horizon - 4, cliffW, 3, '#fb923c');
    px(W - cliffW, horizon - 4, cliffW, H - horizon + 4, '#7c2d12'); px(W - cliffW, horizon - 4, cliffW, 3, '#fb923c');
    // Lava chasm in center
    px(cliffW, H - 10, W - cliffW * 2, 10, '#f97316'); px(cliffW + 8, H - 5, W - cliffW * 2 - 16, 5, '#facc15');
    if (isDone) {
      px(cliffW, horizon - 3, W - cliffW * 2, 4, '#0284c7');
      px(cliffW, horizon - 3, W - cliffW * 2, 1, '#e0f2fe');
    }
    drawSpriteOnCtx(ctx, SPRITES.cosmo, isDone ? Math.floor(W * 0.48) : Math.floor(cliffW * 0.45), Math.max(2, horizon - 16 * spScale - 2), spScale, true);
  } else if (biome === 'dunes') {
    const horizon = Math.floor(H * 0.62);
    drawDitherSky(ctx, W, 0, horizon, ['#3b1206', '#7c2d12', '#c2410c', '#f59e0b']);
    drawGlowDisk(ctx, Math.floor(W * 0.15), Math.floor(H * 0.26), 7, ['#fef9c3', '#facc15', '#fb923c']);
    drawGlowDisk(ctx, Math.floor(W * 0.22), Math.floor(H * 0.34), 4, ['#fde047', '#f97316']);
    px(0, horizon, W, H - horizon, '#d97706'); px(0, horizon + 8, W, H - horizon, '#92400e');
    const pyrX = Math.floor(W * 0.56);
    drawShadedMountain(ctx, pyrX, Math.floor(H * 0.16), Math.min(48, Math.floor(H * 0.85)), horizon + 4, '#fde047', '#ea580c', '#9a3412');
    px(pyrX - 6, horizon - 12, 12, 16, isDone ? '#4ade80' : '#38bdf8');
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.28), Math.max(2, horizon - 14 * spScale), spScale, true);
  } else if (biome === 'forest') {
    drawDitherSky(ctx, W, 0, groundY, ['#021a0f', '#052e16', '#064e3b']);
    drawPerspectiveFloor(ctx, W, groundY, H, '#052e16', '#15803d');
    const step = 62;
    for (let tx = 26; tx < W - 16; tx += step) {
      const th = Math.floor(H * 0.42) + ((tx * 7) % 8);
      px(tx - 3, groundY - th, 6, th, '#451a03');
      px(tx - 14, groundY - th - 10, 28, 14, '#15803d');
      px(tx - 9, groundY - th - 15, 18, 10, '#4ade80');
    }
    for (let i = 0; i < Math.floor(W / 26); i++) {
      px((i * 29 + tick * 2) % W, 8 + ((i * 19 + tick) % Math.max(12, groundY - 12)), 2, 2, i % 2 ? '#fde047' : '#4ade80');
    }
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.45), Math.max(2, groundY - 15 * spScale), spScale, true);
  } else if (biome === 'citadel') {
    drawDitherSky(ctx, W, 0, groundY, ['#0a0214', '#1b0633', '#360760']);
    drawPixelStars(ctx, W, groundY - 8, 5, tick, starCount);
    drawPerspectiveFloor(ctx, W, groundY, H, '#1b0633', '#6b21a8');
    const fortW = Math.min(200, Math.floor(W * 0.48)), fortX = Math.floor((W - fortW) / 2);
    px(fortX, 10, fortW, groundY - 10, '#3b0764');
    for (let bx = fortX; bx < fortX + fortW; bx += 14) px(bx, 6, 8, 5, '#6d28d9');
    px(Math.floor(W / 2) - 22, groundY - 26, 44, 26, isDone ? '#4ade80' : '#090212');
    drawSpriteOnCtx(ctx, isDone ? SPRITES.cosmo : SPRITES.kryx, Math.floor(W * 0.46), Math.max(2, groundY - 14 * spScale + (tick % 2)), spScale, true);
  } else if (biome === 'ocean') {
    drawDitherSky(ctx, W, 0, groundY, ['#0d0a26', '#21114d', '#3b0764']);
    drawPerspectiveFloor(ctx, W, groundY, H, '#2e1065', '#7e22ce');
    for (let i = 0; i < Math.floor(W / 28); i++) {
      px((i * 31 + 10) % W, groundY - ((tick * 3 + i * 11) % Math.max(12, groundY - 4)), 2, 2, i % 2 ? '#e879f9' : '#38bdf8');
    }
    drawSpriteOnCtx(ctx, isDone ? SPRITES.cosmo : SPRITES.calmar, Math.floor(W * 0.56), Math.max(4, groundY - 12 * spScale + (tick % 3)), spScale, true);
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.24), Math.max(2, groundY - 15 * spScale), spScale, true);
  } else if (biome === 'ghost') {
    drawDitherSky(ctx, W, 0, groundY, ['#020c14', '#061f2e', '#0c3547']);
    drawPixelStars(ctx, W, groundY - 6, 7, tick, starCount);
    drawPerspectiveFloor(ctx, W, groundY, H, '#071d2c', '#0e7490');
    for (let ax = 36; ax < W - 20; ax += 84) {
      px(ax, 8, 6, groundY - 8, '#0f293a'); px(ax, 8, 2, groundY - 8, '#38bdf8');
    }
    drawSpriteOnCtx(ctx, isDone ? SPRITES.cosmo : SPRITES.spectre, Math.floor(W * 0.48), Math.max(4, groundY - 12 * spScale + (tick % 3)), spScale);
  } else if (biome === 'glacier') {
    drawDitherSky(ctx, W, 0, groundY, ['#031120', '#07223b', '#0c4061']);
    for (let x = 0; x < W; x += 4) {
      const ay = 6 + Math.floor(Math.sin((x + tick * 6) * 0.045) * 3);
      px(x, ay, 4, 3, '#22d3ee'); px(x, ay + 3, 4, 3, '#34d399');
    }
    for (let mx = 48; mx < W - 24; mx += 96) {
      drawShadedMountain(ctx, mx, Math.floor(H * 0.24), 38, groundY, '#ffffff', '#7dd3fc', '#0369a1');
    }
    drawPerspectiveFloor(ctx, W, groundY, H, '#bae6fd', '#7dd3fc');
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.46), Math.max(2, groundY - 15 * spScale), spScale, true);
  } else if (biome === 'fleet') {
    drawDitherSky(ctx, W, 0, groundY, ['#0a0817', '#1a1733', '#2d2954']);
    drawPixelStars(ctx, W, groundY - 6, 19, tick, starCount);
    drawPerspectiveFloor(ctx, W, groundY, H, '#1e293b', '#475569');
    drawSpriteOnCtx(ctx, SPRITES.flotte, Math.floor(W * 0.62), Math.max(4, groundY - 10 * spScale - 4 + (tick % 2)), spScale);
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.28), Math.max(2, groundY - 15 * spScale), spScale, true);
  } else if (biome === 'boss') {
    drawDitherSky(ctx, W, 0, groundY, ['#140205', '#33060c', '#6b0c14']);
    px(0, groundY, W, H - groundY, '#7f1d1d'); px(0, groundY + 4, W, H - groundY, '#ea580c'); px(0, groundY + 9, W, H - groundY, '#facc15');
    for (let i = 0; i < Math.floor(W / 32); i++) px((i * 37 + 8) % W, groundY - ((tick * 3 + i * 9) % Math.max(10, groundY - 4)), 2, 2, '#fb923c');
    drawSpriteOnCtx(ctx, SPRITES.cosmo, Math.floor(W * 0.28), Math.max(2, groundY - 15 * spScale), spScale, true);
    drawSpriteOnCtx(ctx, isDone ? SPRITES.lyra : SPRITES.kryx, Math.floor(W * 0.60), Math.max(2, groundY - 13 * spScale + (tick % 2)), spScale, true);
  } else {
    drawDitherSky(ctx, W, 0, H, ['#09021c', '#1c0747', '#3b0764']);
    drawPixelStars(ctx, W, H, 99, tick, starCount + 20);
    px(0, groundY, W, 2, '#38bdf8'); px(0, groundY + 2, W, 2, '#c084fc'); px(0, groundY + 4, W, 2, '#facc15');
    drawSpriteOnCtx(ctx, SPRITES.lyra, Math.floor(W * 0.48), Math.max(2, groundY - 12 * spScale + (tick % 2)), spScale, true);
  }

  if (sceneConfetti.length > 0) {
    for (let i = sceneConfetti.length - 1; i >= 0; i--) {
      const p = sceneConfetti[i];
      ctx.fillStyle = p.col;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), 2, 2);
      p.x += p.vx; p.y += p.vy; p.life--;
      if (p.life <= 0 || p.y > H) sceneConfetti.splice(i, 1);
    }
  }
  if (sceneFlash.color && Date.now() < sceneFlash.until) {
    ctx.fillStyle = sceneFlash.color;
    ctx.fillRect(0, 0, W, H);
  }
}

function startSceneAnimator() {
  if (sceneAnimTimer) clearInterval(sceneAnimTimer);
  sceneAnimTimer = setInterval(() => {
    sceneAnimTick++;
    if (state && animsEnabled) { renderSceneCanvas(); drawGalaxyMapFrame(); }
  }, 420);
}

// ============================================================================
// 2. SYNTHÉTISEUR CHIPTUNE ORIGINAL SUPER C# (11 NOUVEAUX THÈMES 4 PISTES)
// ============================================================================
function safeGetStorage(key, fallback = null) {
  try { const v = localStorage.getItem(key); return v !== null ? v : fallback; } catch(e) { return fallback; }
}
let audioCtx = null, masterGain = null, musicFilter = null;
let musicMode = Number(safeGetStorage('super_csharp_music_mode', '0')) > 0 ? 1 : 0, musicTimer = null, currentTheme = 'orbit', stepIdx = 0, loopCount = 0, jukeboxForced = null;
let animsEnabled = safeGetStorage('super_csharp_anims', '1') !== '0' && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

const N = {
  _:0,
  C2:65.4, Cs2:69.3, D2:73.4, Eb2:77.8, E2:82.4, F2:87.3, Fs2:92.5, G2:98.0, Ab2:103.8, A2:110.0, Bb2:116.5, B2:123.5,
  C3:130.8, Cs3:138.6, D3:146.8, Eb3:155.6, E3:164.8, F3:174.6, Fs3:185.0, G3:196.0, Ab3:207.7, A3:220.0, Bb3:233.1, B3:246.9,
  C4:261.6, Cs4:277.2, D4:293.7, Eb4:311.1, E4:329.6, F4:349.2, Fs4:370.0, G4:392.0, Ab4:415.3, A4:440.0, Bb4:466.2, B4:493.9,
  C5:523.3, Cs5:554.4, D5:587.3, Eb5:622.3, E5:659.3, F5:698.5, Fs5:740.0, G5:784.0, Ab5:830.6, A5:880.0, Bb5:932.3, B5:987.8,
  C6:1046.5, Cs6:1108.7, D6:1174.7, E6:1318.5
};

// Drums: 0=silence, 1=kick, 2=hi-hat, 3=snare, 4=open-hat, 5=tom
const THEMES = {
  orbit: {
    label: "Boot.cs", tempo: 162, leadWave: 'square', arpWave: 'triangle',
    mel: [
      N.G5,N._,N.A5,N.B5, N.D6,N._,N.B5,N._, N.A5,N.G5,N.E5,N._, N.G5,N._,N._,N._,
      N.E5,N.G5,N.A5,N._, N.B5,N._,N.A5,N.G5, N.Fs5,N._,N.D5,N._, N.G5,N._,N._,N._
    ],
    arp: [
      N.G4,N.B4,N.D5,N.B4, N.G4,N.B4,N.D5,N.B4, N.E4,N.G4,N.B4,N.G4, N.E4,N.G4,N.B4,N.G4,
      N.C4,N.E4,N.G4,N.E4, N.C4,N.E4,N.G4,N.E4, N.D4,N.Fs4,N.A4,N.Fs4, N.G4,N.B4,N.D5,N._
    ],
    bas: [
      N.G2,N._,N.D3,N._, N.G2,N._,N.B2,N._, N.E2,N._,N.B2,N._, N.E2,N._,N.G2,N._,
      N.C2,N._,N.G2,N._, N.C2,N._,N.E2,N._, N.D2,N._,N.A2,N._, N.G2,N._,N.D2,N._
    ],
    drm: [1,0,2,0, 3,0,2,2, 1,2,2,0, 3,0,5,4]
  },
  canyon: {
    label: "Int & Double", tempo: 148, leadWave: 'square', arpWave: 'sine',
    mel: [
      N.A5,N._,N.G5,N.E5, N.G5,N._,N.A5,N._, N.C6,N._,N.A5,N.G5, N.E5,N._,N._,N._,
      N.D5,N.E5,N.G5,N.A5, N.G5,N._,N.E5,N.D5, N.E5,N._,N.G5,N._, N.A5,N._,N._,N._
    ],
    arp: [
      N.A3,N.C4,N.E4,N.G4, N.A3,N.C4,N.E4,N.G4, N.F3,N.A3,N.C4,N.E4, N.E3,N.G3,N.B3,N.E4,
      N.D3,N.F3,N.A3,N.D4, N.G3,N.B3,N.D4,N.G4, N.E3,N.G3,N.B3,N.D4, N.A3,N.C4,N.E4,N._
    ],
    bas: [
      N.A2,N._,N.A2,N.E2, N.A2,N._,N.G2,N._, N.F2,N._,N.F2,N.C3, N.E2,N._,N.B2,N._,
      N.D2,N._,N.D2,N.A2, N.G2,N._,N.D3,N._, N.E2,N._,N.G2,N._, N.A2,N._,N.E2,N._
    ],
    drm: [1,2,0,1, 3,0,2,1, 1,0,2,2, 3,5,2,4]
  },
  dunes: {
    label: "Switch Case", tempo: 168, leadWave: 'triangle', arpWave: 'square',
    mel: [
      N.F5,N._,N.Ab5,N.G5, N.F5,N._,N.C5,N._, N.Cs5,N._,N.Eb5,N.F5, N.G5,N._,N._,N._,
      N.Bb5,N._,N.Ab5,N.G5, N.F5,N.Eb5,N.Cs5,N._, N.C5,N.Eb5,N.G5,N.F5, N.F5,N._,N._,N._
    ],
    arp: [
      N.F3,N.Ab3,N.C4,N._, N.F3,N.Ab3,N.C4,N._, N.Cs4,N.F4,N.Ab4,N._, N.C4,N.E4,N.G4,N._,
      N.Bb3,N.Cs4,N.F4,N._, N.Ab3,N.C4,N.Eb4,N._, N.C4,N.E4,N.G4,N._, N.F3,N.Ab3,N.C4,N._
    ],
    bas: [
      N.F2,N._,N.C3,N._, N.F2,N._,N.C3,N._, N.Cs2,N._,N.Ab2,N._, N.C2,N._,N.G2,N._,
      N.Bb2,N._,N.F2,N._, N.Ab2,N._,N.Eb2,N._, N.C2,N._,N.G2,N._, N.F2,N._,N.C2,N._
    ],
    drm: [1,0,5,2, 3,2,5,0, 1,5,2,0, 3,0,5,4]
  },
  forest: {
    label: "Booléen 3/4", tempo: 178, leadWave: 'triangle', arpWave: 'sine',
    mel: [
      N.D5,N._,N.Fs5, N.A5,N._,N.G5, N.Fs5,N._,N.E5, N.D5,N._,N._,
      N.B4,N._,N.D5, N.G5,N._,N.Fs5, N.E5,N._,N.Cs5, N.D5,N._,N._
    ],
    arp: [
      N._,N.D4,N.Fs4, N._,N.D4,N.A4, N._,N.Cs4,N.A4, N._,N.D4,N.A4,
      N._,N.B3,N.D4, N._,N.G3,N.D4, N._,N.A3,N.E4, N._,N.D4,N.Fs4
    ],
    bas: [
      N.D2,N._,N._, N.D2,N._,N._, N.A2,N._,N._, N.D2,N._,N._,
      N.B2,N._,N._, N.G2,N._,N._, N.A2,N._,N._, N.D2,N._,N._
    ],
    drm: [1,0,2, 5,0,2, 1,0,2, 3,0,2]
  },
  citadel: {
    label: "For Loop Drive", tempo: 138, leadWave: 'square', arpWave: 'sawtooth',
    mel: [
      N.E5,N.E5,N.G5,N._, N.A5,N._,N.G5,N.Fs5, N.E5,N._,N.B4,N._, N.D5,N.E5,N._,N._,
      N.B5,N._,N.A5,N.G5, N.Fs5,N.G5,N.A5,N._, N.G5,N.Fs5,N.E5,N.D5, N.E5,N._,N._,N._
    ],
    arp: [
      N.E4,N.G4,N.B4,N.G4, N.A3,N.C4,N.E4,N.C4, N.E4,N.G4,N.B4,N.G4, N.D4,N.Fs4,N.A4,N.Fs4,
      N.G3,N.B3,N.D4,N.B3, N.D4,N.Fs4,N.A4,N.Fs4, N.C4,N.E4,N.G4,N.E4, N.B3,N.Eb4,N.Fs4,N._
    ],
    bas: [
      N.E2,N.E2,N.B2,N._, N.A2,N.A2,N.E2,N._, N.E2,N.E2,N.B2,N._, N.D2,N.D2,N.A2,N._,
      N.G2,N.G2,N.D3,N._, N.D2,N.D2,N.A2,N._, N.C2,N.C2,N.G2,N._, N.B2,N._,N.E2,N._
    ],
    drm: [1,1,3,2, 1,2,3,2, 1,1,3,2, 1,5,3,4]
  },
  ocean: {
    label: "Array Waves", tempo: 196, leadWave: 'sine', arpWave: 'triangle',
    mel: [
      N.A5,N._,N._,N.E5, N.F5,N._,N.G5,N._, N.E5,N._,N.C5,N._, N.D5,N._,N._,N._,
      N.G5,N._,N._,N.D5, N.E5,N._,N.F5,N._, N.D5,N._,N.B4,N._, N.C5,N._,N._,N._
    ],
    arp: [
      N.A3,N.C4,N.E4,N.A4, N.F3,N.A3,N.C4,N.F4, N.C4,N.E4,N.G4,N.C5, N.D3,N.F3,N.A3,N.D4,
      N.G3,N.B3,N.D4,N.G4, N.E3,N.G3,N.B3,N.E4, N.F3,N.A3,N.C4,N.F4, N.C4,N.E4,N.G4,N._
    ],
    bas: [
      N.A2,N._,N._,N._, N.F2,N._,N._,N._, N.C2,N._,N._,N._, N.D2,N._,N._,N._,
      N.G2,N._,N._,N._, N.E2,N._,N._,N._, N.F2,N._,N._,N._, N.C2,N._,N._,N._
    ],
    drm: [1,0,0,2, 0,0,3,0, 1,0,2,0, 3,0,0,4]
  },
  ghost: {
    label: "Matrice 2D", tempo: 176, leadWave: 'triangle', arpWave: 'square',
    mel: [
      N.B4,N._,N.D5,N._, N.F5,N._,N.E5,N._, N.D5,N._,N.B4,N.Bb4, N.A4,N._,N._,N._,
      N.E5,N._,N.G5,N._, N.Bb5,N._,N.A5,N._, N.G5,N.F5,N.E5,N.D5, N.B4,N._,N._,N._
    ],
    arp: [
      N.B3,N._,N.D4,N._, N.F4,N._,N.B3,N._, N.E4,N._,N.G4,N._, N.A3,N._,N.Cs4,N._,
      N.E4,N._,N.G4,N._, N.Bb4,N._,N.E4,N._, N.F4,N._,N.A4,N._, N.B3,N._,N._,N._
    ],
    bas: [
      N.B2,N._,N.F2,N._, N.B2,N._,N.F2,N._, N.E2,N._,N.B2,N._, N.A2,N._,N.E2,N._,
      N.E2,N._,N.Bb2,N._, N.A2,N._,N.E2,N._, N.D2,N._,N.F2,N._, N.B2,N._,N._,N._
    ],
    drm: [1,0,2,0, 0,2,3,0, 1,0,0,2, 5,0,2,0]
  },
  glacier: {
    label: "Struct Crystal", tempo: 158, leadWave: 'sine', arpWave: 'triangle',
    mel: [
      N.E5,N.Ab5,N.B5,N._, N.E6,N._,N.B5,N.Ab5, N.A5,N._,N.Fs5,N._, N.Ab5,N._,N._,N._,
      N.Cs6,N._,N.B5,N.A5, N.Ab5,N._,N.E5,N._, N.Fs5,N.Ab5,N.B5,N.Ab5, N.E5,N._,N._,N._
    ],
    arp: [
      N.E4,N.Ab4,N.B4,N.E5, N.E4,N.Ab4,N.B4,N.E5, N.A3,N.Cs4,N.E4,N.A4, N.B3,N.Eb4,N.Fs4,N.B4,
      N.Cs4,N.E4,N.Ab4,N.Cs5, N.A3,N.Cs4,N.E4,N.A4, N.B3,N.Eb4,N.Fs4,N.B4, N.E4,N.Ab4,N.B4,N._
    ],
    bas: [
      N.E2,N._,N.B2,N._, N.E2,N._,N.B2,N._, N.A2,N._,N.E2,N._, N.B2,N._,N.Fs2,N._,
      N.Cs2,N._,N.Ab2,N._, N.A2,N._,N.E2,N._, N.B2,N._,N.Fs2,N._, N.E2,N._,N.B2,N._
    ],
    drm: [1,2,2,3, 1,2,4,2, 1,2,2,3, 1,5,3,4]
  },
  fleet: {
    label: "Ref & Out", tempo: 136, leadWave: 'square', arpWave: 'square',
    mel: [
      N.C5,N.C5,N.Eb5,N._, N.G5,N._,N.F5,N.Eb5, N.D5,N.F5,N.Bb5,N._, N.A5,N._,N.G5,N._,
      N.C6,N._,N.Bb5,N.Ab5, N.G5,N.F5,N.Eb5,N.D5, N.Eb5,N._,N.D5,N.B4, N.C5,N._,N._,N._
    ],
    arp: [
      N.C4,N.Eb4,N.G4,N.C4, N.C4,N.Eb4,N.G4,N.C4, N.Bb3,N.D4,N.F4,N.Bb3, N.G3,N.B3,N.D4,N.G3,
      N.Ab3,N.C4,N.Eb4,N.Ab3, N.F3,N.Ab3,N.C4,N.F3, N.G3,N.B3,N.D4,N.G3, N.C4,N.Eb4,N.G4,N._
    ],
    bas: [
      N.C2,N.C2,N.G2,N._, N.C2,N.C2,N.G2,N._, N.Bb2,N.Bb2,N.F2,N._, N.G2,N.G2,N.D2,N._,
      N.Ab2,N.Ab2,N.Eb2,N._, N.F2,N.F2,N.C3,N._, N.G2,N.G2,N.B2,N._, N.C2,N._,N.G2,N._
    ],
    drm: [1,3,2,1, 3,2,1,3, 1,3,2,1, 3,3,5,4]
  },
  boss: {
    label: "Stack Overflow!", tempo: 126, leadWave: 'square', arpWave: 'sawtooth',
    mel: [
      N.Fs5,N._,N.A5,N.G5, N.Fs5,N.E5,N.D5,N._, N.E5,N._,N.G5,N.Fs5, N.E5,N.Cs5,N._,N._,
      N.B5,N.A5,N.G5,N.Fs5, N.E5,N.G5,N.B5,N._, N.A5,N.G5,N.Fs5,N.E5, N.Fs5,N._,N._,N._
    ],
    arp: [
      N.Fs4,N.A4,N.Cs5,N.A4, N.D4,N.Fs4,N.A4,N.Fs4, N.E4,N.G4,N.B4,N.G4, N.Cs4,N.E4,N.Ab4,N.E4,
      N.B3,N.D4,N.Fs4,N.D4, N.E4,N.G4,N.B4,N.G4, N.Cs4,N.E4,N.Ab4,N.Cs5, N.Fs4,N.A4,N.Cs5,N._
    ],
    bas: [
      N.Fs2,N.Fs2,N.Cs3,N.Fs2, N.D2,N.D2,N.A2,N.D2, N.E2,N.E2,N.B2,N.E2, N.Cs2,N.Cs2,N.Ab2,N._,
      N.B2,N.B2,N.Fs2,N.B2, N.E2,N.E2,N.B2,N.E2, N.Cs2,N.Cs2,N.Ab2,N.Cs3, N.Fs2,N._,N.Fs2,N._
    ],
    drm: [1,1,3,1, 1,2,3,1, 1,1,3,2, 3,5,3,4]
  },
  astral: {
    label: "Compile Success ★", tempo: 152, leadWave: 'square', arpWave: 'triangle',
    mel: [
      N.D5,N._,N.Fs5,N.A5, N.D6,N._,N.Cs6,N.D6, N.B5,N._,N.A5,N.Fs5, N.A5,N._,N._,N._,
      N.G5,N._,N.B5,N.D6, N.Cs6,N._,N.A5,N.E5, N.Fs5,N.A5,N.D6,N._, N.D6,N._,N._,N._
    ],
    arp: [
      N.D4,N.Fs4,N.A4,N.Fs4, N.D4,N.Fs4,N.A4,N.D5, N.G4,N.B4,N.D5,N.B4, N.D4,N.Fs4,N.A4,N.Fs4,
      N.G4,N.B4,N.D5,N.B4, N.A4,N.Cs5,N.E5,N.Cs5, N.D4,N.Fs4,N.A4,N.D5, N.D4,N._,N._,N._
    ],
    bas: [
      N.D2,N._,N.A2,N._, N.D2,N._,N.A2,N._, N.G2,N._,N.D3,N._, N.D2,N._,N.A2,N._,
      N.G2,N._,N.D3,N._, N.A2,N._,N.E2,N._, N.D2,N._,N.A2,N._, N.D2,N._,N._,N._
    ],
    drm: [1,0,3,2, 1,2,3,2, 1,0,3,2, 1,5,3,4]
  }
};

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    masterGain = audioCtx.createGain();
    musicFilter = audioCtx.createBiquadFilter();
    musicFilter.type = 'lowpass'; musicFilter.frequency.value = 1950;
    musicFilter.connect(masterGain); masterGain.connect(audioCtx.destination);
    updateMasterVolume();
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
}
let customVolumePct = Math.max(0, Math.min(100, Number(safeGetStorage('super_csharp_vol_pct', '35')) || 0));
function syncAudioControlsUI() {
  const sl = document.getElementById('vol-slider');
  const lbl = document.getElementById('vol-label');
  const animBtn = document.getElementById('btn-anim-toggle');
  if (sl) sl.value = String(customVolumePct);
  if (lbl) lbl.textContent = customVolumePct + '%';
  if (animBtn) animBtn.textContent = animsEnabled ? '✨ Anim ON' : '⏸ Anim OFF';
  updateMusicButtonLabel();
}
function updateMasterVolume() {
  if (!masterGain) return;
  if (musicMode === 0) { masterGain.gain.value = 0; return; }
  const v = Math.max(0, Math.min(100, customVolumePct)) / 100;
  masterGain.gain.value = v * 0.85;
}
function setMusicVolumePct(val) {
  customVolumePct = Math.max(0, Math.min(100, Number(val) || 0));
  try { localStorage.setItem('super_csharp_vol_pct', String(customVolumePct)); } catch(e){}
  const lbl = document.getElementById('vol-label');
  if (lbl) lbl.textContent = customVolumePct + '%';
  if (customVolumePct > 0 && musicMode === 0) {
    musicMode = 1;
    try { localStorage.setItem('super_csharp_music_mode', '1'); } catch(e){}
    initAudio(); startMusicLoop();
  }
  updateMasterVolume(); updateMusicButtonLabel();
}
function enableClassroomQuietMode() {
  musicMode = 0; animsEnabled = false;
  if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
  try { localStorage.setItem('super_csharp_music_mode', '0'); localStorage.setItem('super_csharp_anims', '0'); } catch(e){}
  updateMasterVolume(); syncAudioControlsUI();
  closeTopbarMenu();
  toast('🤫 Mode Classe silencieux activé (son + animations coupés).');
}
function playTone(freq, dur, type='square', vol=0.035, filtered=true) {
  if (musicMode === 0 || !audioCtx || !freq) return;
  const o = audioCtx.createOscillator(), g = audioCtx.createGain(), now = audioCtx.currentTime;
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(0.0001, now); g.gain.linearRampToValueAtTime(vol, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g); g.connect(filtered ? musicFilter : masterGain);
  o.start(now); o.stop(now + dur + 0.02);
}
function playNoise(dur, hpFreq, vol) {
  if (musicMode === 0 || !audioCtx) return;
  const buf = audioCtx.createBuffer(1, Math.max(1, Math.floor(audioCtx.sampleRate * dur)), audioCtx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  const src = audioCtx.createBufferSource(); src.buffer = buf;
  const flt = audioCtx.createBiquadFilter(); flt.type = 'highpass'; flt.frequency.value = hpFreq;
  const g = audioCtx.createGain(), now = audioCtx.currentTime;
  g.gain.setValueAtTime(vol, now); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  src.connect(flt); flt.connect(g); g.connect(masterGain); src.start(now);
}
function playDrum(kind) {
  if (musicMode === 0 || !audioCtx) return;
  const now = audioCtx.currentTime;
  if (kind === 1) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(130, now); o.frequency.exponentialRampToValueAtTime(36, now + 0.09);
    g.gain.setValueAtTime(0.068, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.1);
    o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 0.11);
  } else if (kind === 2) { playNoise(0.026, 6500, 0.015); }
  else if (kind === 3) {
    playNoise(0.08, 1800, 0.028);
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'triangle'; o.frequency.setValueAtTime(195, now); o.frequency.exponentialRampToValueAtTime(92, now + 0.06);
    g.gain.setValueAtTime(0.032, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);
    o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 0.08);
  } else if (kind === 4) { playNoise(0.13, 5200, 0.02); }
  else if (kind === 5) {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(180, now); o.frequency.exponentialRampToValueAtTime(72, now + 0.1);
    g.gain.setValueAtTime(0.048, now); g.gain.exponentialRampToValueAtTime(0.0001, now + 0.11);
    o.connect(g); g.connect(masterGain); o.start(now); o.stop(now + 0.12);
  }
}
function updateMusicButtonLabel() {
  const th = THEMES[currentTheme] || THEMES.orbit, el = document.getElementById('btn-music');
  if (!el) return;
  el.textContent = musicMode === 0 ? '♪ OFF' : `♪ ${th.label} (${customVolumePct}%)`;
}
function startMusicLoop() {
  if (musicTimer) clearInterval(musicTimer);
  const th = THEMES[currentTheme] || THEMES.orbit;
  updateMusicButtonLabel();
  musicTimer = setInterval(() => {
    if (musicMode === 0 || !audioCtx) return;
    const len = th.mel.length, idx = stepIdx % len;
    if (idx === 0 && stepIdx > 0) {
      loopCount++;
      // Auto-rotation vers une nouvelle piste toutes les 4 boucles si aucune piste n'est verrouillée
      if (!jukeboxForced && loopCount >= 4) {
        const keys = Object.keys(THEMES).filter(k => k !== currentTheme);
        const nextKey = keys[Math.floor(Math.random() * keys.length)] || 'orbit';
        setMusicTheme(nextKey);
        return;
      }
    }
    const stepSec = th.tempo / 1000;
    const section = loopCount % 4;
    const leadWave = (section % 2 === 0) ? th.leadWave : (th.leadWave === 'square' ? 'triangle' : 'square');
    const isBreak = (section === 2) && (idx < 8);
    // Variation d'octave / harmonie selon la boucle pour casser la répétition
    const melMult = (section === 3 && idx >= 16) ? 1.0 : (section === 1 && idx % 4 === 0 ? 0.5 : 1.0);
    const arpMult = (section === 2) ? 2.0 : 1.0;
    if (th.mel[idx] && !(section === 2 && idx < 4)) playTone(th.mel[idx] * melMult, stepSec * 0.85, leadWave, 0.024, true);
    if (th.arp[idx]) playTone(th.arp[idx] * arpMult, stepSec * 0.72, th.arpWave, 0.016, true);
    if (th.bas[idx]) playTone(th.bas[idx], stepSec * 0.90, 'triangle', 0.044, true);
    const dr = th.drm[idx % th.drm.length];
    if (dr && !isBreak) playDrum(dr);
    stepIdx++;
  }, th.tempo);
}
function setMusicTheme(theme) {
  if (!THEMES[theme] || currentTheme === theme) { updateMusicButtonLabel(); return; }
  currentTheme = theme; stepIdx = 0; loopCount = 0; startMusicLoop();
}
function toggleMusic() {
  musicMode = musicMode === 0 ? 1 : 0;
  try { localStorage.setItem('super_csharp_music_mode', String(musicMode)); } catch(e){}
  updateMusicButtonLabel();
  if (musicMode > 0) {
    if (customVolumePct === 0) { customVolumePct = 35; syncAudioControlsUI(); }
    initAudio(); updateMasterVolume(); startMusicLoop();
  } else {
    if (musicTimer) { clearInterval(musicTimer); musicTimer = null; }
    updateMasterVolume();
  }
}
function cycleJukebox() {
  const keys = Object.keys(THEMES);
  const nextKey = keys[(keys.indexOf(currentTheme) + 1) % keys.length];
  jukeboxForced = nextKey; setMusicTheme(nextKey); toast(`🎛️ Jukebox : ${THEMES[nextKey].label}`);
}
function sfx(kind) {
  if (musicMode === 0) return;
  initAudio();
  if (kind === 'ok') { playTone(587, 0.08, 'square', 0.05, false); setTimeout(() => playTone(880, 0.14, 'square', 0.05, false), 80); }
  if (kind === 'coin') { playTone(988, 0.07, 'square', 0.05, false); setTimeout(() => playTone(1318, 0.16, 'square', 0.05, false), 70); }
  if (kind === 'err') { playTone(180, 0.16, 'sawtooth', 0.06, false); }
  if (kind === 'win') { [523,659,784,1047].forEach((f,i)=>setTimeout(()=>playTone(f,0.16,'square',0.06,false), i*110)); }
  if (kind === 'pack_rip') {
    playNoise(0.22, 2200, 0.055);
    [280, 390, 520, 740].forEach((f,i)=>setTimeout(()=>playTone(f, 0.07, 'triangle', 0.045, false), i*45));
  }
  if (kind === 'card_reveal') {
    [440, 554, 659, 880].forEach((f,i)=>setTimeout(()=>playTone(f, 0.14, 'triangle', 0.055, false), i*75));
  }
  if (kind === 'card_shiny') {
    [523, 659, 784, 1047, 1318, 1568].forEach((f,i)=>setTimeout(()=>playTone(f, 0.18, 'square', 0.055, false), i*70));
  }
}
