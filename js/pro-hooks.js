/* ============================================================================
 * Motion Studio v8.0 — Auto Pro Hooks, Blending Compositor & Control Panel
 * File: js/pro-hooks.js (Tahap 2 — Plug & Play, Tanpa Edit engines.js/renderer.js)
 * Membutuhkan: js/pro-fx.js dimuat lebih dulu di index.html
 * ============================================================================ */
(function (global) {
  "use strict";

  if (global.__MS_PRO_HOOKS_INSTALLED__) return;
  global.__MS_PRO_HOOKS_INSTALLED__ = true;

  const STORAGE_KEY = "ms_pro_fx_v8_settings";
  const DEFAULT_CFG = {
    enabled: true,
    bloomEnabled: true,
    bloomStrength: 0.32,
    proWebGL: true,
    rimIntensity: 0.9,
    vignetteEnabled: true,
    vignetteStrength: 0.22,
    antiNoiseLock: true,
    cameraBreath: false
  };

  function loadCfg() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, DEFAULT_CFG);
      return Object.assign({}, DEFAULT_CFG, JSON.parse(raw));
    } catch (e) {
      return Object.assign({}, DEFAULT_CFG);
    }
  }

  function saveCfg(cfg) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
    } catch (e) {}
  }

  const cfg = loadCfg();

  function syncSettingsToProFX() {
    if (global.MS_PRO_FX && global.MS_PRO_FX.settings) {
      Object.assign(global.MS_PRO_FX.settings, cfg);
    }
  }
  syncSettingsToProFX();

  // --------------------------------------------------------------------------
  // 1. AUTO-DETECT GREEN SCREEN (Agar Chroma Key Tidak Rusak Oleh Vignette/Bloom)
  // --------------------------------------------------------------------------
  let _probeCanvas = null;
  let _probeCtx = null;

  function isLikelyGreenScreen(sourceCanvas) {
    try {
      if (!_probeCanvas) {
        _probeCanvas = document.createElement("canvas");
        _probeCanvas.width = 4;
        _probeCanvas.height = 4;
        _probeCtx = _probeCanvas.getContext("2d", { willReadFrequently: true });
      }
      _probeCtx.clearRect(0, 0, 4, 4);
      _probeCtx.drawImage(sourceCanvas, 0, 0, 4, 4);
      const data = _probeCtx.getImageData(0, 0, 4, 4).data;
      const corners = [0, 3, 12, 15];
      let greenHits = 0;
      for (let i = 0; i < corners.length; i++) {
        const off = corners[i] * 4;
        const r = data[off];
        const g = data[off + 1];
        const b = data[off + 2];
        const a = data[off + 3];
        if (a > 230 && g > 195 && r < 95 && b < 95) {
          greenHits++;
        }
      }
      return greenHits >= 3;
    } catch (e) {
      return false;
    }
  }

  // --------------------------------------------------------------------------
  // 2. PRO COMPOSITOR UNTUK EXPORT MP4 (WebCodecs VideoFrame Hook)
  //    Bekerja otomatis untuk SEMUA mode: Canvas 2D, SVG, WebGL, Hybrid, CSS
  // --------------------------------------------------------------------------
  let _compCanvas = null;
  let _compCtx = null;
  let _exportFrameCount = 0;

  function getCompositor(w, h) {
    if (!_compCanvas) {
      _compCanvas = document.createElement("canvas");
      _compCtx = _compCanvas.getContext("2d");
    }
    if (_compCanvas.width !== w || _compCanvas.height !== h) {
      _compCanvas.width = w;
      _compCanvas.height = h;
    }
    return { canvas: _compCanvas, ctx: _compCtx };
  }

  function processFrameForExport(source) {
    const FX = global.MS_PRO_FX;
    if (!FX || !cfg.enabled) return source;
    const isCanvasLike =
      source &&
      typeof source.width === "number" &&
      typeof source.height === "number" &&
      source.width >= 64 &&
      source.height >= 64 &&
      (source instanceof HTMLCanvasElement ||
        (typeof OffscreenCanvas !== "undefined" && source instanceof OffscreenCanvas));

    if (!isCanvasLike) return source;

    const needAny =
      cfg.antiNoiseLock ||
      (cfg.bloomEnabled && cfg.bloomStrength > 0.01) ||
      (cfg.vignetteEnabled && cfg.vignetteStrength > 0.01);

    if (!needAny) return source;

    try {
      const w = source.width;
      const h = source.height;
      const comp = getCompositor(w, h);
      const ctx = comp.ctx;

      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;

      if (cfg.antiNoiseLock) {
        FX.canvas.ensureCleanBackdrop(ctx, w, h, "#060a14", "#0c1324");
      } else {
        ctx.clearRect(0, 0, w, h);
      }

      ctx.drawImage(source, 0, 0, w, h);

      const greenScreen = isLikelyGreenScreen(source);

      if (!greenScreen) {
        if (cfg.bloomEnabled && cfg.bloomStrength > 0.01) {
          FX.canvas.applySoftBloom(ctx, comp.canvas, {
            strength: cfg.bloomStrength,
            blur: Math.max(6, Math.round(w * 0.006)),
            scale: 0.25,
            blend: "screen"
          });
        }

        if (cfg.vignetteEnabled && cfg.vignetteStrength > 0.01) {
          FX.canvas.drawCinematicVignette(ctx, w, h, cfg.vignetteStrength);
        }
      }

      ctx.restore();
      _exportFrameCount++;
      return comp.canvas;
    } catch (err) {
      return source;
    }
  }

  function installVideoFrameHook() {
    if (
      global.__MS_VF_HOOKED__ ||
      typeof global.VideoFrame !== "function" ||
      typeof Proxy !== "function"
    ) {
      return;
    }
    try {
      const OrigVideoFrame = global.VideoFrame;
      global.VideoFrame = new Proxy(OrigVideoFrame, {
        construct(target, args, newTarget) {
          if (args && args.length > 0 && cfg.enabled) {
            const processed = processFrameForExport(args[0]);
            if (processed !== args[0]) {
              const nextArgs = Array.prototype.slice.call(args);
              nextArgs[0] = processed;
              return Reflect.construct(target, nextArgs, newTarget);
            }
          }
          return Reflect.construct(target, args, newTarget);
        }
      });
      global.__MS_VF_HOOKED__ = true;
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 3. AUTO WEBGL / THREE.JS STUDIO UPGRADE (Tone Mapping + Rim Light + Camera)
  // --------------------------------------------------------------------------
  const trackedRenderers = new Set();
  const trackedScenes = new Set();

  function applyThreeConfigToRenderer(renderer) {
    const THREE = global.THREE;
    if (!renderer || !THREE) return;
    try {
      if (cfg.enabled && cfg.proWebGL) {
        if ("ACESFilmicToneMapping" in THREE) {
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = 1.12;
        }
        if ("SRGBColorSpace" in THREE && "outputColorSpace" in renderer) {
          renderer.outputColorSpace = THREE.SRGBColorSpace;
        }
        if (renderer.shadowMap) {
          renderer.shadowMap.enabled = true;
          if ("PCFSoftShadowMap" in THREE) {
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          }
        }
      } else {
        if ("NoToneMapping" in THREE) {
          renderer.toneMapping = THREE.NoToneMapping;
          renderer.toneMappingExposure = 1.0;
        }
      }
    } catch (e) {}
  }

  function applyThreeLightsToScene(scene) {
    const THREE = global.THREE;
    if (!scene || !THREE) return;
    try {
      let boost = scene.getObjectByName("MS_ProRimBoost");
      if (!boost) {
        if (scene.getObjectByName("MS_ProStudioLights")) return;
        boost = new THREE.Group();
        boost.name = "MS_ProRimBoost";

        const rim = new THREE.DirectionalLight(0x7dd3fc, cfg.rimIntensity);
        rim.position.set(-4, 6, -8);
        rim.name = "MS_ProRimDir";

        const warmRim = new THREE.DirectionalLight(0xfde68a, cfg.rimIntensity * 0.45);
        warmRim.position.set(6, 5, -6);
        warmRim.name = "MS_ProWarmRimDir";

        const fill = new THREE.HemisphereLight(0xe0f2fe, 0x0f172a, 0.35);
        fill.name = "MS_ProSoftHemi";

        boost.add(rim);
        boost.add(warmRim);
        boost.add(fill);
        scene.add(boost);
      }

      const active = !!(cfg.enabled && cfg.proWebGL);
      boost.visible = active;
      if (active) {
        const rim = boost.getObjectByName("MS_ProRimDir");
        const warmRim = boost.getObjectByName("MS_ProWarmRimDir");
        if (rim) rim.intensity = cfg.rimIntensity;
        if (warmRim) warmRim.intensity = cfg.rimIntensity * 0.45;
      }
    } catch (e) {}
  }

  function installThreeHook() {
    const THREE = global.THREE;
    if (!THREE || !THREE.WebGLRenderer || !THREE.WebGLRenderer.prototype) return false;
    if (THREE.WebGLRenderer.prototype.__msProRenderWrapped) return true;

    const origRender = THREE.WebGLRenderer.prototype.render;
    THREE.WebGLRenderer.prototype.render = function (scene, camera) {
      let savedCamPos = null;
      try {
        trackedRenderers.add(this);
        if (scene) trackedScenes.add(scene);

        if (this.__msProLastState !== (cfg.enabled + ":" + cfg.proWebGL)) {
          applyThreeConfigToRenderer(this);
          this.__msProLastState = cfg.enabled + ":" + cfg.proWebGL;
        }
        if (scene) {
          applyThreeLightsToScene(scene);
        }

        if (cfg.enabled && cfg.cameraBreath && camera && camera.position) {
          savedCamPos = {
            x: camera.position.x,
            y: camera.position.y,
            z: camera.position.z
          };
          const phase = (performance.now() * 0.001) % 8;
          const p = phase / 8;
          const tau = Math.PI * 2;
          camera.position.x += Math.sin(p * tau) * 0.16;
          camera.position.y += Math.sin(p * tau * 2) * 0.08;
        }
      } catch (e) {}

      const result = origRender.apply(this, arguments);

      if (savedCamPos && camera && camera.position) {
        camera.position.set(savedCamPos.x, savedCamPos.y, savedCamPos.z);
      }
      return result;
    };

    THREE.WebGLRenderer.prototype.__msProRenderWrapped = true;
    return true;
  }

  // --------------------------------------------------------------------------
  // 4. PREVIEW VISUAL FEEDBACK (SVG Glow Defs + Live Preview Subtle Polish)
  // --------------------------------------------------------------------------
  function updateLivePreviewPolish() {
    try {
      if (global.MS_PRO_FX && global.MS_PRO_FX.svg) {
        const svgs = document.querySelectorAll("svg");
        for (let i = 0; i < svgs.length; i++) {
          if (svgs[i].clientWidth > 120) {
            global.MS_PRO_FX.svg.injectGlowDefs(svgs[i]);
          }
        }
      }

      trackedRenderers.forEach((r) => {
        r.__msProLastState = "";
        applyThreeConfigToRenderer(r);
      });
      trackedScenes.forEach((s) => applyThreeLightsToScene(s));

      const canvases = document.querySelectorAll("canvas");
      for (let i = 0; i < canvases.length; i++) {
        const c = canvases[i];
        if (c.width < 200 && c.clientWidth < 200) continue;
        if (cfg.enabled && cfg.bloomEnabled && cfg.bloomStrength > 0.05) {
          const boost = (1 + cfg.bloomStrength * 0.14).toFixed(2);
          const sat = (1 + cfg.bloomStrength * 0.22).toFixed(2);
          c.style.filter = `contrast(${boost}) saturate(${sat})`;
        } else {
          c.style.filter = "";
        }
      }
    } catch (e) {}
  }

  // --------------------------------------------------------------------------
  // 5. PANEL KONTROL MENGAMBANG "✨ Pro FX v8" (Bisa ON/OFF Kapan Saja)
  // --------------------------------------------------------------------------
  function injectProUI() {
    if (document.getElementById("msProFxFab")) return;

    const style = document.createElement("style");
    style.id = "msProFxStyle";
    style.textContent = `
      #msProFxFab {
        position: fixed;
        right: 14px;
        bottom: 14px;
        z-index: 99990;
        background: linear-gradient(135deg, #0284c7, #6366f1);
        color: #fff;
        border: 1px solid rgba(255,255,255,0.28);
        border-radius: 999px;
        padding: 9px 14px;
        font: 700 13px/1 system-ui, -apple-system, sans-serif;
        box-shadow: 0 8px 24px rgba(2, 132, 199, 0.45);
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 6px;
        user-select: none;
      }
      #msProFxFab.ms-off {
        background: #334155;
        box-shadow: 0 4px 12px rgba(0,0,0,0.35);
        opacity: 0.85;
      }
      #msProFxPanel {
        position: fixed;
        right: 14px;
        bottom: 60px;
        width: min(320px, calc(100vw - 28px));
        z-index: 99991;
        background: rgba(15, 23, 42, 0.96);
        backdrop-filter: blur(12px);
        color: #f1f5f9;
        border: 1px solid rgba(148, 163, 184, 0.28);
        border-radius: 16px;
        padding: 14px;
        font-family: system-ui, -apple-system, sans-serif;
        box-shadow: 0 16px 40px rgba(0, 0, 0, 0.6);
        display: none;
      }
      #msProFxPanel.open { display: block; }
      .msp-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 10px;
      }
      .msp-title { font-size: 14px; font-weight: 800; color: #38bdf8; }
      .msp-close {
        background: transparent;
        border: none;
        color: #94a3b8;
        font-size: 18px;
        cursor: pointer;
        padding: 2px 6px;
      }
      .msp-presets {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 6px;
        margin-bottom: 10px;
      }
      .msp-pbtn {
        background: #1e293b;
        color: #e2e8f0;
        border: 1px solid #334155;
        border-radius: 8px;
        padding: 6px 8px;
        font-size: 11px;
        font-weight: 700;
        cursor: pointer;
      }
      .msp-pbtn:active { transform: scale(0.97); }
      .msp-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 6px 0;
        border-top: 1px solid rgba(148, 163, 184, 0.12);
        font-size: 12px;
      }
      .msp-row label { display: flex; align-items: center; gap: 8px; cursor: pointer; }
      .msp-slider-wrap { padding: 2px 0 6px; }
      .msp-slider-wrap input[type="range"] { width: 100%; accent-color: #38bdf8; }
      .msp-foot {
        margin-top: 8px;
        padding-top: 8px;
        border-top: 1px solid rgba(148, 163, 184, 0.16);
        font-size: 11px;
        color: #94a3b8;
        line-height: 1.4;
      }
    `;
    document.head.appendChild(style);

    const fab = document.createElement("button");
    fab.id = "msProFxFab";
    fab.type = "button";

    const panel = document.createElement("div");
    panel.id = "msProFxPanel";
    panel.innerHTML = `
      <div class="msp-head">
        <span class="msp-title">✨ Pro FX v8.0 (Auto Blending)</span>
        <button type="button" class="msp-close" id="mspCloseBtn">✕</button>
      </div>
      <div class="msp-presets">
        <button type="button" class="msp-pbtn" data-preset="cinematic">🎬 Cinematic Glow</button>
        <button type="button" class="msp-pbtn" data-preset="clay3d">🧊 3D Clay Soft</button>
        <button type="button" class="msp-pbtn" data-preset="corporate">📊 Clean Corporate</button>
        <button type="button" class="msp-pbtn" data-preset="off">⏹ Matikan (Asli)</button>
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspEnabled"> <b>Aktifkan Pro FX v8.0</b></label>
        <span id="mspBadge" style="font-size:11px;color:#4ade80;">ON</span>
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspBloom"> Soft Bloom / Glow (MP4)</label>
        <span id="mspBloomVal">32%</span>
      </div>
      <div class="msp-slider-wrap">
        <input type="range" id="mspBloomRange" min="0" max="65" step="1" />
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspWebGL"> 3D Rim Light &amp; ACES Filmic</label>
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspVignette"> Cinematic Vignette</label>
        <span id="mspVigVal">22%</span>
      </div>
      <div class="msp-slider-wrap">
        <input type="range" id="mspVigRange" min="0" max="45" step="1" />
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspAntiNoise"> Anti-Noise Backdrop MP4</label>
      </div>
      <div class="msp-row">
        <label><input type="checkbox" id="mspBreath"> Camera Breathing 3D (Opsional)</label>
      </div>
      <div class="msp-foot" id="mspStatus">
        Otomatis aktif saat Render MP4 &amp; pratinjau 3D. Green Screen otomatis aman.
      </div>
    `;

    document.body.appendChild(fab);
    document.body.appendChild(panel);

    const elEnabled = document.getElementById("mspEnabled");
    const elBadge = document.getElementById("mspBadge");
    const elBloom = document.getElementById("mspBloom");
    const elBloomRange = document.getElementById("mspBloomRange");
    const elBloomVal = document.getElementById("mspBloomVal");
    const elWebGL = document.getElementById("mspWebGL");
    const elVig = document.getElementById("mspVignette");
    const elVigRange = document.getElementById("mspVigRange");
    const elVigVal = document.getElementById("mspVigVal");
    const elAntiNoise = document.getElementById("mspAntiNoise");
    const elBreath = document.getElementById("mspBreath");

    function refreshUI() {
      elEnabled.checked = !!cfg.enabled;
      elBadge.textContent = cfg.enabled ? "ON" : "OFF";
      elBadge.style.color = cfg.enabled ? "#4ade80" : "#f87171";
      fab.textContent = cfg.enabled ? "✨ Pro FX v8" : "Pro FX (OFF)";
      fab.classList.toggle("ms-off", !cfg.enabled);

      elBloom.checked = !!cfg.bloomEnabled;
      const bPct = Math.round(cfg.bloomStrength * 100);
      elBloomRange.value = String(bPct);
      elBloomVal.textContent = bPct + "%";

      elWebGL.checked = !!cfg.proWebGL;

      elVig.checked = !!cfg.vignetteEnabled;
      const vPct = Math.round(cfg.vignetteStrength * 100);
      elVigRange.value = String(vPct);
      elVigVal.textContent = vPct + "%";

      elAntiNoise.checked = !!cfg.antiNoiseLock;
      elBreath.checked = !!cfg.cameraBreath;

      syncSettingsToProFX();
      saveCfg(cfg);
      updateLivePreviewPolish();
    }

    fab.addEventListener("click", () => panel.classList.toggle("open"));
    document.getElementById("mspCloseBtn").addEventListener("click", () => panel.classList.remove("open"));

    elEnabled.addEventListener("change", () => { cfg.enabled = elEnabled.checked; refreshUI(); });
    elBloom.addEventListener("change", () => { cfg.bloomEnabled = elBloom.checked; refreshUI(); });
    elBloomRange.addEventListener("input", () => {
      cfg.bloomStrength = Number(elBloomRange.value) / 100;
      cfg.bloomEnabled = cfg.bloomStrength > 0;
      refreshUI();
    });
    elWebGL.addEventListener("change", () => { cfg.proWebGL = elWebGL.checked; refreshUI(); });
    elVig.addEventListener("change", () => { cfg.vignetteEnabled = elVig.checked; refreshUI(); });
    elVigRange.addEventListener("input", () => {
      cfg.vignetteStrength = Number(elVigRange.value) / 100;
      cfg.vignetteEnabled = cfg.vignetteStrength > 0;
      refreshUI();
    });
    elAntiNoise.addEventListener("change", () => { cfg.antiNoiseLock = elAntiNoise.checked; refreshUI(); });
    elBreath.addEventListener("change", () => { cfg.cameraBreath = elBreath.checked; refreshUI(); });

    const presets = {
      cinematic: { enabled: true, bloomEnabled: true, bloomStrength: 0.38, proWebGL: true, rimIntensity: 1.1, vignetteEnabled: true, vignetteStrength: 0.28, antiNoiseLock: true },
      clay3d:    { enabled: true, bloomEnabled: true, bloomStrength: 0.22, proWebGL: true, rimIntensity: 0.85, vignetteEnabled: true, vignetteStrength: 0.14, antiNoiseLock: true },
      corporate: { enabled: true, bloomEnabled: false, bloomStrength: 0.0, proWebGL: true, rimIntensity: 0.65, vignetteEnabled: false, vignetteStrength: 0.0, antiNoiseLock: true },
      off:       { enabled: false }
    };

    panel.querySelectorAll(".msp-pbtn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = presets[btn.getAttribute("data-preset")];
        if (p) {
          Object.assign(cfg, p);
          refreshUI();
        }
      });
    });

    refreshUI();
  }

  // --------------------------------------------------------------------------
  // 6. INISIALISASI AMAN
  // --------------------------------------------------------------------------
  function boot() {
    installVideoFrameHook();
    installThreeHook();
    if (document.body) {
      injectProUI();
    }
    setTimeout(() => {
      installThreeHook();
      updateLivePreviewPolish();
    }, 800);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
  global.addEventListener("load", () => {
    installVideoFrameHook();
    installThreeHook();
    injectProUI();
    updateLivePreviewPolish();
  });

  global.MS_PRO_HOOKS = {
    version: "8.0.0-stage2",
    getConfig: () => Object.assign({}, cfg),
    getExportedFramesCount: () => _exportFrameCount
  };

  try {
    console.log("[Motion Studio] Pro Hooks v8.0 (Tahap 2) aktif.");
  } catch (e) {}
})(window);
