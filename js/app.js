// =========================================================================
// MOTION STUDIO v8.0 — INTEGRATED PRO CINEMATIC APPLICATION CONTROLLER
// Custom AI Code Enabled for ALL 6 Modes + Updated Multi-Engine Prompt AI
// =========================================================================

(function () {
  const CFG = window.MS_CONFIG;
  const ENG = window.MS_ENGINES;
  const TRD = window.MS_TRENDS;
  const RND = window.MS_RENDERER;

  const KEY_AUTO = "ms_v7_autosave";
  const KEY_PROJ = "ms_v2_projects";
  const $ = (id) => document.getElementById(id);

  // REFERENSI ELEMEN UTAMA
  const canvas = $("studioCanvas");
  const statusBadge = $("statusBadge");
  const modePill = $("modePill");
  const stylePill = $("stylePill");
  const dragHint = $("dragHint");
  const timeDisplay = $("timeDisplay");
  const btnPlayPause = $("btnPlayPause");
  const btnRestart = $("btnRestart");
  const btnRandomSeedQuick = $("btnRandomSeedQuick");
  const toastEl = $("toast");

  const modeBtns = {
    canvas: $("btnModeCanvas"), svg: $("btnModeSvg"), css: $("btnModeCss"),
    webgl: $("btnModeWebgl"), hybrid: $("btnModeHybrid"), asset: $("btnModeAsset")
  };
  const creativeControlsWrap = $("creativeControlsWrap");
  const optCategory = $("optCategory"), optStyle = $("optStyle"), optPalette = $("optPalette");
  const paletteStrip = $("paletteStrip"), styleTraitsHint = $("styleTraitsHint");

  const codeControlsWrap = $("codeControlsWrap");
  const chkUseCustomCode = $("chkUseCustomCode");
  const customCodeAreaWrap = $("customCodeAreaWrap");
  const codeInput = $("codeInput"), errorBox = $("errorBox"), modeHint = $("modeHint");

  const cssControlsWrap = $("cssControlsWrap");
  const cssPreset = $("cssPreset"), cssTitle = $("cssTitle"), cssSubtitle = $("cssSubtitle"), cssBadge = $("cssBadge");

  const webglControlsWrap = $("webglControlsWrap");
  const webglPreset = $("webglPreset"), webglWireframe = $("webglWireframe"), webglEngineStatus = $("webglEngineStatus");

  const hybridControlsWrap = $("hybridControlsWrap"), hybridCombo = $("hybridCombo");

  const assetBuilderWrap = $("assetBuilderWrap");
  const assetFileInput = $("assetFileInput"), assetBgColor = $("assetBgColor");
  const assetLayerList = $("assetLayerList"), layerCountBadge = $("layerCountBadge");
  const assetInspector = $("assetInspector"), inspectorTitle = $("inspectorTitle");

  const inpBgRemove = $("inpBgRemove"), bgRemoveControls = $("bgRemoveControls");
  const inpBgMode = $("inpBgMode"), inpBgKeyColor = $("inpBgKeyColor");
  const inpBgTol = $("inpBgTol"), valBgTol = $("valBgTol");
  const inpBgFeather = $("inpBgFeather"), valBgFeather = $("valBgFeather");

  const projectNameInput = $("projectNameInput"), projectList = $("projectList"), importJsonInput = $("importJsonInput");

  const todayDateLabel = $("todayDateLabel"), dataStatusPill = $("dataStatusPill");
  const lastCheckedLabel = $("lastCheckedLabel"), sourceStatusGrid = $("sourceStatusGrid");
  const optTrendPeriod = $("optTrendPeriod"), btnRefreshResearch = $("btnRefreshResearch");
  const trendSearchInput = $("trendSearchInput"), markedCountLabel = $("markedCountLabel"), trendList = $("trendList");
  const customTitleInp = $("customTitleInp"), customKwInp = $("customKwInp"), customCatInp = $("customCatInp");

  const pEngine = $("pEngine"), pCategory = $("pCategory"), pStyle = $("pStyle");
  const pPalette = $("pPalette"), pTheme = $("pTheme"), pExtra = $("pExtra"), promptOutput = $("promptOutput");
  const pSubTheme = $("pSubTheme");
  const pRefStyle = $("pRefStyle");
  const pBgStyle = $("pBgStyle");

  const SUB_THEMES = {
    abstract_bg: ["Luxury Golden Silk Waves", "Liquid 3D Morphing Glass", "Dark Glassmorphism Cards Flow", "Neon Cyberpunk Horizon Grid", "Soft Bokeh Depth Particles", "Geometric Sacred Mandala Loop"],
    business_infographics: ["Dark Glass KPI Dashboard UI", "Rising Corporate Revenue Bars", "AI Agent Workflow Automation", "Startup Pitch Analytics Cards", "Global Team Network Nodes", "Real-Time Financial Telemetry"],
    tech_ai: ["AI Chip & Circuit Data Pulse", "Glowing Neural Network Core", "AI Agent Glass UI Workflow", "Cybersecurity Hologram Shield", "Quantum Processor Orbit", "Cloud Data Center Server Matrix"],
    nature_env: ["Isometric Eco-Island Solar & Wind", "Renewable Green Energy Valley", "Botanical Forest Sunbeams Bokeh", "Smart Water Conservation Drop", "Ocean Silky Gradient Waves", "Northern Lights Night Camping"],
    space_astronomy: ["Cinematic Eclipse Planet & Gold Rings", "Deep Space Nebula & Starfield", "Orbiting Satellite Telemetry Globe", "Gravity Lens & Cosmic Dust", "Futuristic Galaxy Spiral Core"],
    titles_typo: ["Opal Style Glass Title Card", "Broadcast News Lower Third", "Bold Editorial Split Headline", "Minimalist Social CTA Pill Buttons", "Luxury Gold Event Opener"],
    motion_overlays: ["Luxury Gold Bokeh Dust Drift", "Anamorphic Lens Flare & Rays", "Floating Rose Petals & Sparkles", "Hand-Drawn Doodle Motion Accents", "Neon Pulse Transition Frame"],
    seasonal_cultural: ["Ramadan Kareem Golden Fanous Lanterns", "Eid Mubarak Miniature Clay Mosque", "Chinese Lunar New Year Red Lanterns", "Happy Holi Color Powder Burst", "Christmas Cozy Winter Snowfall", "Valentine 3D Clay Love Letter", "Easter Bunny & Pastel Eggs Diorama"],
    education_science: ["Futuristic Digital E-Learning Dashboard", "3D Atom & Molecular Orbit", "Interactive Online Classroom Vector", "Isometric Science Lab & Microscope", "Smart Digital Library & Study Desk"],
    medical_health: ["3D Rotating DNA Double Helix & Plexus", "Minimalist Glowing ECG Heartbeat Shield", "3D Clay Medical First Aid Kit", "Biotech Cellular Immunity Pulse", "Telemedicine Health App Interface"],
    architecture_const: ["Dense Isometric Smart Eco-City Traffic", "Pastel 3D Clay Smart Home IoT", "Night City Skyline Glowing Windows", "Isometric Urban Construction Progress", "Architectural Blueprint Draw-In"],
    food_beverage: ["3D Clay Steaming Coffee Mug & Beans", "Healthy 3D Clay Salad Bowl Drop", "Hand-Drawn Ramadan Iftar Meal", "Cozy Cafe Minimalist Menu Loop", "Organic Farm-to-Table Icons"],
    finance_economy: ["3D Clay Golden Piggy Bank & Coins", "Dark Gold Stock Candlestick HUD", "Fintech Contactless Payment Flow", "Crypto & Blockchain Ledger Nodes", "Wealth Growth Rising Coins Arrow"],
    transport_industry: ["3D Clay Electric Car EV Charging", "Isometric Cross-Border Logistics Hub", "Smart Delivery Package Tracking", "High-Speed Train Mountain Bridge", "Automated Smart Factory Conveyor"],
    social_marketing: ["3D Clay E-Commerce Shopping Bag Promo", "Bouncy Social Media Like & Bell Pop-Up", "VIP Loyalty Rewards Crown & Gift", "5-Star Customer Review Dashboard", "Creator Subscribe & Follow Overlay"]
  };

  function refreshSubThemes() {
    if (!pSubTheme) return;
    const catId = pCategory.value;
    const list = SUB_THEMES[catId] || [
      "Cinematic Hero Scene", "Isometric 3D Illustration", "Flat Vector Infographic",
      "Minimal Line Art Draw-In", "Lo-Fi Atmospheric Loop", "Abstract Motion Background"
    ];
    pSubTheme.innerHTML = "";
    list.forEach((name) => {
    const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      pSubTheme.appendChild(opt);
    });
  }

  const optResPreset = $("optResPreset"), optDuration = $("optDuration"), optFps = $("optFps");
  const optPreviewQual = $("optPreviewQual"), optSpeed = $("optSpeed"), valSpeed = $("valSpeed");
  const optSeed = $("optSeed"), optSeamless = $("optSeamless");
  const optBgMode = $("optBgMode"), optBgColor = $("optBgColor");
  const optBitrate = $("optBitrate"), optGrain = $("optGrain"), grainLabel = $("grainLabel");
  const optProEnabled = $("optProEnabled"), optBloom = $("optBloom"), valBloom = $("valBloom");
  const optVignette = $("optVignette"), valVignette = $("valVignette");
  const optProLighting = $("optProLighting"), optAntiNoise = $("optAntiNoise"), optCameraBreath = $("optCameraBreath");
  const deviceWarningBox = $("deviceWarningBox"), renderWarningBox = $("renderWarningBox");

  const sumDim = $("sumDim"), sumTime = $("sumTime"), sumFormat = $("sumFormat"), sumBitrate = $("sumBitrate");
  const btnStartRender = $("btnStartRender"), btnCancelRender = $("btnCancelRender");
  const progressBar = $("progressBar"), progressText = $("progressText");
  const resultBox = $("resultBox"), resultTitle = $("resultTitle"), resultVideo = $("resultVideo");
  const downloadBtn = $("downloadBtn"), btnShareVideo = $("btnShareVideo");
  const optBatchCount = $("optBatchCount"), btnStartSeedBatch = $("btnStartSeedBatch");
  const bulkFileInput = $("bulkFileInput"), bulkList = $("bulkList");
  const btnStartBulk = $("btnStartBulk"), btnClearBulk = $("btnClearBulk");

  const MODE_HINTS = {
    canvas: `<strong>Canvas 2D v8.0:</strong> Variabel aktif <code>ctx, w, h, t, progress, palette, style, rng, EASE, FX</code> (+ global <code>MS_EASE</code> &amp; <code>MS_PRO_FX</code>).`,
    svg: `<strong>SVG Motion v8.0:</strong> Variabel aktif <code>w, h, t, progress, palette, style, rng, EASE, FX</code>. Filter <code>url(#msProGlow)</code> &amp; <code>url(#msProSoftShadow)</code> otomatis tersedia.`,
    css: `<strong>CSS Motion v8.0:</strong> Variabel aktif <code>ctx, w, h, t, progress, palette, style, rng, cssConfig, EASE, FX</code>.`,
    webgl: `<strong>WebGL 3D v8.0 (Three.js):</strong> Variabel aktif <code>THREE, scene, camera, group, t, progress, palette, style, rng, store, EASE, FX</code>. 3-Point Studio Light &amp; Soft Shadows aktif otomatis.`,
    hybrid: `<strong>Hybrid Engine v8.0:</strong> Variabel aktif <code>ctx, w, h, t, progress, palette, style, rng, helpers, EASE, FX</code>.`,
    asset: `<strong>Aset PNG v8.0:</strong> Variabel aktif <code>ctx, w, h, t, progress, palette, style, rng, layers, helpers, EASE, FX</code>.`
  };

  // STATE APLIKASI (Custom code & draft dipisah per mode!)
  const appState = {
    mode: "canvas",
    categoryId: "tech_ai",
    styleId: "abstract_waves",
    paletteId: "cyber_blue",
    customEnabled: { canvas: false, svg: false, css: false, webgl: false, hybrid: false, asset: false },
    drafts: {
      canvas: ENG.getSampleCode("canvas"),
      svg: ENG.getSampleCode("svg"),
      css: ENG.getSampleCode("css"),
      webgl: ENG.getSampleCode("webgl"),
      hybrid: ENG.getSampleCode("hybrid"),
      asset: ENG.getSampleCode("asset")
    },
    seed: 1337, speed: 1, seamless: true, dur: 10, fps: 30,
    resPreset: "fhd1080", previewQual: "medium", bitrate: 16000000, grain: 0,
    proFx: { enabled: true, bloom: 28, vignette: 18, proLighting: true, antiNoiseLock: true, cameraBreath: false },
    bgOpt: { mode: "palette", color: "#070b1a" },
    cssConfig: { preset: "kinetic", title: "AI INFRASTRUCTURE", subtitle: "Next-Gen Digital Motion Loop", badge: "TRENDING 2026" },
    webglConfig: { preset: "abstract_torus", wireframe: false },
    hybridConfig: { combo: "svg+canvas" },
    activeTrendFilter: "emerging",
    lastRenderedFile: null,
    bulkQueue: []
  };

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2300);
  }

  function isCustomOn(mode) {
    return Boolean(appState.customEnabled[mode || appState.mode]);
  }

  function buildRenderStateSnapshot() {
    return {
      mode: appState.mode,
      palette: CFG.getPalette(appState.paletteId),
      style: CFG.getStyle(appState.styleId),
      seed: appState.seed,
      dur: appState.dur,
      speed: appState.speed,
      seamless: appState.seamless,
      grain: appState.grain,
      proFx: { ...appState.proFx },
      useCustomCode: isCustomOn(appState.mode),
      bgOpt: appState.bgOpt,
      cssConfig: appState.cssConfig,
      webglConfig: appState.webglConfig,
      hybridConfig: appState.hybridConfig
    };
  }

  // 1. DROPDOWNS (Termasuk semua 6 Engine di Prompt AI!)
  function populateSelect(el, items, getVal, getText) {
    el.innerHTML = "";
    items.forEach((it) => {
      const opt = document.createElement("option");
      opt.value = getVal(it);
      opt.textContent = getText(it);
      el.appendChild(opt);
    });
  }

  function initDropdowns() {
    const cats = Object.values(CFG.CATEGORIES);
    const styles = Object.values(CFG.STYLES);
    const pals = Object.values(CFG.PALETTES);
    const engs = Object.values(CFG.ENGINES);

    populateSelect(optCategory, cats, (x) => x.id, (x) => x.name);
    populateSelect(pCategory, cats, (x) => x.id, (x) => x.name);
    populateSelect(customCatInp, cats, (x) => x.id, (x) => x.name);
    populateSelect(optStyle, styles, (x) => x.id, (x) => x.name);
    populateSelect(pStyle, styles, (x) => x.id, (x) => x.name);
    populateSelect(optPalette, pals, (x) => x.id, (x) => x.name);
    populateSelect(pPalette, pals, (x) => x.id, (x) => x.name);
    populateSelect(pEngine, engs, (x) => x.id, (x) => `${x.name} — ${x.desc}`);
    populateSelect(hybridCombo, CFG.HYBRID_COMBOS, (x) => x.id, (x) => x.name);
    populateSelect(optResPreset, Object.values(RND.RESOLUTION_PRESETS), (x) => x.id, (x) => x.label);
    refreshSubThemes();
  }

  function renderPalettePreview() {
    const p = CFG.getPalette(appState.paletteId);
    paletteStrip.innerHTML = `
      <div class="palette-dot" style="background:${p.bg}" title="Background"></div>
      <div class="palette-dot" style="background:${p.primary}" title="Primary"></div>
      <div class="palette-dot" style="background:${p.secondary}" title="Secondary"></div>
      <div class="palette-dot" style="background:${p.accent}" title="Accent"></div>
      <div class="palette-dot" style="background:${p.support}" title="Support"></div>
    `;
    const st = CFG.getStyle(appState.styleId);
    stylePill.textContent = `${st.name} • ${p.name}`;
    styleTraitsHint.textContent = `Karakter ${st.name}: ${st.traits}.`;
  }

  // 2. TAB & ENGINE MODE SWITCHING
  function switchTab(tabId) {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === tabId));
    if (tabId === "tabPrompt") buildAIPrompt();
    if (tabId === "tabRiset") renderTrendDashboard();
    if (tabId === "tabRender" || tabId === "tabSetting") updateSummaryAndWarnings();
  }

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchTab(btn.dataset.tab));
  });

  function updateEnginePanels() {
    const m = appState.mode;
    Object.keys(modeBtns).forEach((k) => {
      modeBtns[k].className = "mode-btn" + (k === m ? ` active-${k}` : "");
    });

    const engInfo = CFG.ENGINES[m] || CFG.ENGINES.canvas;
    modePill.textContent = engInfo.short;
    modePill.className = "mode-pill" + (m !== "canvas" ? ` ${m}` : "");

    const isAsset = m === "asset";
    const combo = appState.hybridConfig.combo;
    const needsCss = m === "css" || (m === "hybrid" && combo.includes("css"));
    const needsWebgl = m === "webgl" || (m === "hybrid" && combo.includes("webgl"));

    creativeControlsWrap.style.display = isAsset ? "none" : "flex";
    // Mode Kode Kustom kini SELALU TERSEDIA di semua 6 mode!
    codeControlsWrap.style.display = "flex";
    cssControlsWrap.style.display = needsCss ? "flex" : "none";
    webglControlsWrap.style.display = needsWebgl ? "flex" : "none";
    hybridControlsWrap.style.display = m === "hybrid" ? "flex" : "none";
    assetBuilderWrap.style.display = isAsset ? "flex" : "none";
    dragHint.style.display = isAsset ? "block" : "none";
    canvas.style.touchAction = isAsset ? "none" : "auto";

    chkUseCustomCode.checked = isCustomOn(m);
    customCodeAreaWrap.style.display = isCustomOn(m) ? "flex" : "none";
    modeHint.innerHTML = MODE_HINTS[m] || MODE_HINTS.canvas;

    if (isAsset) {
      if (!ENG.asset.store.layers.length) {
        ENG.asset.addDemoLayer(() => {
          renderAssetLayerList();
          syncAssetInspector();
          RND.drawFrameNow(buildRenderStateSnapshot());
        });
      }
      renderAssetLayerList();
      syncAssetInspector();
    }

    if (needsWebgl) {
      webglEngineStatus.textContent = typeof window.THREE !== "undefined"
        ? "WebGL Three.js Aktif (Dioptimalkan Mobile)"
        : "Mode Offline: Menggunakan Proyeksi 3D Matematis";
    }

    renderPalettePreview();
    updateSummaryAndWarnings();
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  }

  function setMode(newMode, opts = {}) {
    if (RND.isRendering()) return;
    if (!opts.skipSaveDraft) {
      appState.drafts[appState.mode] = codeInput.value;
    }
    appState.mode = CFG.ENGINES[newMode] ? newMode : "canvas";
    if (!opts.keepCodeInput) {
      codeInput.value = appState.drafts[appState.mode] || ENG.getSampleCode(appState.mode);
    }
    showCodeError("");
    if (isCustomOn(appState.mode)) compileActiveCustomCode();
    updateEnginePanels();
  }

  Object.keys(modeBtns).forEach((k) => {
    modeBtns[k].addEventListener("click", () => setMode(k));
  });

  // 3. CUSTOM CODE (SEMUA 6 MODE), STYLE, PALETTE, CSS, WEBGL, HYBRID
  function showCodeError(msg) {
    errorBox.style.display = msg ? "block" : "none";
    errorBox.textContent = msg ? "Error Kode: " + msg : "";
    if (msg) statusBadge.textContent = "Error";
  }

  function compileActiveCustomCode() {
    showCodeError("");
    const dims = RND.getTargetDimensions();
    const res = ENG.compileCustomCode(
      appState.mode,
      codeInput.value,
      dims.w,
      dims.h,
      CFG.getPalette(appState.paletteId),
      CFG.getStyle(appState.styleId),
      appState.seed
    );
    if (!res.ok) {
      showCodeError(res.error);
      return false;
    }
    appState.drafts[appState.mode] = codeInput.value;
    statusBadge.textContent = RND.isPlaying() ? "Berjalan" : "Jeda";
    RND.restartTime(buildRenderStateSnapshot());
    saveAutoState();
    return true;
  }

  chkUseCustomCode.addEventListener("change", () => {
    appState.customEnabled[appState.mode] = chkUseCustomCode.checked;
    customCodeAreaWrap.style.display = chkUseCustomCode.checked ? "flex" : "none";
    if (chkUseCustomCode.checked) {
      if (!codeInput.value.trim()) codeInput.value = ENG.getSampleCode(appState.mode);
      compileActiveCustomCode();
    } else {
      showCodeError("");
      ENG.clearCustomCode(appState.mode);
      RND.drawFrameNow(buildRenderStateSnapshot());
    }
    saveAutoState();
  });

  $("btnRun").addEventListener("click", () => {
    appState.customEnabled[appState.mode] = true;
    chkUseCustomCode.checked = true;
    customCodeAreaWrap.style.display = "flex";
    if (compileActiveCustomCode()) showToast(`Kode kustom ${appState.mode.toUpperCase()} dijalankan!`);
  });

  $("btnSample").addEventListener("click", () => {
    codeInput.value = ENG.getSampleCode(appState.mode);
    appState.customEnabled[appState.mode] = true;
    chkUseCustomCode.checked = true;
    customCodeAreaWrap.style.display = "flex";
    compileActiveCustomCode();
    showToast(`Contoh kode ${appState.mode.toUpperCase()} dimuat!`);
  });

  $("btnClear").addEventListener("click", () => {
    codeInput.value = "";
    appState.drafts[appState.mode] = "";
    ENG.clearCustomCode(appState.mode);
    appState.customEnabled[appState.mode] = false;
    chkUseCustomCode.checked = false;
    customCodeAreaWrap.style.display = "none";
    showCodeError("");
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });

  $("btnPaste").addEventListener("click", async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (txt) {
        codeInput.value = ENG.cleanCodeFromAI(txt);
        appState.customEnabled[appState.mode] = true;
        chkUseCustomCode.checked = true;
        customCodeAreaWrap.style.display = "flex";
        compileActiveCustomCode();
        showToast("Kode ditempel & dijalankan!");
      }
    } catch (e) {
      alert("Tekan lama di kotak kode lalu pilih Tempel (Paste), kemudian tekan Jalankan.");
    }
  });

  optCategory.addEventListener("change", () => {
    appState.categoryId = optCategory.value;
    const cat = CFG.getCategory(appState.categoryId);
    appState.styleId = cat.style;
    appState.paletteId = cat.palette;
    optStyle.value = appState.styleId;
    optPalette.value = appState.paletteId;
    renderPalettePreview();
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });

  optStyle.addEventListener("change", () => {
    appState.styleId = optStyle.value;
    renderPalettePreview();
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });

  optPalette.addEventListener("change", () => {
    appState.paletteId = optPalette.value;
    renderPalettePreview();
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });

  [cssPreset, cssTitle, cssSubtitle, cssBadge].forEach((el) => {
    el.addEventListener("input", () => {
      appState.cssConfig = {
        preset: cssPreset.value,
        title: cssTitle.value || "MOTION STUDIO",
        subtitle: cssSubtitle.value || "",
        badge: cssBadge.value || ""
      };
      RND.drawFrameNow(buildRenderStateSnapshot());
      saveAutoState();
    });
  });

  webglPreset.addEventListener("change", () => {
    appState.webglConfig.preset = webglPreset.value;
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });
  webglWireframe.addEventListener("change", () => {
    appState.webglConfig.wireframe = webglWireframe.checked;
    RND.drawFrameNow(buildRenderStateSnapshot());
    saveAutoState();
  });
  hybridCombo.addEventListener("change", () => {
    appState.hybridConfig.combo = hybridCombo.value;
    updateEnginePanels();
  });

  // 4. ASSET MOTION BUILDER & HAPUS WARNA BACKGROUND
  $("btnDemoAsset").addEventListener("click", () => {
    ENG.asset.addDemoLayer(() => {
      renderAssetLayerList(); syncAssetInspector(); RND.drawFrameNow(buildRenderStateSnapshot());
      showToast("Contoh stiker ditambahkan!");
    });
  });

  assetFileInput.addEventListener("change", (e) => {
    Array.from(e.target.files || []).forEach((file, idx) => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result, img = new Image();
        img.onload = () => {
          const cleanName = file.name.replace(/\.[^/.]+$/, "");
          ENG.asset.addLayer(cleanName, img, dataUrl, { x: Math.min(82, 50 + (idx % 3) * 8), y: 50, scale: 58 });
          renderAssetLayerList(); syncAssetInspector(); RND.restartTime(buildRenderStateSnapshot());
          showToast(`"${cleanName}" ditambahkan!`);
        };
        img.src = dataUrl;
      };
      reader.readAsDataURL(file);
    });
    assetFileInput.value = "";
  });

  document.querySelectorAll(".swatch-btn[data-bg-type]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".swatch-btn[data-bg-type]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      ENG.asset.store.bgType = btn.dataset.bgType;
      if (btn.dataset.bgType === "solid") { ENG.asset.store.bgValue = btn.dataset.bgVal; assetBgColor.value = btn.dataset.bgVal; }
      RND.drawFrameNow(buildRenderStateSnapshot());
    });
  });

  assetBgColor.addEventListener("input", () => {
    document.querySelectorAll(".swatch-btn[data-bg-type]").forEach((b) => b.classList.remove("active"));
    ENG.asset.store.bgType = "solid"; ENG.asset.store.bgValue = assetBgColor.value;
    RND.drawFrameNow(buildRenderStateSnapshot());
  });

  function renderAssetLayerList() {
    const layers = ENG.asset.store.layers;
    layerCountBadge.textContent = `${layers.length} Layer`;
    if (!layers.length) {
      assetLayerList.innerHTML = `<div style="font-size:11px; color:var(--text-muted); text-align:center; padding:8px;">Belum ada gambar. Upload PNG/JPG di atas.</div>`;
      assetInspector.style.display = "none";
      return;
    }
    assetLayerList.innerHTML = "";
    for (let i = layers.length - 1; i >= 0; i--) {
      const layer = layers[i];
      const row = document.createElement("div");
      row.className = "layer-item" + (layer.id === ENG.asset.store.selectedId ? " selected" : "");
      row.innerHTML = `
        <img class="layer-thumb" alt="">
        <div class="layer-info"><div class="layer-name"></div><div class="layer-sub"></div></div>
        <div class="layer-actions">
          <button class="btn btn-xs btn-vis">${layer.visible ? "👁" : "🚫"}</button>
          <button class="btn btn-xs btn-up">▲</button>
          <button class="btn btn-xs btn-down">▼</button>
          <button class="btn btn-danger btn-xs btn-del">✕</button>
        </div>
      `;
      row.querySelector(".layer-thumb").src = layer.src;
      row.querySelector(".layer-name").textContent = layer.name;
      row.querySelector(".layer-sub").textContent = `${layer.bgRemove ? "✂️ BG Hapus • " : ""}IN:${layer.animIn} • MAIN:${layer.animMain}`;
      row.addEventListener("click", (ev) => { if (!ev.target.closest("button")) { ENG.asset.store.selectedId = layer.id; renderAssetLayerList(); syncAssetInspector(); } });
      row.querySelector(".btn-vis").addEventListener("click", () => { layer.visible = !layer.visible; renderAssetLayerList(); RND.drawFrameNow(buildRenderStateSnapshot()); });
      row.querySelector(".btn-up").addEventListener("click", () => { if (i < layers.length - 1) { [layers[i + 1], layers[i]] = [layers[i], layers[i + 1]]; renderAssetLayerList(); RND.drawFrameNow(buildRenderStateSnapshot()); } });
      row.querySelector(".btn-down").addEventListener("click", () => { if (i > 0) { [layers[i - 1], layers[i]] = [layers[i], layers[i - 1]]; renderAssetLayerList(); RND.drawFrameNow(buildRenderStateSnapshot()); } });
      row.querySelector(".btn-del").addEventListener("click", () => {
        ENG.asset.store.layers = layers.filter((l) => l.id !== layer.id);
        if (ENG.asset.store.selectedId === layer.id) ENG.asset.store.selectedId = ENG.asset.store.layers.length ? ENG.asset.store.layers[ENG.asset.store.layers.length - 1].id : null;
        renderAssetLayerList(); syncAssetInspector(); RND.drawFrameNow(buildRenderStateSnapshot());
      });
      assetLayerList.appendChild(row);
    }
  }

  function syncAssetInspector() {
    const l = ENG.asset.getSelected();
    if (!l) { assetInspector.style.display = "none"; return; }
    assetInspector.style.display = "flex";
    inspectorTitle.textContent = `🎛️ ${l.name}`;
    inpBgRemove.checked = l.bgRemove;
    bgRemoveControls.style.display = l.bgRemove ? "flex" : "none";
    inpBgMode.value = l.bgMode; inpBgKeyColor.value = l.bgKeyColor;
    inpBgTol.value = l.bgTolerance; valBgTol.textContent = l.bgTolerance;
    inpBgFeather.value = l.bgFeather; valBgFeather.textContent = l.bgFeather;
    $("inpPosX").value = Math.round(l.x); $("valPosX").textContent = `${Math.round(l.x)}%`;
    $("inpPosY").value = Math.round(l.y); $("valPosY").textContent = `${Math.round(l.y)}%`;
    $("inpScale").value = Math.round(l.scale); $("valScale").textContent = `${Math.round(l.scale)}%`;
    $("inpRot").value = Math.round(l.rotation); $("valRot").textContent = `${Math.round(l.rotation)}°`;
    $("inpOpacity").value = Math.round(l.opacity); $("valOpacity").textContent = `${Math.round(l.opacity)}%`;
    $("inpAnimIn").value = l.animIn; $("inpInDur").value = l.inDur; $("valInDur").textContent = `${l.inDur}s`;
    $("inpAnimMain").value = l.animMain; $("inpMainSpeed").value = l.mainSpeed; $("valMainSpeed").textContent = `${l.mainSpeed}x`;
    $("inpMainAmp").value = l.mainAmp; $("valMainAmp").textContent = `${l.mainAmp}%`;
    $("inpAnimOut").value = l.animOut; $("inpOutDur").value = l.outDur; $("valOutDur").textContent = `${l.outDur}s`;
  }

  function refreshBgRemoval() {
    const l = ENG.asset.getSelected();
    if (!l) return;
    l.bgRemove = inpBgRemove.checked; l.bgMode = inpBgMode.value; l.bgKeyColor = inpBgKeyColor.value;
    l.bgTolerance = parseInt(inpBgTol.value, 10); l.bgFeather = parseInt(inpBgFeather.value, 10);
    valBgTol.textContent = l.bgTolerance; valBgFeather.textContent = l.bgFeather;
    bgRemoveControls.style.display = l.bgRemove ? "flex" : "none";
    ENG.asset.processBgRemoval(l); renderAssetLayerList(); RND.drawFrameNow(buildRenderStateSnapshot());
  }
  [inpBgRemove, inpBgMode, inpBgKeyColor, inpBgTol, inpBgFeather].forEach((el) => { el.addEventListener("input", refreshBgRemoval); el.addEventListener("change", refreshBgRemoval); });
  $("btnAutoPickCorner").addEventListener("click", () => {
    const l = ENG.asset.getSelected(); if (!l || !l.img) return;
    inpBgKeyColor.value = ENG.asset.sampleCornerColor(l.img); inpBgRemove.checked = true; refreshBgRemoval();
    showToast(`Warna sudut: ${inpBgKeyColor.value}`);
  });
  document.querySelectorAll(".bg-key-preset").forEach((btn) => { btn.addEventListener("click", () => { inpBgKeyColor.value = btn.dataset.key; inpBgRemove.checked = true; refreshBgRemoval(); }); });

  function bindAssetCtrl(id, prop, isFloat, valId, suffix) {
    const el = $(id);
    const fn = () => {
      const l = ENG.asset.getSelected(); if (!l) return;
      const val = isFloat ? parseFloat(el.value) : (el.tagName === "SELECT" ? el.value : parseInt(el.value, 10));
      l[prop] = val; if (valId) $(valId).textContent = `${val}${suffix}`;
      if (el.tagName === "SELECT") renderAssetLayerList();
      RND.drawFrameNow(buildRenderStateSnapshot());
    };
    el.addEventListener("input", fn); el.addEventListener("change", fn);
  }
  bindAssetCtrl("inpPosX", "x", false, "valPosX", "%"); bindAssetCtrl("inpPosY", "y", false, "valPosY", "%");
  bindAssetCtrl("inpScale", "scale", false, "valScale", "%"); bindAssetCtrl("inpRot", "rotation", false, "valRot", "°");
  bindAssetCtrl("inpOpacity", "opacity", false, "valOpacity", "%"); bindAssetCtrl("inpAnimIn", "animIn");
  bindAssetCtrl("inpInDur", "inDur", true, "valInDur", "s"); bindAssetCtrl("inpAnimMain", "animMain");
  bindAssetCtrl("inpMainSpeed", "mainSpeed", false, "valMainSpeed", "x"); bindAssetCtrl("inpMainAmp", "mainAmp", false, "valMainAmp", "%");
  bindAssetCtrl("inpAnimOut", "animOut"); bindAssetCtrl("inpOutDur", "outDur", true, "valOutDur", "s");

  $("btnCenterLayer").addEventListener("click", () => {
    const l = ENG.asset.getSelected(); if (!l) return;
    l.x = 50; l.y = 50; l.rotation = 0; syncAssetInspector(); RND.drawFrameNow(buildRenderStateSnapshot());
  });

  let dragging = false;
  function dragLayer(cx, cy) {
    const l = ENG.asset.getSelected(); if (!l) return;
    const rect = canvas.getBoundingClientRect(); if (!rect.width || !rect.height) return;
    l.x = Math.round(Math.max(0, Math.min(100, ((cx - rect.left) / rect.width) * 100)));
    l.y = Math.round(Math.max(0, Math.min(100, ((cy - rect.top) / rect.height) * 100)));
    $("inpPosX").value = l.x; $("valPosX").textContent = `${l.x}%`;
    $("inpPosY").value = l.y; $("valPosY").textContent = `${l.y}%`;
    RND.drawFrameNow(buildRenderStateSnapshot());
  }
  canvas.addEventListener("pointerdown", (e) => { if (appState.mode === "asset" && !RND.isRendering() && ENG.asset.getSelected()) { dragging = true; canvas.setPointerCapture(e.pointerId); dragLayer(e.clientX, e.clientY); } });
  canvas.addEventListener("pointermove", (e) => { if (dragging && appState.mode === "asset") dragLayer(e.clientX, e.clientY); });
  canvas.addEventListener("pointerup", () => { dragging = false; });
  canvas.addEventListener("pointercancel", () => { dragging = false; });

  // 5. REAL-TIME TREND INTELLIGENCE DASHBOARD
  function formatIsoShort(iso) {
    if (!iso) return "Belum diperiksa";
    try { return new Date(iso).toLocaleString("id-ID", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }); }
    catch (e) { return iso; }
  }

  function applyIdeaToStudio(prod) {
    appState.categoryId = prod.categoryId || "tech_ai";
    appState.styleId = prod.styleId || "flat_vector";
    appState.paletteId = prod.paletteId || "cyber_blue";
    appState.dur = prod.duration || 10;
    const targetEng = prod.engine || "hybrid";
    appState.customEnabled[targetEng] = false;
    if (prod.hybridCombo) appState.hybridConfig.combo = prod.hybridCombo;
    if (prod.webglPreset) appState.webglConfig.preset = prod.webglPreset;
    appState.cssConfig = {
      preset: prod.cssPreset || "kinetic",
      title: (prod.cssTitle || prod.videoTitle || "MOTION TREND").slice(0, 24).toUpperCase(),
      subtitle: (prod.cssSubtitle || prod.categoryId).slice(0, 44),
      badge: (prod.cssBadge || "TREND IDEA").slice(0, 20).toUpperCase()
    };
    optCategory.value = appState.categoryId; optStyle.value = appState.styleId; optPalette.value = appState.paletteId;
    optDuration.value = appState.dur; hybridCombo.value = appState.hybridConfig.combo; webglPreset.value = appState.webglConfig.preset;
    cssPreset.value = appState.cssConfig.preset; cssTitle.value = appState.cssConfig.title;
    cssSubtitle.value = appState.cssConfig.subtitle; cssBadge.value = appState.cssConfig.badge;
    setMode(targetEng, { skipSaveDraft: true });
    RND.restartTime(buildRenderStateSnapshot());
    switchTab("tabStudio");
    showToast(`Konfigurasi "${prod.videoTitle}" dimuat ke Studio!`);
  }

  function applyIdeaToPrompt(item) {
    const pr = item.production;
    pEngine.value = pr.engine || "svg";
    pCategory.value = pr.categoryId || "tech_ai";
    pStyle.value = pr.styleId || "flat_vector";
    pPalette.value = pr.paletteId || "cyber_blue";
    pTheme.value = `${pr.videoTitle} — ${pr.conceptDesc}`;
    pExtra.value = `Target: ${pr.targetAudience}. Keyword Inggris: ${pr.keywordsEn}. Tanpa merek dagang/logo.`;
    buildAIPrompt();
    switchTab("tabPrompt");
    showToast("Ide dikirim ke Prompt AI!");
  }

  function renderTrendDashboard() {
    const st = TRD.state;
    todayDateLabel.textContent = `📅 ${new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" })}`;
    markedCountLabel.textContent = `${st.markedIds.size} Ditandai • ${st.savedIdeas.length} Tersimpan`;
    if (st.status === "updated") { dataStatusPill.className = "data-status-pill st-updated"; dataStatusPill.textContent = "● Updated"; }
    else if (st.status === "delayed") { dataStatusPill.className = "data-status-pill st-delayed"; dataStatusPill.textContent = "● Delayed (Cache)"; }
    else { dataStatusPill.className = "data-status-pill st-unavail"; dataStatusPill.textContent = "● Source unavailable"; }

    lastCheckedLabel.textContent = st.lastCheckedAt
      ? `Terakhir diperiksa: ${formatIsoShort(st.lastCheckedAt)} (Periode: ${st.period.toUpperCase()})`
      : `Data live belum diperbarui — tekan "Refresh Research" saat online.`;

    sourceStatusGrid.innerHTML = Object.values(st.sources).map((s) => {
      const cls = s.state === "ok" ? "ok" : (s.state === "err" ? "err" : "");
      const icon = s.state === "ok" ? "✔" : (s.state === "err" ? "✕" : "•");
      return `<span class="src-chip ${cls}">${icon} ${s.name}${s.count ? ` (${s.count})` : ""}</span>`;
    }).join("");

    const q = (trendSearchInput.value || "").trim().toLowerCase();
    const filter = appState.activeTrendFilter;
    if (filter === "saved") { renderSavedIdeasList(); return; }

    let items = TRD.getAllOpportunities().filter((it) => {
      if (filter === "emerging" && it.group !== "emerging") return false;
      if (filter === "rising" && it.group !== "rising") return false;
      if (filter === "viral" && it.group !== "viral") return false;
      if (filter === "evergreen" && it.group !== "evergreen") return false;
      if (filter === "seasonal" && it.group !== "seasonal") return false;
      if (filter === "marked" && !st.markedIds.has(it.id)) return false;
      if (q && !`${it.topicName} ${it.categoryName} ${it.sourceName} ${it.production.keywordsEn} ${it.production.videoTitle}`.toLowerCase().includes(q)) return false;
      return true;
    });

    if (filter === "seasonal") items.sort((a, b) => (a.daysUntil || 999) - (b.daysUntil || 999));
    else items.sort((a, b) => b.scores.total - a.scores.total);

    if (!items.length) {
      trendList.innerHTML = `<div class="info-note" style="text-align:center;">Tidak ada topik pada filter ini. Ketuk <strong>🔄 Refresh Research</strong> atau pilih kelompok lain.</div>`;
      return;
    }

    trendList.innerHTML = "";
    items.forEach((it) => {
      const isMarked = st.markedIds.has(it.id), pr = it.production, sc = it.scores;
      const grpMap = {
        emerging: { cls: "b-emerging", lbl: "🌱 Emerging" }, rising: { cls: "b-rising", lbl: "📈 Rising" },
        viral: { cls: "b-viral", lbl: "🔥 Viral Now" }, evergreen: { cls: "b-evergreen", lbl: "♻️ Evergreen" },
        seasonal: { cls: "b-seasonal", lbl: it.daysUntil <= 30 ? `📅 H-${it.daysUntil}` : `🎯 H-${it.daysUntil}` }
      };
      const gInfo = grpMap[it.group] || grpMap.rising;
      const card = document.createElement("div");
      card.className = "trend-card" + (isMarked ? " marked" : "");
      card.innerHTML = `
        <div class="trend-head"><div><div class="trend-title"></div><div class="trend-meta"></div></div><span class="badge-chip ${gInfo.cls}">${gInfo.lbl}</span></div>
        <div class="priority-bar"></div>
        <div class="score-box">
          <div class="score-head"><span>Skor Peluang (Estimasi Internal)</span><span style="color:var(--accent);">${sc.total} / 100</span></div>
          <div class="score-bar-track"><div class="score-bar-fill" style="width:${sc.total}%"></div></div>
          <div class="score-metrics">
            <span>Search: <b>${sc.searchInterest}</b></span><span>Velocity: <b>${sc.trendVelocity}</b></span>
            <span>Komersial: <b>${sc.commercialRelevance}</b></span><span>Visual: <b>${sc.visualPotential}</b></span>
            <span>Kompetisi: <b>${sc.competitionLevel}</b></span><span>Evergreen: <b>${sc.evergreenPotential}</b></span>
            <span>Timing: <b>${sc.timingOpportunity}</b></span><span>Keyakinan: <b>${it.isLive ? "API Live" : "Kalender"}</b></span>
          </div>
          <div style="font-size:10px; color:var(--text-muted); line-height:1.35;">${sc.explanation}</div>
        </div>
        <div class="trend-tip"></div>
        <div class="trend-kw"></div>
        <div style="font-size:10.5px; color:#cbd5e1; line-height:1.45;">
          <strong>Rekomendasi Produksi:</strong> <span class="rec-title"></span><br>
          <span style="color:var(--text-muted);">Engine: <b>${(CFG.ENGINES[pr.engine] || CFG.ENGINES.svg).name}</b> • Gaya: <b>${CFG.getStyle(pr.styleId).name}</b> • Palet: <b>${CFG.getPalette(pr.paletteId).name}</b> • ${pr.ratio} (${pr.duration}s)</span>
        </div>
        <div class="idea-pills"></div>
        <div class="btn-row">
          <button class="btn btn-xs btn-primary btn-make-anim">🎬 Buat Animasi</button>
          <button class="btn btn-xs btn-purple btn-make-prompt">⚡ Buat Prompt</button>
          <button class="btn btn-xs btn-save-idea">💾 Simpan Ide</button>
        </div>
        <div class="btn-row">
          <button class="btn btn-xs ${isMarked ? "btn-success" : ""} btn-mark">${isMarked ? "✅ Terpakai" : "☑ Mark"}</button>
          <button class="btn btn-xs btn-copy-kw">📋 Copy KW</button>
          <a class="btn btn-xs" href="${it.sourceUrl}" target="_blank" rel="noopener">🔗 Lihat Sumber</a>
          <button class="btn btn-xs btn-similar">🔎 Ide Serupa</button>
        </div>
      `;
      card.querySelector(".trend-title").textContent = it.topicName;
      card.querySelector(".trend-meta").textContent = `${it.categoryName} • ${it.sourceName} • Pub: ${formatIsoShort(it.publishedAt)}`;
      card.querySelector(".priority-bar").textContent = `Prioritas: ${it.priority.label} — ${it.priority.reason}`;
      card.querySelector(".trend-tip").textContent = `${it.trendIndicator}. ${pr.conceptDesc}`;
      card.querySelector(".trend-kw").textContent = `EN Keywords: ${pr.keywordsEn}`;
      card.querySelector(".rec-title").textContent = pr.videoTitle;

      const pillsWrap = card.querySelector(".idea-pills");
      (pr.subIdeas || []).slice(0, 4).forEach((si) => { const sp = document.createElement("span"); sp.className = "idea-pill"; sp.textContent = si; pillsWrap.appendChild(sp); });
      card.querySelector(".btn-make-anim").addEventListener("click", () => applyIdeaToStudio(pr));
      card.querySelector(".btn-make-prompt").addEventListener("click", () => applyIdeaToPrompt(it));
      card.querySelector(".btn-save-idea").addEventListener("click", () => { const ok = TRD.saveIdea(it); renderTrendDashboard(); showToast(ok ? "Ide disimpan!" : "Ide sudah tersimpan."); });
      card.querySelector(".btn-mark").addEventListener("click", () => { const m = TRD.toggleMark(it.id); renderTrendDashboard(); showToast(m ? "Ditandai terpakai!" : "Tanda dihapus"); });
      card.querySelector(".btn-copy-kw").addEventListener("click", async () => { try { await navigator.clipboard.writeText(pr.keywordsEn); } catch (e) {} showToast("Keyword disalin!"); });
      card.querySelector(".btn-similar").addEventListener("click", () => {
        const sim = TRD.findSimilarIdeas(it), links = TRD.getExternalVerificationLinks(pr.keywordsEn);
        pillsWrap.innerHTML = "";
        sim.forEach((txt) => {
          const b = document.createElement("button"); b.className = "idea-pill"; b.style.cursor = "pointer"; b.textContent = `▶ ${txt}`;
          b.addEventListener("click", () => applyIdeaToStudio({ ...pr, videoTitle: txt, cssTitle: txt.slice(0, 22).toUpperCase() }));
          pillsWrap.appendChild(b);
        });
        links.slice(0, 4).forEach((lk) => {
          const a = document.createElement("a"); a.className = "idea-pill"; a.style.color = "var(--accent)"; a.style.textDecoration = "none";
          a.href = lk.url; a.target = "_blank"; a.rel = "noopener"; a.textContent = `↗ ${lk.name}`; pillsWrap.appendChild(a);
        });
      });
      trendList.appendChild(card);
    });
  }

  function renderSavedIdeasList() {
    const saved = TRD.state.savedIdeas;
    if (!saved.length) { trendList.innerHTML = `<div class="info-note" style="text-align:center;">Belum ada ide tersimpan.</div>`; return; }
    trendList.innerHTML = "";
    saved.forEach((s) => {
      const card = document.createElement("div"); card.className = "trend-card";
      card.innerHTML = `<div class="trend-head"><div><div class="trend-title"></div><div class="trend-meta"></div></div><span class="badge-chip b-evergreen">💾 Tersimpan</span></div><div class="trend-kw"></div><div class="btn-row"><button class="btn btn-xs btn-primary btn-open-st">🎬 Buat Animasi</button><a class="btn btn-xs" href="${s.sourceUrl || "#"}" target="_blank" rel="noopener">🔗 Sumber</a><button class="btn btn-xs btn-danger btn-del-idea">✕ Hapus</button></div>`;
      card.querySelector(".trend-title").textContent = s.production.videoTitle;
      card.querySelector(".trend-meta").textContent = `${s.categoryName} • ${formatIsoShort(s.savedAt)}`;
      card.querySelector(".trend-kw").textContent = s.production.keywordsEn;
      card.querySelector(".btn-open-st").addEventListener("click", () => applyIdeaToStudio(s.production));
      card.querySelector(".btn-del-idea").addEventListener("click", () => { TRD.removeSavedIdea(s.id); renderTrendDashboard(); });
      trendList.appendChild(card);
    });
  }

  btnRefreshResearch.addEventListener("click", async () => {
    btnRefreshResearch.disabled = true; btnRefreshResearch.textContent = "⏳ Mengambil data...";
    try { await TRD.refreshResearch(optTrendPeriod.value); renderTrendDashboard(); showToast(TRD.state.liveItems.length ? `${TRD.state.liveItems.length} tren diperbarui!` : "Sumber tidak terjangkau."); }
    finally { btnRefreshResearch.disabled = false; btnRefreshResearch.textContent = "🔄 Refresh Research"; }
  });
  optTrendPeriod.addEventListener("change", () => { TRD.state.period = optTrendPeriod.value; btnRefreshResearch.click(); });
  document.querySelectorAll(".pill-btn[data-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pill-btn[data-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active"); appState.activeTrendFilter = btn.dataset.filter; renderTrendDashboard();
    });
  });
  trendSearchInput.addEventListener("input", renderTrendDashboard);
  $("btnAddCustomTrend").addEventListener("click", () => {
    const t = customTitleInp.value.trim(), k = customKwInp.value.trim();
    if (!t || !k) { showToast("Isi judul & keyword dulu!"); return; }
    TRD.addCustomKeyword(t, k, customCatInp.value); customTitleInp.value = ""; customKwInp.value = "";
    appState.activeTrendFilter = "evergreen";
    document.querySelectorAll(".pill-btn[data-filter]").forEach((b) => b.classList.toggle("active", b.dataset.filter === "evergreen"));
    renderTrendDashboard(); showToast("Keyword pribadi ditambahkan!");
  });

  // 6. MASTER DIRECTOR PROMPT AI GENERATOR v8.0 (KUALITAS REFERENSI PRO — SEMUA 6 ENGINE)
  const REF_STYLE_GUIDES = {
    auto: "Sesuaikan arahan visual terbaik dengan Gaya Visual & Engine terpilih: wajib punya kedalaman 5 lapis, bayangan jatuh (contact shadow), kilau cahaya tepi (rim-light / specular highlight), kurva easing non-linear, dan gerak mikro berlapis.",
    opal_glass: "ARAHAN REFERENSI DARK GLASSMORPHISM UI (ala Opal / Apple Keynote): Gunakan kartu kaca gelap transparan dengan efek specular sheen di sudut atas, sapuan cahaya pinggir bergerak (border glow sweep), drop shadow lembut, grafik/ikon bercahaya di dalam kartu, transisi cepat lalu mendarat sangat lembut memakai EASE.easeOutExpo() dan kemunculan bertahap EASE.stagger(), serta kemiringan kamera 2.5D halus.",
    blender_clay: "ARAHAN REFERENSI 3D CLAY & DIORAMA BOUNCY (ala Blender Motion): Bentuk objek membulat empuk dengan pencahayaan studio 3-titik (Key hangat + Fill sejuk + Rim-Light terang di tepi), contact shadow halus tepat di bawah objek di lantai/panggung, gerakan membal alami (squash & stretch halus) menggunakan EASE.spring(t, 180, 14) dan EASE.easeOutBack(), serta sudut pandang panggung bersih.",
    shutterstock_4k: "ARAHAN REFERENSI BESTSELLER SHUTTERSTOCK 4K (AI Chip / DNA / Neural / Workflow): Komposisi kontras tinggi di latar gelap elegan, jaringan titik koneksi plexus (FX.canvas.drawPlexusNetwork) atau aliran pulsa data bercahaya (FX.canvas.drawDataPulsePath), efek kedalaman bokeh depan/belakang (depth-of-field), inti energi berdenyut harmonis, dan gerak kamera orbital/dolly yang tenang dan mahal.",
    iso_world: "ARAHAN REFERENSI DENSE ISOMETRIC CITY / DIORAMA MIKRO: Bangun grid isometrik 30° yang presisi dengan shading 3 sisi (atas paling terang, kiri sedang, kanan gelap), bayangan jatuh seragam, dan minimal 3 jenis objek mikro bergerak serentak secara seamless loop (misalnya kendaraan cahaya, kincir berputar, jendela berkedip, atau paket berjalan).",
    cinematic_3d: "ARAHAN REFERENSI CINEMATIC RIM-LIGHT & VOLUMETRIC ECLIPSE: Pencahayaan dramatis dengan sinar cahaya volumetrik lembut (light rays), halo/rim-light kuat di sekeliling siluet hero, partikel debu cahaya melayang pada 2 lapisan kecepatan (parallax), gradasi langit/ruang kaya warna tanpa banding, dan gerakan kamera lambat sinematik."
  };

  function buildAIPrompt() {
    const eng = CFG.ENGINES[pEngine.value] || CFG.ENGINES.canvas;
    const cat = CFG.getCategory(pCategory.value);
    const subTheme = (pSubTheme && pSubTheme.value) ? pSubTheme.value : (cat.ideas && cat.ideas[0]) || cat.name;
    const refKey = (pRefStyle && pRefStyle.value) ? pRefStyle.value : "auto";
    const bgMode = (pBgStyle && pBgStyle.value) ? pBgStyle.value : "scene";
    const st = CFG.getStyle(pStyle.value);
    const pal = CFG.getPalette(pPalette.value);
    const theme = pTheme.value.trim() || subTheme;
    const extra = pExtra.value.trim();
    const dims = RND.getTargetDimensions();

    const bgRuleMap = {
      scene: `WAJIB gambar latar penuh solid/gradient sinematik kaya kedalaman (gunakan FX.canvas.ensureCleanBackdrop atau radial+linear gradient dari palette.bg). DILARANG membiarkan kanvas transparan agar 0% noise saat ekspor MP4.`,
      dark: `WAJIB gunakan latar Dark Studio elegan (${pal.bg} dengan radial ambient glow lembut di belakang objek utama) agar efek rim-light & bloom tampil mewah dan bebas noise.`,
      greenscreen: "WAJIB gunakan latar belakang hijau murni #00FF00 (Green Screen Chroma Key) tepat di awal frame tanpa gradient/bayangan ke background dan tanpa elemen warna hijau pada objek utama.",
      light: "WAJIB gunakan latar Clean Bright Studio (#f8fafc ke #e2e8f0) dengan contact shadow abu-abu lembut di bawah objek utama agar tampak bersih seperti iklan Apple/Korporat."
    };

    let contract = "";
    if (eng.id === "svg") {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript yang diakhiri: return \`<svg xmlns="http://www.w3.org/2000/svg" width="\${w}" height="\${h}" viewBox="0 0 \${w} \${h}">...</svg>\`;`,
        `2. Variabel aktif: w, h, t, progress (0..1), palette (bg, primary, secondary, accent, support), style, rng, EASE, FX.`,
        `3. Filter Pro sudah disuntikkan otomatis: gunakan filter="url(#msProGlow)" untuk elemen cahaya dan filter="url(#msProSoftShadow)" untuk bayangan jatuh lembut, plus <linearGradient>/<radialGradient> di <defs> agar tidak flat.`
      ].join("\n");
    } else if (eng.id === "canvas") {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript untuk menggambar 1 frame Canvas 2D (TANPA <html>, <script>, atau requestAnimationFrame).`,
        `2. Variabel aktif: ctx, w, h, t, progress (0..1), palette (bg, primary, secondary, accent, support), style, rng, EASE, FX.`,
        `3. Manfaatkan helper Pro v8.0 yang SUDAH TERSEDIA di objek FX & EASE:`,
        `   - Easing Pro: EASE.easeOutExpo(u), EASE.easeInOutCubic(u), EASE.spring(u, 180, 14), EASE.easeOutBack(u), EASE.stagger(progress, i, total), EASE.loopWave(progress, freq, phase), EASE.loopPulse(progress, freq, phase), EASE.loopEnterHoldExit(progress, 0.16, 0.84).`,
        `   - Visual Pro: FX.canvas.ensureCleanBackdrop(ctx, w, h, topCol, botCol), FX.canvas.drawGlassCard(ctx, x, y, cw, ch, r, { accentColor, sweepProgress }), FX.canvas.drawGlowOrb(ctx, x, y, r, color, alpha), FX.canvas.drawPlexusNetwork(ctx, pts, opts), FX.canvas.drawDataPulsePath(ctx, pts, prog, opts), FX.camera.apply25DCamera(ctx, w, h, progress, { zoomAmp: 0.03, panX: 12, panY: 6, tiltDeg: 0.4 }).`
      ].join("\n");
    } else if (eng.id === "css") {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript untuk mode CSS Motion yang menggambar tipografi & UI glassmorphism tajam langsung di ctx (lebih tajam saat render 1080p/4K).`,
        `2. Variabel aktif: ctx, w, h, t, progress (0..1), palette, style, rng, cssConfig (title, subtitle, badge), EASE, FX.`,
        `3. Gunakan FX.canvas.drawGlassCard(), EASE.easeOutExpo(), dan EASE.stagger() untuk transisi teks & kartu UI ala Apple/Opal.`
      ].join("\n");
    } else if (eng.id === "webgl") {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript Three.js (TANPA membuat WebGLRenderer/Scene baru — Motion Studio v8.0 sudah mengaktifkan ACESFilmicToneMapping, Soft Shadows PCF, dan 3-Point Studio Lighting + Rim Light secara otomatis!).`,
        `2. Variabel aktif: THREE, scene, camera, group, t, progress (0..1), palette, style, rng, store, EASE, FX.`,
        `3. WAJIB buat seluruh geometri, material, dan lantai bayangan SEKALI SAJA di dalam: if (!store.ready) { store.ready = true; ... group.add(...); } lalu animasikan properti position/rotation/scale di luar blok if.`,
        `4. Gunakan material berkualitas studio: FX.three.makeClayMaterial(THREE, color), FX.three.makeGlassMaterial(THREE, color), FX.three.makeMetallicMaterial(THREE, color), FX.three.makeGlowMaterial(THREE, color, 1.4), serta tambahkan alas/panggung penerima bayangan (receiveShadow = true) agar contact shadow tampak nyata ala Blender.`,
        `5. Gerakkan kamera secara orbital tenang & mulus dengan: const cam = FX.camera.getOrbitPose(progress, { radius: 6.2, height: 2.2, arc: 0.35, dollyAmp: 0.25 }); camera.position.set(cam.x, cam.y, cam.z); camera.lookAt(0, 0, 0);`
      ].join("\n");
    } else if (eng.id === "hybrid") {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript untuk mode Hybrid Multi-Layer.`,
        `2. Variabel aktif: ctx, w, h, t, progress (0..1), palette, style, rng, helpers (drawBg, drawCanvas, drawSvg, drawWebgl, drawCss, drawAssets), EASE, FX.`,
        `3. Gabungkan latar sinematik + elemen 3D/vektor + kartu UI kaca FX.canvas.drawGlassCard() dengan gerak EASE.easeOutExpo & EASE.stagger.`
      ].join("\n");
    } else {
      contract = [
        `1. Kembalikan HANYA isi kode JavaScript untuk mode Aset PNG.`,
        `2. Variabel aktif: ctx, w, h, t, progress (0..1), palette, style, rng, layers, helpers (drawBg, drawAllLayers, drawLayer), EASE, FX.`,
        `3. Beri efek cahaya belakang (FX.canvas.drawGlowOrb), contact shadow di bawah layer, dan gerak membal EASE.spring() / EASE.loopWave().`
      ].join("\n");
    }

    promptOutput.value = `Bertindaklah sebagai Senior Motion Designer (After Effects / Blender / Cinema 4D) dan Creative Coder ahli. Buatkan kode JavaScript animasi microstock KUALITAS PREMIUM (Shutterstock & Adobe Stock 4K Ready) untuk Motion Studio v8.0.

SPESIFIKASI PRODUKSI:
- Animation Engine: ${eng.name}
- Kategori & Sub-Tema: ${cat.name} — ${subTheme}
- Konsep Utama: ${theme}
- Gaya Visual: ${st.name} (${st.traits})
- Palet Warna (${pal.name}): ${pal.promptDesc}
- Latar Belakang: ${bgRuleMap[bgMode]}
- Target Output: ${dims.w}×${dims.h} (${appState.fps} FPS), Durasi ${appState.dur} detik, 100% Seamless Loop${extra ? `\n- Catatan Khusus: ${extra}` : ""}

ARAHAN KUALITAS VISUAL PRO (v8.0):
- ${REF_STYLE_GUIDES[refKey] || REF_STYLE_GUIDES.auto}
- WAJIB 5 LAPISAN KEDALAMAN: (1) Background studio/atmosfer solid kaya gradasi, (2) Elemen kedalaman midground/grid/siluet, (3) Objek Hero detail tinggi dengan shading radial/linear, highlight tepi (rim-light), dan contact shadow di lantai/panggung, (4) Elemen sekunder/mikro yang bergerak bergantian (stagger), (5) Partikel cahaya/bokeh halus dengan additive blending (lighter/screen).
- ANTI-KAKU (PRO MOTION): DILARANG gerakan linear kaku atau semua elemen muncul serentak. Wajib gunakan kurva non-linear EASE.spring(), EASE.easeOutExpo(), EASE.stagger(), serta secondary motion (pantulan halus, rotasi mikro, dan pergerakan kamera lembut).

ATURAN TEKNIS KETAT (WAJIB DIPATUHI AGAR 0 ERROR & 0 NOISE):
${contract}
- SEAMLESS LOOP 100%: Semua posisi, rotasi, warna, dan partikel saat progress === 0 HARUS identik persis dengan progress === 1 (wajib berbasis kelipatan progress * Math.PI * 2 — JANGAN gunakan nilai waktu t yang tidak berulang!).
- ANTI-FLICKER / ANTI-NOISE: DILARANG KERAS memanggil Math.random() di dalam render loop! Gunakan HANYA fungsi rng() deterministik yang tersedia agar partikel/objek tidak berkedip kasar.
- RESPONSIF MULTI-RESOLUSI: Semua koordinat & ukuran WAJIB proporsional memakai w, h, dan const s = Math.min(w, h) (JANGAN hardcode piksel 640x360).
- AMAN KOMERSIAL MICROSTOCK: Tanpa logo merek nyata, tanpa wajah manusia realistis, tanpa teks panjang berantakan.
- OUTPUT BERSIH: Berikan HANYA 1 blok kode JavaScript siap tempel langsung ke Motion Studio (tanpa penjelasan panjang).`;
  }

  [pEngine, pCategory, pSubTheme, pRefStyle, pBgStyle, pStyle, pPalette].forEach((el) => {
    if (!el) return;
    el.addEventListener("change", () => {
      if (el === pCategory) refreshSubThemes();
      buildAIPrompt();
    });
  });

  $("btnBuildPrompt").addEventListener("click", () => { buildAIPrompt(); showToast("Master Prompt v8.0 diperbarui!"); });
  $("btnCopyPrompt").addEventListener("click", async () => {
    buildAIPrompt();
    try { await navigator.clipboard.writeText(promptOutput.value); } catch (e) { promptOutput.select(); document.execCommand("copy"); }
    showToast("Master Prompt v8.0 disalin!");
  });

  // 7. SETTING, RENDER, SEED BATCH & BULK FILE RENDER
  function updateSummaryAndWarnings() {
    const resInfo = RND.applyResolution(appState.resPreset, appState.previewQual, false);
    const fmt = RND.getFormatInfo(), cap = RND.checkDeviceCapability(appState.resPreset, appState.fps, appState.mode);
    sumDim.textContent = `${(CFG.ENGINES[appState.mode] || {}).short} • ${resInfo.targetWidth}×${resInfo.targetHeight}`;
    sumTime.textContent = `${appState.dur}s • ${appState.fps} FPS • ${appState.speed}x`;
    sumFormat.textContent = fmt.label;
    sumBitrate.textContent = `${Math.round(appState.bitrate / 1000000)} Mbps • Seed #${appState.seed}`;
    [deviceWarningBox, renderWarningBox].forEach((box) => {
      if (cap.message) { box.style.display = "block"; box.textContent = (cap.level === "danger" ? "⛔ " : "⚠️ ") + cap.message; }
      else box.style.display = "none";
    });
    RND.drawFrameNow(buildRenderStateSnapshot());
  }

  function syncSettingsFromUI() {
    appState.resPreset = optResPreset.value;
    appState.dur = Math.max(5, Math.min(60, parseInt(optDuration.value, 10) || 10));
    appState.fps = parseInt(optFps.value, 10) || 30;
    appState.previewQual = optPreviewQual.value;
    appState.speed = parseFloat(optSpeed.value) || 1; valSpeed.textContent = `${appState.speed}x`;
    appState.seed = parseInt(optSeed.value, 10) || 1337;
    appState.seamless = optSeamless.checked;
    appState.bgOpt = { mode: optBgMode.value, color: optBgColor.value };
    appState.bitrate = parseInt(optBitrate.value, 10) || 16000000;
    appState.grain = parseInt(optGrain.value, 10) || 0; grainLabel.textContent = `${appState.grain}%`;
    if (optProEnabled) {
      appState.proFx = {
        enabled: optProEnabled.checked,
        bloom: parseInt(optBloom.value, 10) || 0,
        vignette: parseInt(optVignette.value, 10) || 0,
        proLighting: optProLighting.checked,
        antiNoiseLock: optAntiNoise.checked,
        cameraBreath: optCameraBreath.checked
      };
      if (valBloom) valBloom.textContent = `${appState.proFx.bloom}%`;
      if (valVignette) valVignette.textContent = `${appState.proFx.vignette}%`;
    }
    updateSummaryAndWarnings(); saveAutoState();
  }
  [optResPreset, optDuration, optFps, optPreviewQual, optSpeed, optSeed, optSeamless, optBgMode, optBgColor, optBitrate, optGrain, optProEnabled, optBloom, optVignette, optProLighting, optAntiNoise, optCameraBreath].forEach((el) => {
    if (!el) return;
    el.addEventListener("input", syncSettingsFromUI); el.addEventListener("change", syncSettingsFromUI);
  });

  function applyProFxToUI() {
    if (!optProEnabled) return;
    const p = appState.proFx || { enabled: true, bloom: 28, vignette: 18, proLighting: true, antiNoiseLock: true, cameraBreath: false };
    optProEnabled.checked = Boolean(p.enabled);
    optBloom.value = p.bloom; if (valBloom) valBloom.textContent = `${p.bloom}%`;
    optVignette.value = p.vignette; if (valVignette) valVignette.textContent = `${p.vignette}%`;
    optProLighting.checked = Boolean(p.proLighting);
    optAntiNoise.checked = Boolean(p.antiNoiseLock);
    optCameraBreath.checked = Boolean(p.cameraBreath);
  }

  const PRO_FX_PRESETS = {
    cinematic: { enabled: true, bloom: 34, vignette: 24, proLighting: true, antiNoiseLock: true, cameraBreath: false },
    clay3d:    { enabled: true, bloom: 20, vignette: 14, proLighting: true, antiNoiseLock: true, cameraBreath: false },
    corporate: { enabled: true, bloom: 0,  vignette: 0,  proLighting: true, antiNoiseLock: true, cameraBreath: false },
    off:       { enabled: false, bloom: 0, vignette: 0,  proLighting: false, antiNoiseLock: true, cameraBreath: false }
  };

  document.querySelectorAll(".pro-preset-btn[data-pro-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".pro-preset-btn[data-pro-preset]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      const preset = PRO_FX_PRESETS[btn.dataset.proPreset];
      if (preset) {
        appState.proFx = { ...appState.proFx, ...preset };
        applyProFxToUI();
        updateSummaryAndWarnings();
        saveAutoState();
        showToast(`Profil Pro FX: ${btn.textContent.trim()}`);
      }
    });
  });

  function rollNewSeed() {
    appState.seed = Math.floor(1000 + Math.random() * 89999);
    optSeed.value = appState.seed; updateSummaryAndWarnings(); saveAutoState();
    showToast(`Seed diacak: #${appState.seed}`);
  }
  $("btnRollSeed").addEventListener("click", rollNewSeed);
  btnRandomSeedQuick.addEventListener("click", rollNewSeed);

  function setRenderBusyUI(busy) {
    statusBadge.textContent = busy ? "● Merekam" : (RND.isPlaying() ? "Berjalan" : "Jeda");
    statusBadge.classList.toggle("recording", busy);
    btnStartRender.disabled = busy; btnStartSeedBatch.disabled = busy;
    btnStartBulk.disabled = busy || !appState.bulkQueue.length;
    btnCancelRender.style.display = busy ? "inline-flex" : "none"; btnPlayPause.disabled = busy;
  }

  async function runSingleRender(prefixOverride) {
    if (appState.mode === "asset" && !isCustomOn("asset") && !ENG.asset.store.layers.length) {
      alert("Upload minimal 1 gambar di tab Studio (Aset PNG) terlebih dahulu."); return { ok: false };
    }
    if (isCustomOn(appState.mode) && !compileActiveCustomCode()) {
      alert("Kode kustom masih error. Periksa tab Studio."); return { ok: false };
    }
    setRenderBusyUI(true); resultBox.style.display = "none"; appState.lastRenderedFile = null; btnShareVideo.style.display = "none";
    const res = await RND.renderVideoAsync({
      presetId: appState.resPreset, fps: appState.fps, bitrate: appState.bitrate, dur: appState.dur,
      filePrefix: prefixOverride || `ms8-${appState.mode}-${appState.styleId}-s${appState.seed}`,
      onProgress: (pct) => { progressBar.style.width = `${pct}%`; progressText.textContent = `Merekam ${appState.mode.toUpperCase()}... ${pct}%`; }
    });
    setRenderBusyUI(false);
    if (!res.ok) {
      progressBar.style.width = "0%"; progressText.textContent = res.cancelled ? "Render dibatalkan." : (res.reason || "Gagal merekam.");
      if (!res.cancelled && res.reason) alert(res.reason); return res;
    }
    resultTitle.textContent = `✅ Selesai! (${res.sizeMB} MB • ${res.formatLabel})`;
    resultVideo.src = res.url; downloadBtn.href = res.url; downloadBtn.download = res.fileName;
    resultBox.style.display = "flex"; progressText.textContent = "Selesai! Video siap diunduh (100%)";
    if (res.fileObj && navigator.canShare && navigator.canShare({ files: [res.fileObj] })) { appState.lastRenderedFile = res.fileObj; btnShareVideo.style.display = "inline-flex"; }
    downloadBtn.click();
    return res;
  }

  btnStartRender.addEventListener("click", () => runSingleRender());
  btnCancelRender.addEventListener("click", () => RND.cancelRender());
  btnShareVideo.addEventListener("click", async () => { if (appState.lastRenderedFile) try { await navigator.share({ files: [appState.lastRenderedFile], title: "Hasil Motion Studio v7.3" }); } catch (e) {} });

  btnStartSeedBatch.addEventListener("click", async () => {
    const count = Math.max(2, Math.min(5, parseInt(optBatchCount.value, 10) || 3));
    RND.setBatchRunning(true);
    for (let i = 1; i <= count; i++) {
      if (RND.isBatchAborted()) break;
      appState.seed = Math.floor(1000 + Math.random() * 89999); optSeed.value = appState.seed;
      progressText.textContent = `Batch Variasi ${i}/${count} (Seed #${appState.seed})...`;
      const r = await runSingleRender(`batch-${i}-${appState.mode}-seed${appState.seed}`);
      if (!r.ok) break;
      await new Promise((done) => setTimeout(done, 700));
    }
    RND.setBatchRunning(false); showToast("Batch Variasi Seed selesai!");
  });

  function renderBulkList() {
    bulkList.innerHTML = "";
    appState.bulkQueue.forEach((it) => {
      const row = document.createElement("div"); row.className = "bulk-item";
      const cls = it.status === "Selesai" ? "done" : (it.status === "Merekam" ? "active" : (it.status === "Error" ? "err" : ""));
      row.innerHTML = `<span style="overflow:hidden; text-overflow:ellipsis; white-space:nowrap; max-width:68%;"></span><span class="bulk-status ${cls}">${it.status}</span>`;
      row.firstElementChild.textContent = `[${it.mode.toUpperCase()}] ${it.name}`;
      bulkList.appendChild(row);
    });
    btnStartBulk.textContent = `🚀 Mulai Antrean (${appState.bulkQueue.length})`;
    btnStartBulk.disabled = !appState.bulkQueue.length || RND.isRendering();
  }

  bulkFileInput.addEventListener("change", async (e) => {
    appState.bulkQueue = [];
    for (const f of Array.from(e.target.files || [])) {
      const text = await f.text();
      appState.bulkQueue.push({ name: f.name.replace(/\.(txt|js|svg)$/i, ""), mode: (/\.svg$/i.test(f.name) || /<svg\b/i.test(text)) ? "svg" : "canvas", code: text, status: "Menunggu" });
    }
    renderBulkList();
  });
  btnClearBulk.addEventListener("click", () => { if (!RND.isBatchRunning()) { appState.bulkQueue = []; bulkFileInput.value = ""; renderBulkList(); } });
  btnStartBulk.addEventListener("click", async () => {
    if (!appState.bulkQueue.length) return;
    RND.setBatchRunning(true);
    for (let i = 0; i < appState.bulkQueue.length; i++) {
      if (RND.isBatchAborted()) break;
      const item = appState.bulkQueue[i]; item.status = "Merekam"; renderBulkList();
      codeInput.value = item.code; appState.customEnabled[item.mode] = true;
      setMode(item.mode, { skipSaveDraft: true, keepCodeInput: true });
      if (!compileActiveCustomCode()) { item.status = "Error"; renderBulkList(); continue; }
      const r = await runSingleRender(item.name);
      item.status = r.ok ? "Selesai" : "Error"; renderBulkList();
      await new Promise((done) => setTimeout(done, 700));
    }
    RND.setBatchRunning(false); showToast("Antrean Bulk selesai!");
  });

  // 8. SAVE / LOAD PROJECTS & BACKUP / RESTORE JSON
  function saveAutoState() { try { localStorage.setItem(KEY_AUTO, JSON.stringify(appState)); } catch (e) {} }

  function loadAutoState() {
    try {
      const raw = localStorage.getItem(KEY_AUTO); if (!raw) return;
      const d = JSON.parse(raw);
      if (d.mode && CFG.ENGINES[d.mode]) appState.mode = d.mode === "asset" ? "canvas" : d.mode;
      if (d.categoryId && CFG.CATEGORIES[d.categoryId]) appState.categoryId = d.categoryId;
      if (d.styleId && CFG.STYLES[d.styleId]) appState.styleId = d.styleId;
      if (d.paletteId && CFG.PALETTES[d.paletteId]) appState.paletteId = d.paletteId;
      if (d.customEnabled) appState.customEnabled = { ...appState.customEnabled, ...d.customEnabled };
      else if (typeof d.useCustomCode === "boolean") appState.customEnabled[appState.mode] = d.useCustomCode;
      if (d.drafts) appState.drafts = { ...appState.drafts, ...d.drafts };
      if (d.seed) appState.seed = d.seed; if (d.speed) appState.speed = d.speed;
      if (typeof d.seamless === "boolean") appState.seamless = d.seamless;
      if (d.dur) appState.dur = d.dur; if (d.fps) appState.fps = d.fps;
      if (d.resPreset && RND.RESOLUTION_PRESETS[d.resPreset]) appState.resPreset = d.resPreset;
      if (d.previewQual) appState.previewQual = d.previewQual; if (d.bitrate) appState.bitrate = d.bitrate;
      if (d.grain !== undefined) appState.grain = d.grain; if (d.bgOpt) appState.bgOpt = d.bgOpt;
      if (d.proFx) appState.proFx = { ...appState.proFx, ...d.proFx };
      if (d.cssConfig) appState.cssConfig = { ...appState.cssConfig, ...d.cssConfig };
      if (d.webglConfig) appState.webglConfig = { ...appState.webglConfig, ...d.webglConfig };
      if (d.hybridConfig) appState.hybridConfig = { ...appState.hybridConfig, ...d.hybridConfig };
    } catch (e) {}
  }

  function getProjects() { try { return JSON.parse(localStorage.getItem(KEY_PROJ) || "[]"); } catch (e) { return []; } }

  function renderProjectList() {
    const list = getProjects();
    if (!list.length) { projectList.innerHTML = `<div style="font-size:11px; color:var(--text-muted); text-align:center; padding:8px;">Belum ada proyek tersimpan.</div>`; return; }
    projectList.innerHTML = "";
    list.forEach((p) => {
      const pm = p.mode || "canvas";
      const row = document.createElement("div"); row.className = "project-item";
      row.innerHTML = `<div class="project-meta"><div class="project-name"><span class="mini-tag ${pm !== "canvas" ? pm : ""}">${pm.toUpperCase()}</span><span class="pt" style="overflow:hidden; text-overflow:ellipsis;"></span></div><div class="project-date"></div></div><div style="display:flex; gap:5px;"><button class="btn btn-primary btn-xs btn-open">Buka</button><button class="btn btn-danger btn-xs btn-del">✕</button></div>`;
      row.querySelector(".pt").textContent = p.name; row.querySelector(".project-date").textContent = p.date || "";
      row.querySelector(".btn-open").addEventListener("click", () => {
        if (p.styleId && CFG.STYLES[p.styleId]) { appState.styleId = p.styleId; optStyle.value = p.styleId; }
        if (p.paletteId && CFG.PALETTES[p.paletteId]) { appState.paletteId = p.paletteId; optPalette.value = p.paletteId; }
        if (p.seed) { appState.seed = p.seed; optSeed.value = p.seed; }
        if (p.cssConfig) { appState.cssConfig = p.cssConfig; cssPreset.value = p.cssConfig.preset; cssTitle.value = p.cssConfig.title; cssSubtitle.value = p.cssConfig.subtitle; cssBadge.value = p.cssConfig.badge; }
        if (p.webglConfig) { appState.webglConfig = p.webglConfig; webglPreset.value = p.webglConfig.preset; webglWireframe.checked = Boolean(p.webglConfig.wireframe); }
        if (p.hybridConfig) { appState.hybridConfig = p.hybridConfig; hybridCombo.value = p.hybridConfig.combo; }
        if (p.code) { codeInput.value = p.code; appState.customEnabled[pm] = true; }
        else { appState.customEnabled[pm] = false; }
        setMode(pm, { skipSaveDraft: true, keepCodeInput: Boolean(p.code) });
        showToast(`Membuka "${p.name}"`);
      });
      row.querySelector(".btn-del").addEventListener("click", () => { try { localStorage.setItem(KEY_PROJ, JSON.stringify(getProjects().filter((x) => x.id !== p.id))); } catch (e) {} renderProjectList(); });
      projectList.appendChild(row);
    });
  }

  $("btnSaveProject").addEventListener("click", () => {
    const name = projectNameInput.value.trim() || `${appState.mode.toUpperCase()} ${new Date().toLocaleTimeString("id-ID")}`;
    const list = getProjects();
    list.unshift({
      id: Date.now(), name, mode: appState.mode,
      styleId: appState.styleId, paletteId: appState.paletteId, seed: appState.seed,
      cssConfig: { ...appState.cssConfig }, webglConfig: { ...appState.webglConfig }, hybridConfig: { ...appState.hybridConfig },
      code: isCustomOn(appState.mode) ? ENG.cleanCodeFromAI(codeInput.value) : "",
      date: new Date().toLocaleString("id-ID", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })
    });
    try { localStorage.setItem(KEY_PROJ, JSON.stringify(list.slice(0, 60))); projectNameInput.value = ""; renderProjectList(); showToast(`"${name}" tersimpan!`); }
    catch (e) { alert("Penyimpanan browser penuh. Backup ke JSON lalu hapus proyek lama."); }
  });

  $("btnBackupJson").addEventListener("click", () => {
    const payload = { app: "Motion Studio", version: "7.3", exportedAt: new Date().toISOString(), projects: getProjects(), markedKeywords: Array.from(TRD.state.markedIds), customKeywords: TRD.state.customTrends, savedIdeas: TRD.state.savedIdeas };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" }));
    const a = document.createElement("a"); a.href = url; a.download = `motion-studio-v7-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast("Backup JSON diunduh!");
  });

  $("btnRestoreJson").addEventListener("click", () => importJsonInput.click());
  importJsonInput.addEventListener("change", async (e) => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    try {
      const parsed = JSON.parse(await f.text());
      const incoming = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.projects) ? parsed.projects : []);
      const cur = getProjects(), ids = new Set(cur.map((x) => x.id));
      let added = 0;
      incoming.forEach((p, idx) => { if (p && p.name) { cur.unshift({ ...p, id: ids.has(p.id) ? (Date.now() + idx) : (p.id || Date.now() + idx) }); added++; } });
      localStorage.setItem(KEY_PROJ, JSON.stringify(cur.slice(0, 60)));
      if (Array.isArray(parsed.markedKeywords)) parsed.markedKeywords.forEach((id) => TRD.state.markedIds.add(id));
      if (Array.isArray(parsed.savedIdeas)) { const sIds = new Set(TRD.state.savedIdeas.map((s) => s.id)); parsed.savedIdeas.forEach((s) => { if (s && !sIds.has(s.id)) TRD.state.savedIdeas.push(s); }); }
      TRD.saveLocalData(); renderProjectList(); renderTrendDashboard(); showToast(`Restore berhasil (+${added} proyek)!`);
    } catch (err) { alert("Gagal Restore JSON: " + err.message); }
    finally { importJsonInput.value = ""; }
  });

  // PLAYER BUTTONS (Aman dari double-toggle jika index.html sudah memakai onclick="window.msTogglePlay()")
  if (btnPlayPause && !btnPlayPause.getAttribute("onclick")) {
    btnPlayPause.onclick = () => {
      if (RND.isRendering()) return;
      const next = !RND.isPlaying();
      RND.setPlaying(next);
      btnPlayPause.textContent = next ? "⏸ Pause" : "▶ Play";
      statusBadge.textContent = next ? "Berjalan" : "Jeda";
    };
  }
  btnRestart.addEventListener("click", () => RND.restartTime(buildRenderStateSnapshot()));

  // 9. BOOTSTRAP
  initDropdowns();
  loadAutoState();
  optCategory.value = appState.categoryId; optStyle.value = appState.styleId; optPalette.value = appState.paletteId;
  optResPreset.value = appState.resPreset; optDuration.value = appState.dur; optFps.value = appState.fps;
  optPreviewQual.value = appState.previewQual; optSpeed.value = appState.speed; valSpeed.textContent = `${appState.speed}x`;
  optSeed.value = appState.seed; optSeamless.checked = appState.seamless;
  optBgMode.value = appState.bgOpt.mode; optBgColor.value = appState.bgOpt.color;
  optBitrate.value = appState.bitrate; optGrain.value = appState.grain; grainLabel.textContent = `${appState.grain}%`;
  applyProFxToUI();
  cssPreset.value = appState.cssConfig.preset; cssTitle.value = appState.cssConfig.title;
  cssSubtitle.value = appState.cssConfig.subtitle; cssBadge.value = appState.cssConfig.badge;
  webglPreset.value = appState.webglConfig.preset; webglWireframe.checked = Boolean(appState.webglConfig.wireframe);
  hybridCombo.value = appState.hybridConfig.combo;
  codeInput.value = appState.drafts[appState.mode] || ENG.getSampleCode(appState.mode);

  RND.init(canvas, {
    getState: buildRenderStateSnapshot,
    onTick: (cur, dur) => {
      timeDisplay.textContent = `${cur.toFixed(1)}s / ${dur.toFixed(1)}s`;
      const err = ENG.getLastError();
      if (err) { showCodeError(err); ENG.clearLastError(); }
    }
  });

  setMode(appState.mode, { skipSaveDraft: true, keepCodeInput: true });
  renderProjectList();
  renderTrendDashboard();
  buildAIPrompt();

  if (navigator.onLine) {
    TRD.refreshResearch(appState.period).then(() => renderTrendDashboard());
  }
})();
