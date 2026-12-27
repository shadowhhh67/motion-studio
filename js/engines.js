// =========================================================================
// MOTION STUDIO v8.0 — INTEGRATED PRO CINEMATIC MULTI-ENGINE CORE
// Custom AI Code Support for ALL 6 Modes:
// Canvas 2D, SVG Motion, CSS Motion, WebGL/Three.js 3D, Hybrid, Asset PNG
// =========================================================================

window.MS_ENGINES = (function () {
  const CFG = window.MS_CONFIG;

  // =======================================================================
  // 1. UTILITAS WARNA & BENTUK
  // =======================================================================
  function hexToRgb(hex) {
    const m = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex || "#38bdf8");
      return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : [56, 189, 248];
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  }

  function hexToRgba(hex, alpha) {
    const [r, g, b] = hexToRgb(hex);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function shadeHex(hex, percent) {
    const [r, g, b] = hexToRgb(hex);
    const f = (v) => Math.max(0, Math.min(255, Math.round(v + (percent / 100) * 255)));
    return rgbToHex(f(r), f(g), f(b));
  }

  function cleanCodeFromAI(raw) {
    return String(raw || "").trim().replace(/^```[a-zA-Z0-9_-]*\s*\n?/, "").replace(/\n?```\s*$/, "").trim();
  }

  function drawBackground(ctx, w, h, pal, bgOpt) {
    const mode = (bgOpt && bgOpt.mode) || "palette";
    if (mode === "transparent") return;
    if (mode === "greenscreen") {
      ctx.fillStyle = "#00ff00";
      ctx.fillRect(0, 0, w, h);
      return;
    }
    if (mode === "solid") {
      ctx.fillStyle = (bgOpt && bgOpt.color) || pal.bg;
      ctx.fillRect(0, 0, w, h);
      return;
    }
    const g = ctx.createLinearGradient(0, 0, w, h);
    g.addColorStop(0, shadeHex(pal.bg, 4));
    g.addColorStop(1, shadeHex(pal.bg, -12));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    const rg = ctx.createRadialGradient(w * 0.5, h * 0.42, Math.min(w, h) * 0.04, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    rg.addColorStop(0, hexToRgba(pal.primary, 0.14));
    rg.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, w, h);
  }

  // =======================================================================
  // 2. CUSTOM CODE STATE UNTUK SELURUH 6 MODE
  // =======================================================================
  const customState = {
    canvasFn: null,
    svgFn: null,
    svgRawMode: false,
    svgRawImg: null,
    lastSvgImg: null,
    svgBusy: false,
    svgToken: 0,

    cssFn: null,
    cssRawHtml: "",
    lastCssImg: null,
    cssBusy: false,
    cssToken: 0,

    webglFn: null,
    webglStore: {},
    hybridFn: null,
    assetFn: null,

    lastError: ""
  };

  function resetSvgState() {
    customState.svgBusy = false;
    customState.svgToken++;
    customState.cssBusy = false;
    customState.cssToken++;
  }

  function normalizeSvgString(rawSvg, w, h) {
    let s = String(rawSvg || "").trim();
    if (!/<svg\b/i.test(s)) throw new Error("Kode SVG harus mengembalikan tag <svg>...</svg>.");
    if (!/xmlns=/i.test(s)) s = s.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
    const openMatch = s.match(/<svg[^>]*>/i);
    if (openMatch) {
      let tag = openMatch[0];
      if (!/\bwidth=/i.test(tag)) tag = tag.replace(/<svg\b/i, `<svg width="${w}"`);
      if (!/\bheight=/i.test(tag)) tag = tag.replace(/<svg\b/i, `<svg height="${h}"`);
      if (!/\bviewBox=/i.test(tag)) tag = tag.replace(/<svg\b/i, `<svg viewBox="0 0 ${w} ${h}"`);
      s = s.replace(openMatch[0], tag);
    }
    // Auto-inject filter Pro v8.0 (#msProGlow & #msProSoftShadow) agar langsung bisa dipakai kode AI
    if (!s.includes('id="msProGlow"') && !s.includes("id='msProGlow'")) {
      const proDefs = `<defs><filter id="msProGlow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter><filter id="msProSoftShadow" x="-30%" y="-30%" width="160%" height="160%"><feDropShadow dx="0" dy="10" stdDeviation="10" flood-color="#000000" flood-opacity="0.38"/></filter></defs>`;
      s = s.replace(/(<svg[^>]*>)/i, `$1${proDefs}`);
    }
    return s;
  }

  function renderHtmlViaForeignObject(ctx, w, h, htmlStr, pal, bgOpt, transparentBg) {
    if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);
    if (customState.cssBusy) {
      if (customState.lastCssImg) ctx.drawImage(customState.lastCssImg, 0, 0, w, h);
      return;
    }
    const safeHtml = String(htmlStr || "");
    const svgWrap = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
      <foreignObject width="100%" height="100%">
        <div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;margin:0;padding:0;overflow:hidden;box-sizing:border-box;font-family:-apple-system,BlinkMacSystemFont,sans-serif;">
          ${safeHtml}
        </div>
      </foreignObject>
    </svg>`;
    customState.cssBusy = true;
    const tok = ++customState.cssToken;
    const img = new Image();
    img.onload = () => {
      if (tok !== customState.cssToken) return;
      customState.lastCssImg = img;
      customState.cssBusy = false;
      ctx.drawImage(img, 0, 0, w, h);
    };
    img.onerror = () => {
      customState.cssBusy = false;
      customState.lastError = "Gagal merender HTML/CSS kustom. Pastikan tag tertutup rapi.";
    };
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgWrap);
    if (customState.lastCssImg) ctx.drawImage(customState.lastCssImg, 0, 0, w, h);
  }

  function compileCustomCode(mode, rawCode, w, h, pal, style, seed) {
    customState.lastError = "";
    const code = cleanCodeFromAI(rawCode);

    if (mode === "canvas") {
      customState.canvasFn = null;
      if (!code) return { ok: true, empty: true };
      try {
        customState.canvasFn = new Function("ctx", "w", "h", "t", "progress", "palette", "style", "rng", "EASE", "FX", code);
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    if (mode === "svg") {
      customState.svgFn = null;
      customState.svgRawMode = false;
      customState.svgRawImg = null;
      customState.lastSvgImg = null;
      resetSvgState();
      if (!code) return { ok: true, empty: true };
      try {
        if (/^(<\?xml[\s\S]*?)?<svg\b/i.test(code)) {
          customState.svgRawMode = true;
          const img = new Image();
          const tok = ++customState.svgToken;
          img.onload = () => { if (tok === customState.svgToken) customState.svgRawImg = img; };
          img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(normalizeSvgString(code, 1024, 1024));
        } else {
          const fn = new Function("w", "h", "t", "progress", "palette", "style", "rng", "EASE", "FX", code);
          const test = fn(w || 640, h || 360, 0, 0, pal || CFG.getPalette("cyber_blue"), style || CFG.getStyle("flat_vector"), CFG.createSeededRng(seed), window.MS_EASE, window.MS_PRO_FX);
          normalizeSvgString(test, w || 640, h || 360);
          customState.svgFn = fn;
        }
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    if (mode === "css") {
      customState.cssFn = null;
      customState.cssRawHtml = "";
      customState.lastCssImg = null;
      customState.cssBusy = false;
      customState.cssToken++;
      if (!code) return { ok: true, empty: true };
      try {
        if (/^\s*<(style|div|section|article|main|span|h1|h2|p)\b/i.test(code)) {
          customState.cssRawHtml = code;
        } else {
          customState.cssFn = new Function("ctx", "w", "h", "t", "progress", "palette", "style", "rng", "cssConfig", "EASE", "FX", code);
        }
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    if (mode === "webgl") {
      customState.webglFn = null;
      customState.webglStore = {};
      clearThreeGroup();
      glState.currentPreset = "";
      if (!code) return { ok: true, empty: true };
      try {
        customState.webglFn = new Function("THREE", "scene", "camera", "group", "t", "progress", "palette", "style", "rng", "store", "EASE", "FX", code);
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    if (mode === "hybrid") {
      customState.hybridFn = null;
      if (!code) return { ok: true, empty: true };
      try {
        customState.hybridFn = new Function("ctx", "w", "h", "t", "progress", "palette", "style", "rng", "helpers", "EASE", "FX", code);
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    if (mode === "asset") {
      customState.assetFn = null;
      if (!code) return { ok: true, empty: true };
      try {
        customState.assetFn = new Function("ctx", "w", "h", "t", "progress", "palette", "style", "rng", "layers", "helpers", "EASE", "FX", code);
        return { ok: true };
      } catch (err) {
        customState.lastError = err.message;
        return { ok: false, error: err.message };
      }
    }

    return { ok: true };
  }

  function clearCustomCode(mode) {
    if (mode === "canvas") customState.canvasFn = null;
    if (mode === "svg") {
      customState.svgFn = null;
      customState.svgRawMode = false;
      customState.svgRawImg = null;
      customState.lastSvgImg = null;
    }
    if (mode === "css") {
      customState.cssFn = null;
      customState.cssRawHtml = "";
      customState.lastCssImg = null;
    }
    if (mode === "webgl") {
      customState.webglFn = null;
      customState.webglStore = {};
      clearThreeGroup();
      glState.currentPreset = "";
    }
    if (mode === "hybrid") customState.hybridFn = null;
    if (mode === "asset") customState.assetFn = null;
  }

  function getSampleCode(mode) {
    if (mode === "svg") {
      return `// Contoh SVG Motion Adaptif Palet (Seamless Loop)
const angle = progress * Math.PI * 2;
const s = Math.min(w, h);
const cx = w / 2, cy = h / 2;
const rot = (progress * 360).toFixed(1);
const pulse = (1 + 0.06 * Math.sin(angle * 2)).toFixed(3);
const dash = Math.round(progress * 420);
let orbs = "";
for (let i = 0; i < 6; i++) {
  const a = angle + (i * Math.PI) / 3;
  const x = (cx + Math.cos(a) * s * 0.28).toFixed(1);
  const y = (cy + Math.sin(a) * s * 0.28).toFixed(1);
  orbs += \`<circle cx="\${x}" cy="\${y}" r="\${(s*0.025).toFixed(1)}" fill="\${i % 2 === 0 ? palette.accent : palette.primary}"/>\`;
}
return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${w}" height="\${h}" viewBox="0 0 \${w} \${h}">
  <rect width="\${w}" height="\${h}" fill="\${palette.bg}"/>
  <g transform="translate(\${cx},\${cy}) rotate(\${rot})">
    <circle r="\${(s*0.35).toFixed(1)}" fill="none" stroke="\${palette.primary}" stroke-width="\${(s*0.015).toFixed(1)}" stroke-dasharray="58 24" stroke-dashoffset="\${dash}" stroke-linecap="round"/>
  </g>
  <g transform="translate(\${cx},\${cy}) scale(\${pulse})">
    <polygon points="0,\${(-s*0.16).toFixed(1)} \${(s*0.15).toFixed(1)},\${(s*0.11).toFixed(1)} \${(-s*0.15).toFixed(1)},\${(s*0.11).toFixed(1)}" fill="\${palette.secondary}" stroke="\${palette.support}" stroke-width="\${(s*0.01).toFixed(1)}" stroke-linejoin="round"/>
  </g>
  \${orbs}
</svg>\`;`;
    }

    if (mode === "css") {
      return `// Contoh CSS Motion Kustom (Glassmorphism Kinetic Card — Seamless Loop)
ctx.fillStyle = palette.bg;
ctx.fillRect(0, 0, w, h);
const s = Math.min(w, h);
const angle = progress * Math.PI * 2;
const inE = Math.min(1, progress / 0.2);
const outE = progress > 0.82 ? (progress - 0.82) / 0.18 : 0;
const alpha = Math.max(0, Math.min(1, inE * (1 - outE)));
const ease = 1 - Math.pow(1 - inE, 3);

ctx.save();
ctx.globalAlpha = alpha;
ctx.translate(w / 2, h / 2 + Math.sin(angle) * s * 0.025);

const bw = w * 0.76 * ease, bh = s * 0.34;
ctx.fillStyle = "rgba(255,255,255,0.08)";
ctx.fillRect(-bw / 2, -bh / 2, bw, bh);
ctx.strokeStyle = palette.primary;
ctx.lineWidth = Math.max(2, s * 0.008);
ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);

ctx.fillStyle = palette.accent;
ctx.fillRect(-bw / 2, -bh / 2, s * 0.022, bh);

ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillStyle = palette.accent;
ctx.font = \`800 \${Math.round(s * 0.038)}px monospace\`;
ctx.fillText((cssConfig.badge || "CSS MOTION").toUpperCase(), 0, -bh * 0.25);

ctx.fillStyle = palette.support;
ctx.font = \`900 \${Math.round(s * 0.088)}px -apple-system, sans-serif\`;
ctx.fillText((cssConfig.title || "KINETIC TITLE").toUpperCase(), 0, bh * 0.04);

ctx.fillStyle = palette.primary;
ctx.font = \`600 \${Math.round(s * 0.036)}px -apple-system, sans-serif\`;
ctx.fillText(cssConfig.subtitle || "Custom Motion Graphics Loop", 0, bh * 0.31);
ctx.restore();`;
    }

    if (mode === "webgl") {
      return `// Contoh WebGL 3D Kustom (Three.js — Seamless Loop)
// Variabel: THREE, scene, camera, group, t, progress, palette, style, rng, store
if (!store.ready) {
  store.ready = true;
  const matCore = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.primary),
    emissive: new THREE.Color(palette.secondary),
    emissiveIntensity: 0.3,
    metalness: 0.78,
    roughness: 0.2
  });
  const matCage = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.accent),
    wireframe: true
  });
  store.core = new THREE.Mesh(new THREE.OctahedronGeometry(1.15, 1), matCore);
  store.cage = new THREE.Mesh(new THREE.IcosahedronGeometry(1.78, 1), matCage);
  store.ring = new THREE.Mesh(new THREE.TorusGeometry(2.25, 0.05, 12, 64), matCore);
  group.add(store.core, store.cage, store.ring);
}
const angle = progress * Math.PI * 2;
store.core.rotation.x = angle;
store.core.rotation.y = angle * 2;
store.cage.rotation.y = -angle;
store.cage.rotation.z = Math.sin(angle) * 0.45;
store.ring.rotation.x = 1.15 + Math.sin(angle) * 0.25;
store.ring.rotation.z = angle;
const pulse = 1 + 0.1 * Math.sin(angle * 2);
store.core.scale.set(pulse, pulse, pulse);`;
    }

    if (mode === "hybrid") {
      return `// Contoh Hybrid Kustom (WebGL 3D + Partikel Canvas + Lower Third CSS)
// Variabel: ctx, w, h, t, progress, palette, style, rng, helpers
helpers.drawBg();
helpers.drawWebgl();

const angle = progress * Math.PI * 2;
const s = Math.min(w, h);
for (let i = 0; i < 16; i++) {
  const a = angle + (i / 16) * Math.PI * 2;
  const px = w / 2 + Math.cos(a) * s * 0.4;
  const py = h / 2 + Math.sin(a) * s * 0.24;
  ctx.fillStyle = i % 2 === 0 ? palette.accent : palette.support;
  ctx.beginPath();
  ctx.arc(px, py, Math.max(2.5, s * 0.011), 0, Math.PI * 2);
  ctx.fill();
}

helpers.drawCss({ preset: "lower_third" });`;
    }

    if (mode === "asset") {
      return `// Contoh Aset PNG Kustom (Cincin Neon + Gerakan Kustom Layer PNG)
// Variabel: ctx, w, h, t, progress, palette, style, rng, layers, helpers
helpers.drawBg();
const angle = progress * Math.PI * 2;
const s = Math.min(w, h);

// Cincin bercahaya di belakang gambar PNG
ctx.save();
ctx.strokeStyle = palette.accent;
ctx.lineWidth = Math.max(2, s * 0.012);
ctx.shadowColor = palette.primary;
ctx.shadowBlur = 18;
ctx.beginPath();
ctx.arc(w / 2, h / 2, s * (0.33 + 0.03 * Math.sin(angle * 2)), 0, Math.PI * 2);
ctx.stroke();
ctx.restore();

// Gerakkan setiap gambar PNG yang diunggah dengan pola kustom
layers.forEach((layer, idx) => {
  if (!layer.visible) return;
  helpers.drawLayer(layer, {
    x: layer.x + Math.cos(angle + idx) * 6,
    y: layer.y + Math.sin(angle * 2 + idx) * 5,
    rotation: layer.rotation + Math.sin(angle + idx) * 10
  });
});`;
    }

    return `// Contoh Canvas 2D Adaptif Palet & Seed (Seamless Loop)
ctx.fillStyle = palette.bg;
ctx.fillRect(0, 0, w, h);
const angle = progress * Math.PI * 2;
const s = Math.min(w, h);
const cols = [palette.primary, palette.secondary, palette.accent];
for (let j = 0; j < 3; j++) {
  ctx.beginPath();
  for (let x = 0; x <= w; x += Math.max(8, w / 75)) {
    const nx = x / w;
    const y = h * 0.5 + Math.sin(nx * Math.PI * 4 + angle + j * 1.4) * (s * 0.1) + (j - 1) * (s * 0.06);
    if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.strokeStyle = cols[j];
  ctx.lineWidth = Math.max(2, s * 0.008);
  ctx.shadowColor = cols[j];
  ctx.shadowBlur = 14;
  ctx.stroke();
}
ctx.shadowBlur = 0;`;
  }

  // =======================================================================
  // 3. ENGINE A — CANVAS 2D PROCEDURAL (14 VISUAL STYLES BERBEDA NYATA)
  // =======================================================================
  function drawStyleTextureOverlay(ctx, w, h, styleId, pal) {
    if (styleId === "neon_cyberpunk") {
      ctx.fillStyle = "rgba(0,0,0,0.16)";
      for (let y = 0; y < h; y += 6) ctx.fillRect(0, y, w, 2);
    } else if (styleId === "retro_vintage") {
      ctx.fillStyle = hexToRgba(pal.support, 0.06);
      const step = Math.max(10, Math.round(Math.min(w, h) / 36));
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) ctx.fillRect(x, y, 2, 2);
      }
    } else if (styleId === "cinematic_atmosphere") {
      const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.25, w / 2, h / 2, Math.max(w, h) * 0.72);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, "rgba(0,0,0,0.58)");
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
    }
  }

  function drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, transparentBg, bgOpt) {
    const s = Math.min(w, h);
    const cx = w / 2, cy = h / 2;
    const angle = progress * Math.PI * 2;
    const rng = CFG.createSeededRng(seed);
    const sid = style.id;

    if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);

    if (sid === "abstract_waves") {
      const cols = [pal.primary, pal.secondary, pal.accent, pal.support];
      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath();
        const phase = rng() * Math.PI * 2;
        const amp = s * (0.06 + layer * 0.022);
        const yOff = cy + (layer - 1.5) * (s * 0.09);
        for (let x = 0; x <= w; x += Math.max(8, w / 70)) {
          const nx = x / w;
          const y = yOff + Math.sin(nx * Math.PI * (3 + layer) + angle + phase) * amp
                         + Math.cos(nx * Math.PI * 2 - angle) * (amp * 0.4);
          if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = cols[layer];
        ctx.lineWidth = Math.max(2, s * (0.012 - layer * 0.0018));
        ctx.shadowColor = cols[layer];
        ctx.shadowBlur = 14;
        ctx.stroke();
      }
      ctx.shadowBlur = 0;
    } else if (sid === "particle_bokeh") {
      const cols = [pal.primary, pal.secondary, pal.accent, pal.support];
      for (let i = 0; i < 36; i++) {
        const bx = rng() * w;
        const byBase = rng();
        const speed = 1 + Math.floor(rng() * 2);
        const r = s * (0.02 + rng() * 0.075);
        const yNorm = (byBase + progress * speed) % 1;
        const x = bx + Math.sin(angle + i) * s * 0.04;
        const y = h + r - yNorm * (h + r * 2);
        const col = cols[i % cols.length];
        const alpha = Math.sin(yNorm * Math.PI) * (0.22 + (i % 3) * 0.14);
        const grd = ctx.createRadialGradient(x, y, 0, x, y, r);
        grd.addColorStop(0, hexToRgba(col, alpha));
        grd.addColorStop(0.65, hexToRgba(col, alpha * 0.45));
        grd.addColorStop(1, hexToRgba(col, 0));
        ctx.fillStyle = grd;
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    } else if (sid === "neon_cyberpunk") {
      const horizon = h * 0.54;
      ctx.strokeStyle = hexToRgba(pal.primary, 0.35);
      ctx.lineWidth = Math.max(1, s * 0.003);
      for (let i = -8; i <= 8; i++) {
        ctx.beginPath(); ctx.moveTo(cx + i * (w * 0.04), horizon); ctx.lineTo(cx + i * (w * 0.19), h); ctx.stroke();
      }
      for (let j = 0; j < 8; j++) {
        const u = ((j / 8) + progress) % 1;
        const y = horizon + Math.pow(u, 2.1) * (h - horizon);
        ctx.strokeStyle = hexToRgba(pal.secondary, 0.2 + u * 0.55);
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke();
      }
      ctx.save(); ctx.translate(cx, h * 0.38); ctx.shadowColor = pal.accent; ctx.shadowBlur = 18;
      for (let k = 0; k < 3; k++) {
        ctx.save(); ctx.rotate(angle * (k % 2 === 0 ? 1 : -1) + k);
        ctx.strokeStyle = k === 0 ? pal.primary : (k === 1 ? pal.accent : pal.secondary);
        ctx.lineWidth = Math.max(2, s * 0.007);
        ctx.setLineDash([s * 0.1, s * 0.05]);
        ctx.beginPath(); ctx.arc(0, 0, s * (0.12 + k * 0.065), 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      }
      ctx.restore(); ctx.shadowBlur = 0;
    } else if (sid === "isometric_vector") {
      const tile = s * 0.11, dx = tile * 0.866, dy = tile * 0.5;
      for (let gx = -2; gx <= 2; gx++) {
        for (let gy = -2; gy <= 2; gy++) {
          const sx = cx + (gx - gy) * dx, sy = cy + (gx + gy) * dy + s * 0.06;
          const hCol = tile * (0.65 + 0.5 * Math.sin(angle + gx * 0.8 + gy * 0.9 + rng() * 0.4));
          ctx.fillStyle = pal.accent;
          ctx.beginPath(); ctx.moveTo(sx, sy - hCol - dy); ctx.lineTo(sx + dx, sy - hCol); ctx.lineTo(sx, sy - hCol + dy); ctx.lineTo(sx - dx, sy - hCol); ctx.closePath(); ctx.fill();
          ctx.fillStyle = pal.primary;
          ctx.beginPath(); ctx.moveTo(sx - dx, sy - hCol); ctx.lineTo(sx, sy - hCol + dy); ctx.lineTo(sx, sy + dy); ctx.lineTo(sx - dx, sy); ctx.closePath(); ctx.fill();
          ctx.fillStyle = pal.secondary;
          ctx.beginPath(); ctx.moveTo(sx + dx, sy - hCol); ctx.lineTo(sx, sy - hCol + dy); ctx.lineTo(sx, sy + dy); ctx.lineTo(sx + dx, sy); ctx.closePath(); ctx.fill();
        }
      }
    } else if (sid === "corporate_data") {
      ctx.strokeStyle = hexToRgba(pal.support, 0.15); ctx.lineWidth = 1;
      const gStep = s * 0.1;
      for (let x = gStep; x < w; x += gStep) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = gStep; y < h; y += gStep) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      const bars = 8, chartW = w * 0.72, startX = w * 0.14, baseY = h * 0.78, barW = (chartW / bars) * 0.56, pts = [];
      for (let i = 0; i < bars; i++) {
        const val = 0.25 + (i / bars) * 0.45 + 0.14 * Math.sin(angle + i * 0.8 + rng());
        const bh = h * 0.54 * Math.max(0.12, val), bx = startX + i * (chartW / bars);
        ctx.fillStyle = i % 2 === 0 ? pal.primary : pal.secondary;
        ctx.fillRect(bx, baseY - bh, barW, bh);
        pts.push([bx + barW / 2, baseY - bh - s * 0.04]);
      }
      ctx.beginPath(); pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
      ctx.strokeStyle = pal.accent; ctx.lineWidth = Math.max(2, s * 0.008); ctx.stroke();
      pts.forEach((p) => { ctx.fillStyle = pal.support; ctx.beginPath(); ctx.arc(p[0], p[1], s * 0.014, 0, Math.PI * 2); ctx.fill(); });
    } else if (sid === "paper_cutout") {
      const layers = [pal.secondary, pal.primary, pal.accent, pal.support];
      for (let l = 0; l < 4; l++) {
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.42)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = -4;
        ctx.fillStyle = layers[l];
        const yBase = h * (0.34 + l * 0.15), shift = Math.sin(angle + l * 1.2) * (w * 0.05);
        ctx.beginPath(); ctx.moveTo(0, h); ctx.lineTo(0, yBase);
        ctx.bezierCurveTo(w * 0.3 + shift, yBase - s * 0.16, w * 0.7 - shift, yBase + s * 0.14, w, yBase - s * 0.04);
        ctx.lineTo(w, h); ctx.closePath(); ctx.fill(); ctx.restore();
      }
    } else if (sid === "hand_drawn") {
      const stepFrame = Math.floor(progress * 24), jRng = CFG.createSeededRng(seed + stepFrame * 31);
      const cols = [pal.primary, pal.accent, pal.secondary, pal.support];
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 0; i < 14; i++) {
        const bx = (0.12 + rng() * 0.76) * w, by = (0.15 + rng() * 0.7) * h + Math.sin(angle + i) * s * 0.03;
        const rad = s * (0.04 + rng() * 0.06);
        ctx.strokeStyle = cols[i % cols.length]; ctx.lineWidth = Math.max(2, s * 0.007);
        for (let pass = 0; pass < 2; pass++) {
          ctx.beginPath(); const sides = 5 + (i % 4);
          for (let k = 0; k <= sides; k++) {
            const a = (k / sides) * Math.PI * 2 + angle * 0.5, jr = rad * (0.88 + jRng() * 0.24);
            const px = bx + Math.cos(a) * jr, py = by + Math.sin(a) * jr;
            if (k === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      }
    } else if (sid === "retro_vintage") {
      const sunR = s * 0.28, g = ctx.createLinearGradient(cx, cy - sunR, cx, cy + sunR);
      g.addColorStop(0, pal.accent); g.addColorStop(0.55, pal.primary); g.addColorStop(1, pal.secondary);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy - s * 0.04, sunR, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = g; ctx.fillRect(cx - sunR, cy - sunR - s * 0.04, sunR * 2, sunR * 2);
      ctx.fillStyle = pal.bg;
      for (let i = 0; i < 6; i++) {
        const u = ((i / 6) + progress) % 1;
        ctx.fillRect(cx - sunR, cy - s * 0.02 + u * sunR, sunR * 2, s * (0.006 + u * 0.022));
      }
      ctx.restore();
      ctx.strokeStyle = pal.support; ctx.lineWidth = Math.max(2, s * 0.006);
      ctx.beginPath(); ctx.ellipse(cx, cy - s * 0.04, sunR * 1.45, sunR * 0.34, Math.sin(angle) * 0.12, 0, Math.PI * 2); ctx.stroke();
    } else if (sid === "minimal_line") {
      ctx.lineWidth = Math.max(1.5, s * 0.0045);
      for (let i = 0; i < 7; i++) {
        const r = s * (0.08 + i * 0.045);
        ctx.save(); ctx.translate(cx, cy); ctx.rotate(angle * (i % 2 === 0 ? 1 : -1) + i * 0.4);
        ctx.strokeStyle = i % 2 === 0 ? pal.primary : pal.accent;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * (1.2 + 0.4 * Math.sin(angle + i))); ctx.stroke(); ctx.restore();
      }
      ctx.strokeStyle = hexToRgba(pal.support, 0.5);
      ctx.beginPath(); ctx.moveTo(w * 0.15, cy); ctx.lineTo(w * 0.85, cy); ctx.stroke();
    } else if (sid === "soft_3d_clay") {
      const cols = [pal.primary, pal.secondary, pal.accent];
      for (let i = 0; i < 8; i++) {
        const a = angle + (i / 8) * Math.PI * 2, dist = s * (0.18 + 0.08 * Math.sin(angle * 2 + i));
        const x = cx + Math.cos(a) * dist * 1.3, y = cy + Math.sin(a) * dist * 0.8;
        const r = s * (0.065 + (i % 3) * 0.025) * (1 + 0.08 * Math.sin(angle * 2 + i)), baseCol = cols[i % cols.length];
        ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8;
        const grd = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.08, x, y, r);
        grd.addColorStop(0, pal.support); grd.addColorStop(0.38, baseCol); grd.addColorStop(1, shadeHex(baseCol, -25));
        ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
    } else if (sid === "editorial_collage") {
      const snap = Math.floor(progress * 8) / 8;
      const cards = [
        { x: 0.25, y: 0.42, cw: 0.26, ch: 0.36, col: pal.primary, rot: -0.12 },
        { x: 0.56, y: 0.54, cw: 0.32, ch: 0.28, col: pal.secondary, rot: 0.08 },
        { x: 0.74, y: 0.32, cw: 0.22, ch: 0.34, col: pal.accent, rot: -0.06 }
      ];
      cards.forEach((c, idx) => {
        ctx.save(); const wobble = Math.sin((snap * Math.PI * 2) + idx * 2) * 0.07;
        ctx.translate(w * c.x, h * c.y + Math.cos(angle + idx) * s * 0.02); ctx.rotate(c.rot + wobble);
        ctx.shadowColor = "rgba(0,0,0,0.4)"; ctx.shadowBlur = 12; ctx.fillStyle = c.col;
        ctx.fillRect(-w * c.cw / 2, -h * c.ch / 2, w * c.cw, h * c.ch);
        ctx.strokeStyle = pal.support; ctx.lineWidth = Math.max(2, s * 0.008);
        ctx.strokeRect(-w * c.cw / 2, -h * c.ch / 2, w * c.cw, h * c.ch); ctx.restore();
      });
    } else if (sid === "cinematic_atmosphere") {
      for (let i = 0; i < 5; i++) {
        ctx.save(); const bx = w * (0.1 + i * 0.22) + Math.sin(angle + i) * w * 0.06;
        ctx.translate(bx, -h * 0.1); ctx.rotate(-0.28 + Math.sin(angle + i * 0.7) * 0.06);
        const bw = s * (0.12 + (i % 2) * 0.08), g = ctx.createLinearGradient(0, 0, 0, h * 1.4);
        g.addColorStop(0, hexToRgba(pal.accent, 0.24)); g.addColorStop(0.6, hexToRgba(pal.primary, 0.08)); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.fillRect(-bw / 2, 0, bw, h * 1.4); ctx.restore();
      }
      for (let i = 0; i < 28; i++) {
        const mx = ((rng() + progress * 0.25) % 1) * w, my = rng() * h + Math.sin(angle + i) * s * 0.02;
        ctx.fillStyle = hexToRgba(pal.support, 0.25 + (i % 3) * 0.2);
        ctx.beginPath(); ctx.arc(mx, my, Math.max(1.5, s * 0.005), 0, Math.PI * 2); ctx.fill();
      }
    } else if (sid === "glassmorphism_ui") {
      const FX = window.MS_PRO_FX;
      const E = window.MS_EASE;
      if (FX) {
        FX.canvas.drawGlowOrb(ctx, w * (0.28 + 0.07 * Math.sin(angle)), h * (0.35 + 0.05 * Math.cos(angle)), s * 0.4, pal.primary, 0.3);
        FX.canvas.drawGlowOrb(ctx, w * (0.72 - 0.07 * Math.sin(angle)), h * (0.65 - 0.05 * Math.cos(angle)), s * 0.42, pal.secondary, 0.28);
      }
      ctx.save();
      if (FX) FX.camera.apply25DCamera(ctx, w, h, progress, { zoomAmp: 0.03, panX: 12, panY: 6, tiltDeg: 0.45 });
      const cards = [
        { x: w * 0.09, y: h * 0.27, cw: w * 0.23, ch: h * 0.44, t: "ANALYTICS", acc: pal.primary, k: 0 },
        { x: w * 0.37, y: h * 0.21, cw: w * 0.26, ch: h * 0.58, t: "AI ENGINE", acc: pal.accent, k: 1 },
        { x: w * 0.68, y: h * 0.27, cw: w * 0.23, ch: h * 0.44, t: "GROWTH", acc: pal.secondary, k: 2 }
      ];
      if (FX) {
        FX.canvas.drawDataPulsePath(ctx, [{ x: cards[0].x + cards[0].cw, y: cy }, { x: cards[1].x, y: cy }], (progress * 2) % 1, { trackColor: hexToRgba(pal.primary, 0.28), pulseColor: pal.accent, lineWidth: Math.max(2, s * 0.004), tailLen: 0.35 });
        FX.canvas.drawDataPulsePath(ctx, [{ x: cards[1].x + cards[1].cw, y: cy }, { x: cards[2].x, y: cy }], (progress * 2 + 0.4) % 1, { trackColor: hexToRgba(pal.secondary, 0.28), pulseColor: pal.primary, lineWidth: Math.max(2, s * 0.004), tailLen: 0.35 });
      }
      cards.forEach((c) => {
        const fy = c.y + Math.sin(angle + c.k * 1.6) * s * 0.016;
        if (FX) {
          FX.canvas.drawGlassCard(ctx, c.x, fy, c.cw, c.ch, s * 0.026, {
            fillTop: hexToRgba(shadeHex(pal.bg, 12), 0.8),
            fillBottom: hexToRgba(shadeHex(pal.bg, -4), 0.92),
            borderColor: hexToRgba(pal.primary, 0.38),
            accentColor: c.acc,
            sweepProgress: (progress + c.k * 0.3) % 1
          });
        }
        ctx.fillStyle = c.acc;
        ctx.beginPath(); ctx.arc(c.x + s * 0.028, fy + s * 0.036, s * 0.007, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = pal.support;
        ctx.font = `700 ${Math.round(s * 0.022)}px system-ui, sans-serif`;
        ctx.textAlign = "left"; ctx.textBaseline = "middle";
        ctx.fillText(c.t, c.x + s * 0.046, fy + s * 0.036);
        if (c.k === 0) {
          const bw = (c.cw - s * 0.06) / 5;
          for (let b = 0; b < 5; b++) {
            const lv = 0.26 + 0.62 * (E ? E.loopPulse(progress, 1, b * 0.9) : (0.5 + 0.5 * Math.sin(angle + b)));
            const bh = c.ch * 0.6 * lv;
            ctx.fillStyle = b % 2 === 0 ? pal.primary : pal.accent;
            ctx.fillRect(c.x + s * 0.03 + b * bw + 3, fy + c.ch - s * 0.035 - bh, bw - 6, bh);
          }
        } else if (c.k === 1) {
          const mcx = c.x + c.cw * 0.5, mcy = fy + c.ch * 0.56, rr = Math.min(c.cw, c.ch) * 0.27;
          if (FX) FX.canvas.drawGlowOrb(ctx, mcx, mcy, rr * 1.4, pal.primary, 0.48);
          for (let r = 0; r < 3; r++) {
            ctx.save(); ctx.translate(mcx, mcy); ctx.rotate(angle * (r % 2 === 0 ? 1 : -1) + r);
            ctx.strokeStyle = r === 1 ? pal.secondary : pal.accent; ctx.lineWidth = Math.max(1.8, s * 0.004);
            ctx.setLineDash([rr * 0.65, rr * 0.35]); ctx.beginPath(); ctx.arc(0, 0, rr * (0.62 + r * 0.28), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
          }
        } else {
          ctx.strokeStyle = pal.accent; ctx.lineWidth = Math.max(2, s * 0.005); ctx.beginPath();
          for (let i = 0; i <= 28; i++) {
            const u = i / 28, px = c.x + s * 0.03 + u * (c.cw - s * 0.06);
            const py = fy + c.ch * 0.6 + Math.sin(u * Math.PI * 4 - angle * 2) * c.ch * 0.18;
            if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
          }
          ctx.stroke();
        }
      });
      ctx.restore();
    } else if (sid === "ai_circuit_hud") {
      const FX = window.MS_PRO_FX;
      const chipR = s * 0.17;
      ctx.save();
      if (FX) FX.camera.apply25DCamera(ctx, w, h, progress, { zoomAmp: 0.035, panX: 10, panY: 5, tiltDeg: 0.5 });
      let idx = 0;
      for (let side = 0; side < 4; side++) {
        for (let k = -1.5; k <= 1.5; k += 1) {
          const off = k * s * 0.055, bend = s * (0.28 + Math.abs(k) * 0.06), far = s * 0.72;
          const pts = side === 0
            ? [{ x: cx + chipR, y: cy + off }, { x: cx + bend, y: cy + off }, { x: cx + bend + s * 0.06, y: cy + off * 1.8 }, { x: cx + far, y: cy + off * 1.8 }]
            : side === 1
            ? [{ x: cx - chipR, y: cy + off }, { x: cx - bend, y: cy + off }, { x: cx - bend - s * 0.06, y: cy + off * 1.8 }, { x: cx - far, y: cy + off * 1.8 }]
            : side === 2
            ? [{ x: cx + off, y: cy - chipR }, { x: cx + off, y: cy - bend * 0.82 }, { x: cx + off * 2, y: cy - bend * 0.82 - s * 0.05 }, { x: cx + off * 2, y: cy - far }]
            : [{ x: cx + off, y: cy + chipR }, { x: cx + off, y: cy + bend * 0.82 }, { x: cx + off * 2, y: cy + bend * 0.82 + s * 0.05 }, { x: cx + off * 2, y: cy + far }];
          if (FX) {
            FX.canvas.drawDataPulsePath(ctx, pts, (progress * 2 + idx / 16) % 1, {
              trackColor: hexToRgba(pal.primary, 0.22), pulseColor: idx % 2 === 0 ? pal.primary : pal.accent, lineWidth: Math.max(1.8, s * 0.003), tailLen: 0.26
            });
          }
          idx++;
        }
      }
      const pulse = 0.5 - 0.5 * Math.cos(angle * 2);
      if (FX) {
        FX.canvas.drawGlowOrb(ctx, cx, cy, chipR * (1.7 + pulse * 0.35), pal.primary, 0.45);
        FX.canvas.drawGlassCard(ctx, cx - chipR, cy - chipR, chipR * 2, chipR * 2, s * 0.035, {
          fillTop: hexToRgba(shadeHex(pal.bg, 12), 0.92), fillBottom: hexToRgba(pal.bg, 0.96),
          borderColor: pal.primary, accentColor: pal.accent, borderWidth: Math.max(2, s * 0.004), sweepProgress: progress
        });
      }
      ctx.save(); ctx.translate(cx, cy); ctx.scale(0.9 + pulse * 0.14, 0.9 + pulse * 0.14);
      ctx.fillStyle = pal.accent; ctx.font = `900 ${Math.round(s * 0.1)}px system-ui, sans-serif`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText("AI", 0, 2); ctx.restore();
      ctx.restore();
    } else if (sid === "isometric_diorama") {
      const FX = window.MS_PRO_FX;
      ctx.save();
      if (FX) FX.camera.apply25DCamera(ctx, w, h, progress, { zoomAmp: 0.03, panX: 12, panY: 6, tiltDeg: 0.35 });
      const tw = s * 0.095, th = tw * 0.52, N = 5;
      const iso = (gx, gy) => ({ x: cx + (gx - gy) * tw, y: cy + s * 0.05 + (gx + gy - (N - 1)) * th });
      const drawBlk = (bx, by, wx, wy, bh, tc, lc, rc) => {
        ctx.beginPath(); ctx.moveTo(bx, by - bh - wy); ctx.lineTo(bx + wx, by - bh); ctx.lineTo(bx, by - bh + wy); ctx.lineTo(bx - wx, by - bh); ctx.closePath(); ctx.fillStyle = tc; ctx.fill();
        ctx.beginPath(); ctx.moveTo(bx - wx, by - bh); ctx.lineTo(bx, by - bh + wy); ctx.lineTo(bx, by + wy); ctx.lineTo(bx - wx, by); ctx.closePath(); ctx.fillStyle = lc; ctx.fill();
        ctx.beginPath(); ctx.moveTo(bx + wx, by - bh); ctx.lineTo(bx, by - bh + wy); ctx.lineTo(bx, by + wy); ctx.lineTo(bx + wx, by); ctx.closePath(); ctx.fillStyle = rc; ctx.fill();
      };
      drawBlk(cx, cy + s * 0.09, tw * 5.6, th * 5.6, s * 0.045, shadeHex(pal.bg, 10), shadeHex(pal.bg, -6), shadeHex(pal.bg, 3));
      const rA1 = iso(-0.4, 2), rA2 = iso(4.4, 2), rB1 = iso(2, -0.4), rB2 = iso(2, 4.4);
      ctx.strokeStyle = hexToRgba(pal.primary, 0.5); ctx.lineWidth = Math.max(2, s * 0.005);
      ctx.beginPath(); ctx.moveTo(rA1.x, rA1.y); ctx.lineTo(rA2.x, rA2.y); ctx.moveTo(rB1.x, rB1.y); ctx.lineTo(rB2.x, rB2.y); ctx.stroke();
      for (let c = 0; c < 6; c++) {
        const u1 = (progress + c / 6) % 1, u2 = 1 - u1;
        if (FX) {
          FX.canvas.drawGlowOrb(ctx, rA1.x + (rA2.x - rA1.x) * u1, rA1.y + (rA2.y - rA1.y) * u1, s * 0.022, pal.accent, 0.85);
          FX.canvas.drawGlowOrb(ctx, rB1.x + (rB2.x - rB1.x) * u2, rB1.y + (rB2.y - rB1.y) * u2, s * 0.022, pal.secondary, 0.85);
        }
      }
      const hs = [[0.14,0.22,0,0.16,0.11],[0.19,0.30,0,0.25,0.14],[0,0,0,0,0],[0.13,0.26,0,0.21,0.15],[0.10,0.15,0,0.12,0.18]];
      for (let sum = 0; sum <= 8; sum++) {
        for (let gx = 0; gx < N; gx++) {
          const gy = sum - gx;
          if (gy < 0 || gy >= N || hs[gx][gy] <= 0) continue;
          const hr = hs[gx][gy], pt = iso(gx, gy), bh = s * hr * (1 + 0.05 * Math.sin(angle + gx * 2 + gy));
          const bw = tw * 0.44, bwy = th * 0.44, tall = hr >= 0.24;
          drawBlk(pt.x, pt.y, bw, bwy, bh, tall ? pal.accent : pal.primary, tall ? pal.primary : shadeHex(pal.primary, -15), tall ? pal.secondary : shadeHex(pal.secondary, -20));
          if ((gx === 0 && gy === 4) || (gx === 4 && gy === 0)) {
            const ty = pt.y - bh - s * 0.065;
            ctx.strokeStyle = pal.support; ctx.lineWidth = Math.max(1.5, s * 0.004);
            ctx.beginPath(); ctx.moveTo(pt.x, pt.y - bh); ctx.lineTo(pt.x, ty); ctx.stroke();
            ctx.save(); ctx.translate(pt.x, ty); ctx.rotate(angle * 2 + gx);
            ctx.strokeStyle = pal.accent;
            for (let b = 0; b < 3; b++) { ctx.rotate((Math.PI * 2) / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -s * 0.036); ctx.stroke(); }
            ctx.restore();
          }
        }
      }
      ctx.restore();
    } else if (sid === "dna_neural_plexus") {
      const FX = window.MS_PRO_FX;
      ctx.save();
      if (FX) FX.camera.apply25DCamera(ctx, w, h, progress, { zoomAmp: 0.035, panX: 10, panY: 7, tiltDeg: 0.6 });
      const pts = [];
      for (let i = 0; i < 24; i++) {
        pts.push({
          x: w * (0.06 + rng() * 0.88) + Math.sin(angle + i) * s * 0.032,
          y: h * (0.08 + rng() * 0.84) + Math.cos(angle + i * 1.3) * s * 0.032,
          r: 2 + (i % 3)
        });
      }
      const [pr, pg, pb] = hexToRgb(pal.secondary);
      if (FX) FX.canvas.drawPlexusNetwork(ctx, pts, { maxDist: s * 0.24, lineColor: `${pr},${pg},${pb}`, nodeColor: pal.secondary, maxAlpha: 0.35 });
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.18);
      const spanW = w * 0.84, ampY = s * 0.16, rungs = 24;
      for (let i = 0; i < rungs; i++) {
        const u = i / (rungs - 1), x = (u - 0.5) * spanW, ph = u * Math.PI * 4.4 - angle;
        const y1 = Math.sin(ph) * ampY, z1 = Math.cos(ph), y2 = -y1, z2 = -z1;
        const g = ctx.createLinearGradient(x, y1, x, y2); g.addColorStop(0, pal.primary); g.addColorStop(1, pal.accent);
        ctx.strokeStyle = g; ctx.globalAlpha = 0.28 + 0.45 * Math.abs(Math.sin(ph)); ctx.lineWidth = Math.max(1.8, s * 0.0045);
        ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, y2); ctx.stroke(); ctx.globalAlpha = 1;
        const nodes = z1 < z2 ? [{ y: y1, z: z1, c: pal.primary }, { y: y2, z: z2, c: pal.accent }] : [{ y: y2, z: z2, c: pal.accent }, { y: y1, z: z1, c: pal.primary }];
        nodes.forEach((n) => {
          const nr = s * (0.011 + (n.z + 1) * 0.006);
          if (FX) FX.canvas.drawGlowOrb(ctx, x, n.y, nr * 3.1, n.c, 0.38 + (n.z + 1) * 0.24);
          ctx.fillStyle = "#ffffff"; ctx.beginPath(); ctx.arc(x, n.y, nr * 0.5, 0, Math.PI * 2); ctx.fill();
        });
      }
      ctx.restore(); ctx.restore();
    } else {
      const cols = [pal.primary, pal.secondary, pal.accent];
      for (let i = 0; i < 6; i++) {
        const a = angle + (i / 6) * Math.PI * 2, rx = cx + Math.cos(a) * s * 0.26, ry = cy + Math.sin(a) * s * 0.22;
        ctx.fillStyle = cols[i % cols.length]; ctx.beginPath();
        if (i % 2 === 0) ctx.arc(rx, ry, s * 0.07, 0, Math.PI * 2);
        else ctx.rect(rx - s * 0.06, ry - s * 0.06, s * 0.12, s * 0.12);
        ctx.fill();
      }
      ctx.fillStyle = pal.support;
      ctx.beginPath(); ctx.arc(cx, cy, s * (0.1 + 0.02 * Math.sin(angle * 2)), 0, Math.PI * 2); ctx.fill();
    }

    drawStyleTextureOverlay(ctx, w, h, sid, pal);
  }

  // =======================================================================
  // 4. ENGINE B — SVG MOTION
  // =======================================================================
  function buildProceduralSvg(w, h, progress, pal, style, seed, transparentBg, bgOpt) {
    const s = Math.min(w, h), cx = w / 2, cy = h / 2, angle = progress * Math.PI * 2;
    const rot = (progress * 360).toFixed(1), rng = CFG.createSeededRng(seed), sid = style.id;
    let bgTag = "";
    if (!transparentBg) {
      const bgFill = (bgOpt && bgOpt.mode === "greenscreen") ? "#00ff00" : ((bgOpt && bgOpt.mode === "solid" && bgOpt.color) ? bgOpt.color : pal.bg);
      bgTag = `<rect width="${w}" height="${h}" fill="${bgFill}"/>`;
    }
    let body = "";
    if (sid === "minimal_line" || sid === "hand_drawn") {
      const dashOff = Math.round(progress * 420), sw = (s * (sid === "hand_drawn" ? 0.011 : 0.0055)).toFixed(1);
      for (let i = 0; i < 5; i++) {
        const r = (s * (0.1 + i * 0.065)).toFixed(1), col = i % 2 === 0 ? pal.primary : pal.accent;
        body += `<g transform="translate(${cx},${cy}) rotate(${((i % 2 === 0 ? 1 : -1) * progress * 360).toFixed(1)})"><circle r="${r}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-dasharray="${Math.round(s * 0.18)} ${Math.round(s * 0.07)}" stroke-dashoffset="${dashOff}" stroke-linecap="round"/></g>`;
      }
      body += `<polygon points="${cx},${(cy - s * 0.14).toFixed(1)} ${(cx + s * 0.13).toFixed(1)},${(cy + s * 0.1).toFixed(1)} ${(cx - s * 0.13).toFixed(1)},${(cy + s * 0.1).toFixed(1)}" fill="none" stroke="${pal.support}" stroke-width="${sw}" stroke-linejoin="round"/>`;
    } else if (sid === "corporate_data" || sid === "isometric_vector") {
      for (let i = 0; i < 7; i++) {
        const bh = s * (0.14 + (i / 7) * 0.34 + 0.09 * Math.sin(angle + i * 0.9));
        const bx = w * 0.16 + i * (w * 0.1), by = h * 0.78 - bh;
        body += `<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${(w * 0.062).toFixed(1)}" height="${bh.toFixed(1)}" rx="${(s * 0.012).toFixed(1)}" fill="${i % 2 === 0 ? pal.primary : pal.secondary}"/>`;
        body += `<circle cx="${(bx + w * 0.031).toFixed(1)}" cy="${(by - s * 0.04).toFixed(1)}" r="${(s * 0.016).toFixed(1)}" fill="${pal.accent}"/>`;
      }
    } else if (sid === "paper_cutout" || sid === "retro_vintage") {
      const sunY = (cy - s * 0.06 + Math.sin(angle) * s * 0.03).toFixed(1), shift = Math.sin(angle) * w * 0.05;
      body += `<circle cx="${cx}" cy="${sunY}" r="${(s * 0.18).toFixed(1)}" fill="${pal.accent}"/>`;
      body += `<path d="M 0 ${h} L 0 ${(h * 0.62).toFixed(1)} Q ${(w * 0.3 + shift).toFixed(1)} ${(h * 0.42).toFixed(1)} ${w} ${(h * 0.65).toFixed(1)} L ${w} ${h} Z" fill="${pal.secondary}"/>`;
      body += `<path d="M 0 ${h} L 0 ${(h * 0.74).toFixed(1)} Q ${(w * 0.68 - shift).toFixed(1)} ${(h * 0.56).toFixed(1)} ${w} ${(h * 0.76).toFixed(1)} L ${w} ${h} Z" fill="${pal.primary}"/>`;
    } else {
      const pulse = (1 + 0.07 * Math.sin(angle * 2)).toFixed(3);
      body += `<g transform="translate(${cx},${cy}) rotate(${rot})"><rect x="${(-s * 0.24).toFixed(1)}" y="${(-s * 0.24).toFixed(1)}" width="${(s * 0.48).toFixed(1)}" height="${(s * 0.48).toFixed(1)}" rx="${(s * 0.07).toFixed(1)}" fill="none" stroke="${pal.primary}" stroke-width="${(s * 0.015).toFixed(1)}" opacity="0.85"/></g>`;
      body += `<g transform="translate(${cx},${cy}) rotate(${(-progress * 360).toFixed(1)}) scale(${pulse})"><polygon points="0,${(-s * 0.18).toFixed(1)} ${(s * 0.16).toFixed(1)},${(s * 0.12).toFixed(1)} ${(-s * 0.16).toFixed(1)},${(s * 0.12).toFixed(1)}" fill="${pal.secondary}" stroke="${pal.accent}" stroke-width="${(s * 0.012).toFixed(1)}" stroke-linejoin="round"/></g>`;
      for (let i = 0; i < 8; i++) {
        const a = angle + (i / 8) * Math.PI * 2, rad = s * (0.31 + 0.03 * Math.sin(angle * 2 + rng() * 3));
        body += `<circle cx="${(cx + Math.cos(a) * rad).toFixed(1)}" cy="${(cy + Math.sin(a) * rad).toFixed(1)}" r="${(s * 0.022).toFixed(1)}" fill="${i % 2 === 0 ? pal.accent : pal.support}"/>`;
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${bgTag}${body}</svg>`;
  }

  function renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, transparentBg, bgOpt, useCustom) {
    if (useCustom && customState.svgRawMode) {
      if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);
      if (customState.svgRawImg) {
        const a = progress * Math.PI * 2;
        const iw = customState.svgRawImg.naturalWidth || 512, ih = customState.svgRawImg.naturalHeight || 512;
        const ratio = Math.min((w * 0.78) / iw, (h * 0.78) / ih);
        ctx.save(); ctx.translate(w / 2, h / 2 + Math.sin(a) * h * 0.03);
        ctx.scale(1 + 0.04 * Math.sin(a), 1 + 0.04 * Math.sin(a));
        ctx.drawImage(customState.svgRawImg, -(iw * ratio) / 2, -(ih * ratio) / 2, iw * ratio, ih * ratio);
        ctx.restore();
      }
      return;
    }

    if (customState.svgBusy) {
      if (customState.lastSvgImg) ctx.drawImage(customState.lastSvgImg, 0, 0, w, h);
      return;
    }

    try {
      const rng = CFG.createSeededRng(seed);
      const rawStr = (useCustom && customState.svgFn)
        ? customState.svgFn(w, h, tVal, progress, pal, style, rng, window.MS_EASE, window.MS_PRO_FX)
        : buildProceduralSvg(w, h, progress, pal, style, seed, transparentBg, bgOpt);
      const svgStr = normalizeSvgString(rawStr, w, h);
      customState.svgBusy = true;
      const tok = ++customState.svgToken;
      const img = new Image();
      img.onload = () => {
        if (tok !== customState.svgToken) return;
        customState.lastSvgImg = img;
        customState.svgBusy = false;
        ctx.drawImage(img, 0, 0, w, h);
      };
      img.onerror = () => {
        customState.svgBusy = false;
        customState.lastError = "Gagal merender markup SVG.";
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svgStr);
      if (customState.lastSvgImg) ctx.drawImage(customState.lastSvgImg, 0, 0, w, h);
    } catch (err) {
      customState.svgBusy = false;
      customState.lastError = err.message;
    }
  }

  // =======================================================================
  // 5. ENGINE C — CSS MOTION GRAPHICS (+ KODE KUSTOM)
  // =======================================================================
  function easeOutCubic(u) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, u)), 3); }
  function easeInOutQuad(u) { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2; }

  function roundRectPath(ctx, x, y, width, height, radius) {
    const r = Math.min(radius, width / 2, height / 2);
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + width, y, x + width, y + height, r);
    ctx.arcTo(x + width, y + height, x, y + height, r);
    ctx.arcTo(x, y + height, x, y, r);
    ctx.arcTo(x, y, x + width, y, r); ctx.closePath();
  }

  function renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, cssCfg, transparentBg, bgOpt, useCustom) {
    if (useCustom && (customState.cssRawHtml || customState.cssFn)) {
      if (customState.cssRawHtml) {
        renderHtmlViaForeignObject(ctx, w, h, customState.cssRawHtml, pal, bgOpt, transparentBg);
        return;
      }
      if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);
      try {
        const ret = customState.cssFn(ctx, w, h, tVal, progress, pal, style, CFG.createSeededRng(seed), cssCfg || {}, window.MS_EASE, window.MS_PRO_FX);
        if (typeof ret === "string" && /<[a-z]/i.test(ret)) {
          renderHtmlViaForeignObject(ctx, w, h, ret, pal, bgOpt, true);
        }
      } catch (err) {
        customState.lastError = err.message;
      }
      return;
    }

    if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);

    const s = Math.min(w, h);
    const preset = (cssCfg && cssCfg.preset) || "kinetic";
    const title = ((cssCfg && cssCfg.title) || "FUTURE MOTION").toUpperCase();
    const subtitle = (cssCfg && cssCfg.subtitle) || "Next-Gen Visual Trend • Seamless Loop";
    const badge = ((cssCfg && cssCfg.badge) || "TRENDING NOW").toUpperCase();

    const inE = easeOutCubic(progress / 0.22);
    const outE = progress > 0.82 ? easeOutCubic((progress - 0.82) / 0.18) : 0;
    const vis = Math.max(0, Math.min(1, inE * (1 - outE)));
    const angle = progress * Math.PI * 2;

    ctx.save();
    if (preset === "lower_third") {
      const padX = w * 0.06, boxY = h * 0.74, boxH = s * 0.18, boxW = w * 0.58 * inE * (1 - outE * 0.85);
      ctx.save(); ctx.globalAlpha = vis;
      ctx.fillStyle = pal.accent; ctx.fillRect(padX, boxY, s * 0.016, boxH);
      ctx.fillStyle = hexToRgba(pal.bg, 0.86); ctx.fillRect(padX + s * 0.016, boxY, boxW, boxH);
      ctx.strokeStyle = hexToRgba(pal.primary, 0.7); ctx.lineWidth = Math.max(1.5, s * 0.004);
      ctx.strokeRect(padX + s * 0.016, boxY, boxW, boxH);
      ctx.beginPath(); ctx.rect(padX + s * 0.02, boxY, Math.max(0, boxW - 4), boxH); ctx.clip();
      const slideX = (1 - inE) * -s * 0.12;
      ctx.fillStyle = pal.support; ctx.font = `800 ${Math.round(s * 0.062)}px -apple-system, sans-serif`; ctx.textBaseline = "middle";
      ctx.fillText(title, padX + s * 0.045 + slideX, boxY + boxH * 0.38);
      ctx.fillStyle = pal.primary; ctx.font = `600 ${Math.round(s * 0.036)}px -apple-system, sans-serif`;
      ctx.fillText(subtitle, padX + s * 0.045 + slideX * 1.4, boxY + boxH * 0.74);
      ctx.restore();
    } else if (preset === "ui_card") {
      const cardW = Math.min(w * 0.72, s * 1.15), cardH = s * 0.34;
      const cx = w / 2, cy = h / 2 + Math.sin(angle * 2) * (s * 0.025), sc = 0.8 + 0.2 * vis;
      ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.globalAlpha = vis;
      ctx.shadowColor = "rgba(0,0,0,0.45)"; ctx.shadowBlur = 22;
      roundRectPath(ctx, -cardW / 2, -cardH / 2, cardW, cardH, s * 0.04);
      ctx.fillStyle = hexToRgba(pal.bg, 0.9); ctx.fill();
      ctx.shadowBlur = 0; ctx.strokeStyle = pal.primary; ctx.lineWidth = Math.max(2, s * 0.006); ctx.stroke();
      ctx.fillStyle = pal.accent; ctx.beginPath(); ctx.arc(-cardW * 0.42, -cardH * 0.22, s * 0.02, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = pal.primary; ctx.font = `800 ${Math.round(s * 0.036)}px monospace`; ctx.textAlign = "left"; ctx.textBaseline = "middle";
      ctx.fillText(badge, -cardW * 0.37, -cardH * 0.22);
      ctx.fillStyle = pal.support; ctx.font = `800 ${Math.round(s * 0.068)}px -apple-system, sans-serif`;
      ctx.fillText(title, -cardW * 0.43, cardH * 0.05);
      const barW = cardW * 0.86, barH = s * 0.026;
      roundRectPath(ctx, -cardW * 0.43, cardH * 0.27, barW, barH, barH / 2);
      ctx.fillStyle = hexToRgba(pal.support, 0.16); ctx.fill();
      roundRectPath(ctx, -cardW * 0.43, cardH * 0.27, barW * easeInOutQuad(progress), barH, barH / 2);
      ctx.fillStyle = pal.accent; ctx.fill();
    } else if (preset === "editorial") {
      const cx = w / 2, cy = h / 2, lineW = w * 0.78 * vis;
      ctx.globalAlpha = vis; ctx.strokeStyle = pal.primary; ctx.lineWidth = Math.max(2, s * 0.006);
      ctx.beginPath();
      ctx.moveTo(cx - lineW / 2, cy - s * 0.17); ctx.lineTo(cx + lineW / 2, cy - s * 0.17);
      ctx.moveTo(cx - lineW / 2, cy + s * 0.17); ctx.lineTo(cx + lineW / 2, cy + s * 0.17); ctx.stroke();
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillStyle = pal.accent; ctx.font = `700 ${Math.round(s * 0.036)}px monospace`;
      ctx.fillText(`— ${badge} —`, cx, cy - s * 0.23);
      ctx.fillStyle = pal.support; ctx.font = `900 ${Math.round(s * 0.095)}px Georgia, serif`;
      ctx.fillText(title, cx + Math.sin(angle) * s * 0.015, cy - s * 0.02);
      ctx.fillStyle = pal.primary; ctx.font = `600 ${Math.round(s * 0.04)}px -apple-system, sans-serif`;
      ctx.fillText(subtitle, cx, cy + s * 0.1);
    } else {
      const cx = w / 2, cy = h / 2, ribW = w * 0.8 * vis, ribH = s * 0.19;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.save(); ctx.translate(cx, cy - s * 0.03); ctx.rotate(Math.sin(angle) * 0.025);
      ctx.fillStyle = pal.primary; ctx.fillRect(-ribW / 2, -ribH / 2, ribW, ribH);
      ctx.fillStyle = pal.bg; ctx.font = `900 ${Math.round(s * 0.095)}px -apple-system, sans-serif`;
      ctx.globalAlpha = vis; ctx.fillText(title, 0, s * 0.006); ctx.restore();
      ctx.globalAlpha = vis; ctx.fillStyle = pal.accent; ctx.font = `800 ${Math.round(s * 0.038)}px monospace`;
      ctx.fillText(badge, cx, cy - s * 0.19 + (1 - inE) * s * 0.05);
      ctx.fillStyle = pal.support; ctx.font = `600 ${Math.round(s * 0.042)}px -apple-system, sans-serif`;
      ctx.fillText(subtitle, cx, cy + s * 0.14 - (1 - inE) * s * 0.05);
    }
    ctx.restore();
  }

  // =======================================================================
  // 6. ENGINE D — WEBGL / THREE.JS 3D (+ KODE KUSTOM THREE.JS)
  // =======================================================================
  const glState = {
    initialized: false, usingThree: false, canvas: null, renderer: null,
    scene: null, camera: null, group: null, mainMesh: null, ringMesh: null,
    cubes: [], lights: {}, currentPreset: "", currentPalId: ""
  };

  function clearThreeGroup() {
    if (!glState.group) return;
    while (glState.group.children.length) {
      const ch = glState.group.children[0];
      if (typeof ch.traverse === "function") {
        ch.traverse((obj) => {
          if (obj.geometry && obj.geometry.dispose) obj.geometry.dispose();
          if (obj.material) {
            if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose && m.dispose());
            else if (obj.material.dispose) obj.material.dispose();
          }
        });
      }
      glState.group.remove(ch);
    }
    glState.cubes = [];
    glState.mainMesh = null;
    glState.ringMesh = null;
    glState.group.position.set(0, 0, 0);
    glState.group.rotation.set(0, 0, 0);
    glState.group.scale.set(1, 1, 1);
    if (glState.camera) {
      glState.camera.position.set(0, 0, 5.2);
      glState.camera.lookAt(0, 0, 0);
    }
  }

  function initThreeIfPossible() {
    if (glState.initialized) return glState.usingThree;
    glState.initialized = true;
    if (typeof window.THREE === "undefined") { glState.usingThree = false; return false; }
    try {
      const T = window.THREE;
      glState.canvas = document.createElement("canvas");
      glState.renderer = new T.WebGLRenderer({
        canvas: glState.canvas, alpha: true, antialias: true,
        preserveDrawingBuffer: true, powerPreference: "high-performance"
      });
      glState.renderer.setPixelRatio(1);
      glState.scene = new T.Scene();
      glState.camera = new T.PerspectiveCamera(45, 16 / 9, 0.1, 100);
      glState.camera.position.set(0, 0, 5.2);

      if ("ACESFilmicToneMapping" in T) {
        glState.renderer.toneMapping = T.ACESFilmicToneMapping;
        glState.renderer.toneMappingExposure = 1.12;
      }
      if ("SRGBColorSpace" in T && "outputColorSpace" in glState.renderer) {
        glState.renderer.outputColorSpace = T.SRGBColorSpace;
      }
      if (glState.renderer.shadowMap) {
        glState.renderer.shadowMap.enabled = true;
        if ("PCFSoftShadowMap" in T) glState.renderer.shadowMap.type = T.PCFSoftShadowMap;
      }

      const amb = new T.HemisphereLight(0xe0f2fe, 0x0f172a, 0.72);
      const dir1 = new T.DirectionalLight(0xfff5e4, 1.85);
      dir1.position.set(5, 8, 6);
      dir1.castShadow = true;
      if (dir1.shadow) {
        dir1.shadow.mapSize.width = 1024;
        dir1.shadow.mapSize.height = 1024;
        dir1.shadow.bias = -0.0005;
      }
      const dir2 = new T.PointLight(0xa855f7, 2.0, 22); dir2.position.set(-5, -2, 4);
      const rim = new T.DirectionalLight(0x38bdf8, 1.45); rim.position.set(-3, 5, -7);
      const rimWarm = new T.DirectionalLight(0xfde68a, 0.65); rimWarm.position.set(5, 4, -6);
      glState.scene.add(amb, dir1, dir2, rim, rimWarm);
      glState.lights = { amb, dir1, dir2, rim, rimWarm };
      glState.group = new T.Group();
      glState.scene.add(glState.group);
      glState.usingThree = true;
      return true;
    } catch (err) {
      glState.usingThree = false;
      return false;
    }
  }

  function rebuildThreeScene(preset, pal, wireframe) {
    const T = window.THREE;
    clearThreeGroup();
    const matMain = new T.MeshStandardMaterial({
      color: new T.Color(pal.primary), emissive: new T.Color(pal.secondary), emissiveIntensity: 0.25,
      metalness: preset === "liquid_sphere" ? 0.35 : 0.72,
      roughness: preset === "liquid_sphere" ? 0.18 : 0.25, wireframe: Boolean(wireframe)
    });
    const matAccent = new T.MeshStandardMaterial({
      color: new T.Color(pal.accent), emissive: new T.Color(pal.accent),
      emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.2
    });

    if (preset === "metallic_icosa") {
      glState.mainMesh = new T.Mesh(new T.IcosahedronGeometry(1.55, 1), matMain);
      glState.ringMesh = new T.Mesh(new T.TorusGeometry(2.2, 0.06, 12, 64), matAccent);
      glState.group.add(glState.mainMesh, glState.ringMesh);
    } else if (preset === "liquid_sphere") {
      glState.mainMesh = new T.Mesh(new T.SphereGeometry(1.5, 32, 32), matMain);
      glState.mainMesh.userData.origPos = glState.mainMesh.geometry.attributes.position.array.slice();
      glState.group.add(glState.mainMesh);
    } else if (preset === "cyber_cubes") {
      const geo = new T.BoxGeometry(0.65, 0.65, 0.65);
      for (let i = 0; i < 12; i++) {
        const m = new T.Mesh(geo, i % 2 === 0 ? matMain : matAccent);
        const a = (i / 12) * Math.PI * 2;
        m.position.set(Math.cos(a) * 1.9, Math.sin(a) * 1.15, Math.sin(a * 2) * 0.8);
        glState.cubes.push(m); glState.group.add(m);
      }
      glState.mainMesh = new T.Mesh(new T.OctahedronGeometry(0.95, 0), matAccent);
      glState.group.add(glState.mainMesh);
    } else if (preset === "cinematic_ring") {
      glState.mainMesh = new T.Mesh(new T.SphereGeometry(1.15, 28, 28), matMain);
      glState.ringMesh = new T.Mesh(new T.TorusGeometry(2.1, 0.22, 16, 72), matAccent);
      glState.ringMesh.rotation.x = 1.18;
      glState.group.add(glState.mainMesh, glState.ringMesh);
    } else {
      glState.mainMesh = new T.Mesh(new T.TorusKnotGeometry(1.15, 0.36, 96, 16), matMain);
      glState.group.add(glState.mainMesh);
    }

    glState.lights.dir1.color.set(pal.primary);
    glState.lights.dir2.color.set(pal.accent);
    glState.currentPreset = `${preset}_${wireframe ? 1 : 0}`;
    glState.currentPalId = pal.id;
  }

  function renderSoftware3DFallback(ctx, w, h, progress, pal) {
    const cx = w / 2, cy = h / 2, s = Math.min(w, h) * 0.32;
    const ay = progress * Math.PI * 2, ax = progress * Math.PI * 2 * 0.5, pts = [];
    for (let i = 0; i < 24; i++) {
      const u = (i / 24) * Math.PI * 2, r = 1 + 0.35 * Math.cos(u * 3);
      const x = r * Math.cos(u * 2), y = r * Math.sin(u * 2), z = 0.55 * Math.sin(u * 3);
      const x1 = x * Math.cos(ay) - z * Math.sin(ay), z1 = x * Math.sin(ay) + z * Math.cos(ay);
      const y2 = y * Math.cos(ax) - z1 * Math.sin(ax), z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
      const persp = 3.2 / (3.2 - z2);
      pts.push([cx + x1 * s * persp, cy + y2 * s * persp, z2]);
    }
    ctx.save(); ctx.strokeStyle = pal.primary; ctx.lineWidth = Math.max(2, s * 0.035);
    ctx.shadowColor = pal.accent; ctx.shadowBlur = 14; ctx.beginPath();
    pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1])));
    ctx.closePath(); ctx.stroke();
    pts.forEach((p, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? pal.accent : pal.support;
      ctx.beginPath(); ctx.arc(p[0], p[1], Math.max(3, (p[2] + 2) * s * 0.025), 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }

  function syncWebGLProLighting(pal, proFx) {
    const T = window.THREE;
    if (!T || !glState.renderer) return;
    const on = !proFx || (proFx.enabled !== false && proFx.proLighting !== false);
    try {
      if (on && "ACESFilmicToneMapping" in T) {
        glState.renderer.toneMapping = T.ACESFilmicToneMapping;
        glState.renderer.toneMappingExposure = 1.12;
      } else if ("NoToneMapping" in T) {
        glState.renderer.toneMapping = T.NoToneMapping;
        glState.renderer.toneMappingExposure = 1.0;
      }
      if (glState.renderer.shadowMap) glState.renderer.shadowMap.enabled = on;
      if (glState.lights.rim) {
        glState.lights.rim.visible = on;
        glState.lights.rim.color.set(pal.primary || "#38bdf8");
      }
      if (glState.lights.rimWarm) {
        glState.lights.rimWarm.visible = on;
        glState.lights.rimWarm.color.set(pal.accent || "#fde68a");
      }
      if (glState.lights.dir1) glState.lights.dir1.castShadow = on;
    } catch (e) {}
  }

  function enableGroupSoftShadows(group, on) {
    if (!group || !on) return;
    try {
      group.traverse((obj) => {
        if (obj && obj.isMesh && !obj.userData.__msShadowSet) {
          obj.castShadow = true;
          obj.receiveShadow = true;
          obj.userData.__msShadowSet = true;
        }
      });
    } catch (e) {}
  }

  function renderWebGLEngine(ctx, w, h, tVal, progress, pal, style, seed, webglCfg, transparentBg, bgOpt, useCustom, proFx, isRenderExport) {
    if (!transparentBg) drawBackground(ctx, w, h, pal, bgOpt);

    if (!initThreeIfPossible()) {
      if (useCustom && customState.webglFn) customState.lastError = "Three.js belum termuat (cek koneksi internet).";
      renderSoftware3DFallback(ctx, w, h, progress, pal);
      return;
    }

    syncWebGLProLighting(pal, proFx);

    // Tajam penuh hingga 1920px saat Render MP4, tetap ringan (maks 960px) saat preview
    const maxGlDim = isRenderExport ? 1920 : 960;
    const glScale = Math.min(1, maxGlDim / Math.max(w, h));
    const gw = Math.max(64, Math.round(w * glScale)), gh = Math.max(64, Math.round(h * glScale));
    if (glState.canvas.width !== gw || glState.canvas.height !== gh) {
      glState.renderer.setSize(gw, gh, false);
      glState.camera.aspect = gw / gh;
      glState.camera.updateProjectionMatrix();
    }

    const doBreath = Boolean(proFx && proFx.enabled && proFx.cameraBreath);
    const savedCam = doBreath ? { x: glState.camera.position.x, y: glState.camera.position.y, z: glState.camera.position.z } : null;

    // MODE KODE KUSTOM THREE.JS
    if (useCustom && customState.webglFn) {
      if (glState.currentPreset !== "__custom__" || glState.currentPalId !== pal.id) {
        clearThreeGroup();
        customState.webglStore = {};
        glState.lights.dir1.color.set("#fff6e8");
        glState.lights.dir2.color.set(pal.accent);
        glState.currentPreset = "__custom__";
        glState.currentPalId = pal.id;
      }
      try {
        customState.webglFn(window.THREE, glState.scene, glState.camera, glState.group, tVal, progress, pal, style, CFG.createSeededRng(seed), customState.webglStore, window.MS_EASE, window.MS_PRO_FX);
        enableGroupSoftShadows(glState.group, !proFx || (proFx.enabled !== false && proFx.proLighting !== false));
        if (doBreath) {
          const a = progress * Math.PI * 2;
          glState.camera.position.x += Math.sin(a) * 0.18;
          glState.camera.position.y += Math.sin(a * 2) * 0.08;
        }
        glState.renderer.render(glState.scene, glState.camera);
        if (savedCam) glState.camera.position.set(savedCam.x, savedCam.y, savedCam.z);
        ctx.drawImage(glState.canvas, 0, 0, w, h);
      } catch (err) {
        if (savedCam) glState.camera.position.set(savedCam.x, savedCam.y, savedCam.z);
        customState.lastError = err.message;
      }
      return;
    }

    // MODE PRESET WEBGL 3D
    const preset = (webglCfg && webglCfg.preset) || "abstract_torus";
    const wireframe = Boolean((webglCfg && webglCfg.wireframe) || style.id === "minimal_line" || style.id === "neon_cyberpunk");
    const angle = progress * Math.PI * 2;
    const key = `${preset}_${wireframe ? 1 : 0}`;
    if (glState.currentPreset !== key || glState.currentPalId !== pal.id) {
      rebuildThreeScene(preset, pal, wireframe);
    }

    glState.group.rotation.y = angle;
    glState.group.rotation.x = Math.sin(angle) * 0.45;
    if (glState.ringMesh) glState.ringMesh.rotation.z = -angle * 2;
    if (glState.cubes.length) {
      glState.cubes.forEach((m, i) => { m.rotation.x = angle + i; m.rotation.y = angle * 2; });
    }
    if (preset === "liquid_sphere" && glState.mainMesh && glState.mainMesh.userData.origPos) {
      const pos = glState.mainMesh.geometry.attributes.position, orig = glState.mainMesh.userData.origPos;
      for (let i = 0; i < pos.count; i++) {
        const ox = orig[i * 3], oy = orig[i * 3 + 1], oz = orig[i * 3 + 2];
        const disp = 1 + 0.14 * Math.sin(ox * 2.5 + angle) * Math.cos(oy * 2.5 - angle);
        pos.setXYZ(i, ox * disp, oy * disp, oz * disp);
      }
      pos.needsUpdate = true;
      glState.mainMesh.geometry.computeVertexNormals();
    }

    enableGroupSoftShadows(glState.group, !proFx || (proFx.enabled !== false && proFx.proLighting !== false));
    if (doBreath) {
      const a = progress * Math.PI * 2;
      glState.camera.position.x += Math.sin(a) * 0.18;
      glState.camera.position.y += Math.sin(a * 2) * 0.08;
    }
    glState.renderer.render(glState.scene, glState.camera);
    if (savedCam) glState.camera.position.set(savedCam.x, savedCam.y, savedCam.z);
    ctx.drawImage(glState.canvas, 0, 0, w, h);
  }

  // =======================================================================
  // 7. ENGINE E — HYBRID MOTION GRAPHICS (+ KODE KUSTOM)
  // =======================================================================
  function renderHybridEngine(ctx, w, h, tVal, progress, pal, style, seed, state) {
    if (state.useCustomCode && customState.hybridFn) {
      const helpers = {
        drawBg: () => drawBackground(ctx, w, h, pal, state.bgOpt),
        drawCanvas: () => drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, true, state.bgOpt),
        drawSvg: () => renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, true, state.bgOpt, false),
        drawWebgl: (overrideCfg) => renderWebGLEngine(ctx, w, h, tVal, progress, pal, style, seed, overrideCfg || state.webglConfig, true, state.bgOpt, false, state.proFx, Boolean(state.isRendering)),
        drawCss: (overrideCfg) => renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, { ...(state.cssConfig || {}), ...(overrideCfg || {}) }, true, state.bgOpt, false),
        drawAssets: () => drawAllAssetLayers(ctx, w, h, tVal, state.dur || 10, progress)
      };
      try {
        customState.hybridFn(ctx, w, h, tVal, progress, pal, style, CFG.createSeededRng(seed), helpers, window.MS_EASE, window.MS_PRO_FX);
      } catch (err) {
        customState.lastError = err.message;
      }
      return;
    }

    const combo = (state.hybridConfig && state.hybridConfig.combo) || "svg+canvas";
    drawBackground(ctx, w, h, pal, state.bgOpt);

    if (combo === "svg+canvas") {
      drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, true, state.bgOpt);
      renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, true, state.bgOpt, false);
    } else if (combo === "css+svg") {
      renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, true, state.bgOpt, false);
      renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, state.cssConfig, true, state.bgOpt, false);
    } else if (combo === "canvas+css") {
      drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, true, state.bgOpt);
      renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, state.cssConfig, true, state.bgOpt, false);
    } else if (combo === "svg+canvas+css") {
      drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, true, state.bgOpt);
      renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, true, state.bgOpt, false);
      renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, state.cssConfig, true, state.bgOpt, false);
    } else if (combo === "webgl+css") {
      renderWebGLEngine(ctx, w, h, tVal, progress, pal, style, seed, state.webglConfig, true, state.bgOpt, false, state.proFx, Boolean(state.isRendering));
      renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, state.cssConfig, true, state.bgOpt, false);
    }
  }

  // =======================================================================
  // 8. ENGINE F — ASSET MOTION BUILDER + HAPUS BG (+ KODE KUSTOM)
  // =======================================================================
  const DEMO_ROCKET_WHITE_BG = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
      <rect width="320" height="320" fill="#ffffff"/>
      <path d="M160 225 L135 288 L160 272 L185 288 Z" fill="#f97316"/>
      <path d="M160 228 L145 270 L160 260 L175 270 Z" fill="#facc15"/>
      <path d="M115 170 L78 218 L118 210 Z" fill="#ef4444"/>
      <path d="M205 170 L242 218 L202 210 Z" fill="#ef4444"/>
      <path d="M160 36 C205 78 215 150 198 222 L122 222 C105 150 115 78 160 36 Z" fill="#e2e8f0" stroke="#334155" stroke-width="5"/>
      <path d="M160 36 C178 54 189 76 196 98 L124 98 C131 76 142 54 160 36 Z" fill="#ef4444"/>
      <circle cx="160" cy="145" r="28" fill="#0ea5e9" stroke="#1e293b" stroke-width="8"/>
      <circle cx="151" cy="136" r="8" fill="#bae6fd"/>
      <rect x="130" y="218" width="60" height="14" rx="5" fill="#334155"/>
    </svg>`
  );

  const assetStore = { layers: [], selectedId: null, bgType: "gradient", bgValue: "#0f172a" };

  function sampleCornerColor(img) {
    try {
      const c = document.createElement("canvas"); c.width = 16; c.height = 16;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(img, 0, 0, 16, 16);
      const px = g.getImageData(1, 1, 1, 1).data;
      return px[3] < 20 ? "#ffffff" : rgbToHex(px[0], px[1], px[2]);
    } catch (e) { return "#ffffff"; }
  }

  function processLayerBgRemoval(layer) {
    if (!layer || !layer.img || !layer.bgRemove) { if (layer) layer.processedCanvas = null; return; }
    const rawW = layer.img.naturalWidth || 320, rawH = layer.img.naturalHeight || 320;
    const sc = Math.min(1, 1280 / Math.max(rawW, rawH));
    const w = Math.max(1, Math.round(rawW * sc)), h = Math.max(1, Math.round(rawH * sc));
    const off = layer.processedCanvas || document.createElement("canvas");
    off.width = w; off.height = h;
    const octx = off.getContext("2d", { willReadFrequently: true });
    octx.clearRect(0, 0, w, h); octx.drawImage(layer.img, 0, 0, w, h);

    const imgData = octx.getImageData(0, 0, w, h), data = imgData.data;
    const [kr, kg, kb] = hexToRgb(layer.bgKeyColor);
    const tol = layer.bgTolerance * 2.2, feather = layer.bgFeather * 1.8, maxD = tol + feather;

    if (layer.bgMode === "global") {
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] === 0) continue;
        const dist = Math.hypot(data[i] - kr, data[i + 1] - kg, data[i + 2] - kb);
        if (dist <= tol) data[i + 3] = 0;
        else if (feather > 0 && dist < maxD) data[i + 3] = Math.round(data[i + 3] * ((dist - tol) / feather));
      }
    } else {
      const total = w * h, visited = new Uint8Array(total), queue = new Int32Array(total);
      let head = 0, tail = 0;
      const seedPx = (idx) => {
        if (visited[idx]) return;
        const p = idx * 4, dist = Math.hypot(data[p] - kr, data[p + 1] - kg, data[p + 2] - kb);
        if (dist <= maxD || data[p + 3] < 10) { visited[idx] = 1; queue[tail++] = idx; }
      };
      for (let x = 0; x < w; x++) { seedPx(x); seedPx((h - 1) * w + x); }
      for (let y = 0; y < h; y++) { seedPx(y * w); seedPx(y * w + (w - 1)); }
      while (head < tail) {
        const idx = queue[head++], p = idx * 4;
        const dist = Math.hypot(data[p] - kr, data[p + 1] - kg, data[p + 2] - kb);
        if (dist <= tol || data[p + 3] < 10) {
          data[p + 3] = 0;
          const x = idx % w, y = (idx - x) / w;
          if (x > 0) seedPx(idx - 1); if (x < w - 1) seedPx(idx + 1);
          if (y > 0) seedPx(idx - w); if (y < h - 1) seedPx(idx + w);
        } else if (feather > 0 && dist < maxD) {
          data[p + 3] = Math.round(data[p + 3] * ((dist - tol) / feather));
        }
      }
    }
    octx.putImageData(imgData, 0, 0);
    layer.processedCanvas = off;
  }

  function addAssetLayer(name, imgObj, srcUrl, presets = {}) {
    const layer = {
      id: Date.now() + Math.floor(Math.random() * 10000),
      name, img: imgObj, src: srcUrl, visible: true,
      x: presets.x !== undefined ? presets.x : 50, y: presets.y !== undefined ? presets.y : 50,
      scale: presets.scale !== undefined ? presets.scale : 58, rotation: presets.rotation !== undefined ? presets.rotation : 0,
      opacity: presets.opacity !== undefined ? presets.opacity : 100,
      animIn: presets.animIn || "pop", inDur: presets.inDur !== undefined ? presets.inDur : 0.8,
      animMain: presets.animMain || "float", mainSpeed: presets.mainSpeed !== undefined ? presets.mainSpeed : 1,
      mainAmp: presets.mainAmp !== undefined ? presets.mainAmp : 50,
      animOut: presets.animOut || "fade", outDur: presets.outDur !== undefined ? presets.outDur : 0.7,
      bgRemove: Boolean(presets.bgRemove), bgMode: presets.bgMode || "edge",
      bgKeyColor: presets.bgKeyColor || sampleCornerColor(imgObj),
      bgTolerance: presets.bgTolerance !== undefined ? presets.bgTolerance : 28,
      bgFeather: presets.bgFeather !== undefined ? presets.bgFeather : 12,
      processedCanvas: null
    };
    if (layer.bgRemove) processLayerBgRemoval(layer);
    assetStore.layers.push(layer);
    assetStore.selectedId = layer.id;
    return layer;
  }

  function addDemoAssetLayer(onDone) {
    const img = new Image();
    img.onload = () => {
      const l = addAssetLayer("Roket (Latar Putih)", img, DEMO_ROCKET_WHITE_BG, {
        animIn: "slideUp", animMain: "float", animOut: "slideUp", bgKeyColor: "#ffffff"
      });
      if (onDone) onDone(l);
    };
    img.src = DEMO_ROCKET_WHITE_BG;
  }

  function drawAssetBg(ctx, w, h, pal) {
    if (assetStore.bgType === "gradient") {
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, pal.bg); bg.addColorStop(1, shadeHex(pal.bg, -12));
      ctx.fillStyle = bg;
    } else {
      ctx.fillStyle = assetStore.bgValue;
    }
    ctx.fillRect(0, 0, w, h);
  }

  function drawSingleAssetLayerDirect(ctx, w, h, layer, override) {
    if (!layer || !layer.img) return;
    const o = override || {};
    const source = (layer.bgRemove && layer.processedCanvas) ? layer.processedCanvas : layer.img;
    const iw = source.width || source.naturalWidth || 256, ih = source.height || source.naturalHeight || 256;
    const aspect = iw / ih, s = Math.min(w, h);
    const scalePct = o.scale !== undefined ? o.scale : layer.scale;
    const refSize = s * (scalePct / 100);
    const dw = aspect >= 1 ? refSize : refSize * aspect;
    const dh = aspect >= 1 ? refSize / aspect : refSize;
    const bx = ((o.x !== undefined ? o.x : layer.x) / 100) * w;
    const by = ((o.y !== undefined ? o.y : layer.y) / 100) * h;
    const rot = o.rotation !== undefined ? o.rotation : layer.rotation;
    const op = (o.opacity !== undefined ? o.opacity : layer.opacity) / 100;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, op));
    ctx.translate(bx, by);
    ctx.rotate((rot * Math.PI) / 180);
    ctx.drawImage(source, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  function drawAllAssetLayers(ctx, w, h, tVal, dur, progress) {
    const s = Math.min(w, h);
    for (let i = 0; i < assetStore.layers.length; i++) {
      const layer = assetStore.layers[i];
      if (!layer.visible || !layer.img) continue;
      const source = (layer.bgRemove && layer.processedCanvas) ? layer.processedCanvas : layer.img;
      const iw = source.width || source.naturalWidth || 256, ih = source.height || source.naturalHeight || 256;
      const aspect = iw / ih, refSize = s * (layer.scale / 100);
      const dw = aspect >= 1 ? refSize : refSize * aspect, dh = aspect >= 1 ? refSize / aspect : refSize;
      const bx = (layer.x / 100) * w, by = (layer.y / 100) * h;
      let dx = 0, dy = 0, sc = 1, rot = 0, op = layer.opacity / 100;

      const inDur = Math.min(layer.inDur, dur * 0.45);
      if (layer.animIn !== "none" && inDur > 0 && tVal < inDur) {
        const u = Math.max(0, Math.min(1, tVal / inDur)), e = easeOutCubic(u);
        if (layer.animIn === "fade") op *= e;
        else if (layer.animIn === "zoom") { sc *= (0.05 + 0.95 * e); op *= e; }
        else if (layer.animIn === "pop") {
          const c1 = 1.70158, c3 = c1 + 1;
          sc *= Math.max(0.05, 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2));
          op *= Math.min(1, u * 2.5);
        }
        else if (layer.animIn === "slideUp") { dy += (1 - e) * h * 0.55; op *= e; }
        else if (layer.animIn === "slideDown") { dy -= (1 - e) * h * 0.55; op *= e; }
        else if (layer.animIn === "slideLeft") { dx -= (1 - e) * w * 0.55; op *= e; }
        else if (layer.animIn === "slideRight") { dx += (1 - e) * w * 0.55; op *= e; }
      }

      const angle = progress * Math.PI * 2 * layer.mainSpeed, amp = layer.mainAmp / 50;
      if (layer.animMain === "float") dy += Math.sin(angle) * (s * 0.045 * amp);
      else if (layer.animMain === "sway") dx += Math.sin(angle) * (s * 0.055 * amp);
      else if (layer.animMain === "pulse") sc *= (1 + 0.08 * amp * Math.sin(angle));
      else if (layer.animMain === "swing") rot += Math.sin(angle) * (12 * amp);
      else if (layer.animMain === "bounce") dy -= Math.abs(Math.sin(angle)) * (s * 0.075 * amp);
      else if (layer.animMain === "spin") rot += progress * 360 * layer.mainSpeed;

      const outDur = Math.min(layer.outDur, dur * 0.45), rem = dur - tVal;
      if (layer.animOut !== "none" && outDur > 0 && rem < outDur) {
        const u = Math.max(0, Math.min(1, 1 - rem / outDur)), e = u * u * u;
        if (layer.animOut === "fade") op *= (1 - e);
        else if (layer.animOut === "zoom") { sc *= Math.max(0.02, 1 - e); op *= (1 - e); }
        else if (layer.animOut === "slideUp") { dy -= e * h * 0.55; op *= (1 - e); }
        else if (layer.animOut === "slideDown") { dy += e * h * 0.55; op *= (1 - e); }
        else if (layer.animOut === "slideLeft") { dx -= e * w * 0.55; op *= (1 - e); }
        else if (layer.animOut === "slideRight") { dx += e * w * 0.55; op *= (1 - e); }
      }

      ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, op));
      ctx.translate(bx + dx, by + dy); ctx.rotate(((layer.rotation + rot) * Math.PI) / 180); ctx.scale(sc, sc);
      ctx.drawImage(source, -dw / 2, -dh / 2, dw, dh); ctx.restore();
    }
  }

  function drawAssetFrame(ctx, w, h, tVal, dur, progress, pal, style, seed, useCustom) {
    if (useCustom && customState.assetFn) {
      const layerViews = assetStore.layers.map((l) => ({
        ...l,
        source: (l.bgRemove && l.processedCanvas) ? l.processedCanvas : l.img
      }));
      const helpers = {
        drawBg: () => drawAssetBg(ctx, w, h, pal),
        drawAllLayers: () => drawAllAssetLayers(ctx, w, h, tVal, dur, progress),
        drawLayer: (layer, override) => drawSingleAssetLayerDirect(ctx, w, h, layer, override)
      };
      try {
        customState.assetFn(ctx, w, h, tVal, progress, pal, style, CFG.createSeededRng(seed), layerViews, helpers, window.MS_EASE, window.MS_PRO_FX);
      } catch (err) {
        customState.lastError = err.message;
      }
      return;
    }

    drawAssetBg(ctx, w, h, pal);
    drawAllAssetLayers(ctx, w, h, tVal, dur, progress);
  }

  // =======================================================================
  // 9. MASTER FRAME ROUTER
  // =======================================================================
  function renderFrame(ctx, w, h, state) {
    const mode = state.mode || "canvas";
    const pal = state.palette || CFG.getPalette("cyber_blue");
    const style = state.style || CFG.getStyle("flat_vector");
    const seed = state.seed || 1337;
    const tVal = state.t || 0;
    const dur = state.dur || 6;
    const progress = state.progress || 0;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.shadowBlur = 0;

    if (mode === "asset") {
      drawAssetFrame(ctx, w, h, tVal, dur, progress, pal, style, seed, Boolean(state.useCustomCode));
    } else if (mode === "css") {
      renderCssMotionEngine(ctx, w, h, tVal, progress, pal, style, seed, state.cssConfig, false, state.bgOpt, Boolean(state.useCustomCode));
    } else if (mode === "webgl") {
      renderWebGLEngine(ctx, w, h, tVal, progress, pal, style, seed, state.webglConfig, false, state.bgOpt, Boolean(state.useCustomCode), state.proFx, Boolean(state.isRendering));
    } else if (mode === "hybrid") {
      renderHybridEngine(ctx, w, h, tVal, progress, pal, style, seed, state);
    } else if (mode === "svg") {
      const useCustom = Boolean(state.useCustomCode && (customState.svgFn || customState.svgRawMode));
      renderSvgToMaster(ctx, w, h, tVal, progress, pal, style, seed, false, state.bgOpt, useCustom);
    } else {
      if (state.useCustomCode && customState.canvasFn) {
        ctx.clearRect(0, 0, w, h);
        try {
          customState.canvasFn(ctx, w, h, tVal, progress, pal, style, CFG.createSeededRng(seed), window.MS_EASE, window.MS_PRO_FX);
        } catch (err) {
          customState.lastError = err.message;
        }
      } else {
        drawProceduralCanvas(ctx, w, h, progress, pal, style, seed, false, state.bgOpt);
      }
    }

    ctx.restore();
  }

  // === RENDER SVG ASYNC ANTI-CRASH (v7.4.1) ===
  function seededRng(seed) {
    let a = (Number(seed) || 12345) >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

    function isSameObj(a, b) {
    if (!a || !b) return false;
    if (a === b) return true;
    if (a.id && b.id) return a.id === b.id;
    if (a.name && b.name) return a.name === b.name;
    return a.bg === b.bg && a.primary === b.primary && a.secondary === b.secondary;
  }

  function resolvePaletteSafe(params) {
    const pObj = params || {};

    for (const k of Object.keys(pObj)) {
      const v = pObj[k];
      if (v && typeof v === "object" && typeof v.bg === "string" && typeof v.primary === "string") {
        return v;
      }
    }

    const hasGetPal = Boolean(CFG && typeof CFG.getPalette === "function");
    let defaultPal = null;
    if (hasGetPal) {
      try { defaultPal = CFG.getPalette("__unknown_pal__"); } catch (e) {}
    }

    function tryMatchPal(val) {
      if (typeof val !== "string" && typeof val !== "number") return null;
      if (val === "") return null;
      if (hasGetPal) {
        try {
          const hit = CFG.getPalette(val);
          if (hit && (!defaultPal || !isSameObj(hit, defaultPal))) return hit;
        } catch (e) {}
      }
      return null;
    }

    for (const k of Object.keys(pObj)) {
      const hit = tryMatchPal(pObj[k]);
      if (hit) return hit;
    }

    const studioBox = document.getElementById("tabStudio") || document;
    const studioSelects = studioBox.querySelectorAll("select");
    for (let i = 0; i < studioSelects.length; i++) {
      const sel = studioSelects[i];
      if (!sel || sel.id === "pPalette") continue;
      if (sel.closest && sel.closest("#tabPrompt")) continue;
      const hit = tryMatchPal(sel.value);
      if (hit) return hit;
    }

    const allSelects = document.querySelectorAll("select");
    for (let i = 0; i < allSelects.length; i++) {
      const sel = allSelects[i];
      if (!sel || sel.id === "pPalette") continue;
      if (sel.closest && sel.closest("#tabPrompt")) continue;
      const hit = tryMatchPal(sel.value);
      if (hit) return hit;
    }

    return defaultPal || { bg: "#0f172a", primary: "#38bdf8", secondary: "#818cf8", accent: "#f472b6", support: "#fbbf24" };
  }

  function resolveStyleSafe(params) {
    const pObj = params || {};

    for (const k of Object.keys(pObj)) {
      const v = pObj[k];
      if (v && typeof v === "object" && typeof v.name === "string" && typeof v.traits === "string") {
        return v;
      }
    }

    const hasGetStyle = Boolean(CFG && typeof CFG.getStyle === "function");
    let defaultSt = null;
    if (hasGetStyle) {
      try { defaultSt = CFG.getStyle("__unknown_style__"); } catch (e) {}
    }

    function tryMatchStyle(val) {
      if (typeof val !== "string" && typeof val !== "number") return null;
      if (val === "") return null;
      if (hasGetStyle) {
        try {
          const hit = CFG.getStyle(val);
          if (hit && (!defaultSt || !isSameObj(hit, defaultSt))) return hit;
        } catch (e) {}
      }
      return null;
    }

    for (const k of Object.keys(pObj)) {
      const hit = tryMatchStyle(pObj[k]);
      if (hit) return hit;
    }

    const studioBox = document.getElementById("tabStudio") || document;
    const studioSelects = studioBox.querySelectorAll("select");
    for (let i = 0; i < studioSelects.length; i++) {
      const sel = studioSelects[i];
      if (!sel || sel.id === "pStyle") continue;
      if (sel.closest && sel.closest("#tabPrompt")) continue;
      const hit = tryMatchStyle(sel.value);
      if (hit) return hit;
    }

    return defaultSt || { name: "Flat Vector" };
  }

  async function renderSvgFrameAsync(ctx, w, h, params) {
    const pal = resolvePaletteSafe(params);
    const st = resolveStyleSafe(params);

    if (customState.svgRawMode && customState.svgRawImg) {
      ctx.clearRect(0, 0, w, h);
      drawBackground(ctx, w, h, pal, params.bgOpt);
      ctx.drawImage(customState.svgRawImg, 0, 0, w, h);
      return;
    }

    const customFlag = [
      params.useCustomCode,
      params.useCustom,
      params.customMode,
      params.isCustom,
      params.custom
    ].find((v) => typeof v === "boolean");
    let isCustomOn = (customFlag !== undefined) ? customFlag : null;
    if (isCustomOn === null) {
      const cb = document.querySelector('input[type="checkbox"][id*="custom" i]');
      isCustomOn = cb ? cb.checked : Boolean(customState.svgFn);
    }

    if (isCustomOn && customState.svgFn) {
      const rng = seededRng(params.seed || 1000);
      const rawSvg = customState.svgFn(w, h, params.t, params.progress, pal, st, rng, window.MS_EASE, window.MS_PRO_FX);
      const svgStr = normalizeSvgString(rawSvg, w, h);
      const blob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);

      try {
        const img = new Image();
        await new Promise((resolve, reject) => {
          img.onload = resolve;
          img.onerror = reject;
          img.src = url;
        });
        if (img.decode) {
          try { await img.decode(); } catch (e) {}
        }

        ctx.clearRect(0, 0, w, h);
        drawBackground(ctx, w, h, pal, params.bgOpt);
        ctx.drawImage(img, 0, 0, w, h);
      } finally {
        setTimeout(() => URL.revokeObjectURL(url), 120);
      }
      return;
    }

    ctx.clearRect(0, 0, w, h);
    renderFrame(ctx, w, h, params);
  }
  
    return {
    renderFrame,
    compileCustomCode,
    clearCustomCode,
    resetSvgState,renderSvgFrameAsync,
    getSampleCode,
    cleanCodeFromAI,
    getLastError: () => customState.lastError,
    clearLastError: () => { customState.lastError = ""; },
    isWebGLActive: () => glState.usingThree,
    asset: {
      store: assetStore,
      addLayer: addAssetLayer,
      addDemoLayer: addDemoAssetLayer,
      processBgRemoval: processLayerBgRemoval,
      sampleCornerColor,
      getSelected: () => assetStore.layers.find((l) => l.id === assetStore.selectedId) || null
    }
  };
})();
