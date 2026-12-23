// =========================================================================
// MOTION STUDIO v7.0 — METADATA, SEO & ADOBE STOCK CSV GENERATOR
// Restored & Upgraded from v6.0 ("Deskripsi & CSV" sub-tab inside Render)
// Adobe Stock CSV spec: Filename,Title,Keywords,Category,Releases (UTF-8)
// =========================================================================

window.MS_METADATA = (function () {
  const KEY_QUEUE = "ms_v7_meta_queue";
  const $ = (id) => document.getElementById(id);

  // Pastikan elemen sub-tab sudah ada di DOM
  if (!$("btnSubRender") || !$("btnSubMeta")) return null;

  const CFG = window.MS_CONFIG || {};
  const RND = window.MS_RENDERER || {};

  // 21 Kategori Resmi Adobe Stock (Numeric ID 1 - 21)
  const ADOBE_CATEGORIES = [
    { id: 1,  name: "1 - Animals" },
    { id: 2,  name: "2 - Buildings and Architecture" },
    { id: 3,  name: "3 - Business" },
    { id: 4,  name: "4 - Drinks" },
    { id: 5,  name: "5 - The Environment" },
    { id: 6,  name: "6 - States of Mind" },
    { id: 7,  name: "7 - Food" },
    { id: 8,  name: "8 - Graphic Resources" },
    { id: 9,  name: "9 - Hobbies and Leisure" },
    { id: 10, name: "10 - Industry" },
    { id: 11, name: "11 - Landscapes" },
    { id: 12, name: "12 - Lifestyle" },
    { id: 13, name: "13 - People" },
    { id: 14, name: "14 - Plants and Flowers" },
    { id: 15, name: "15 - Culture and Religion" },
    { id: 16, name: "16 - Science" },
    { id: 17, name: "17 - Social Issues" },
    { id: 18, name: "18 - Sports" },
    { id: 19, name: "19 - Technology" },
    { id: 20, name: "20 - Transport" },
    { id: 21, name: "21 - Travel" }
  ];

  // Pemetaan otomatis dari 15 kategori Motion Studio ke ID Adobe Stock
  const CAT_MAP = {
    abstract_bg: 8,
    business_infographics: 3,
    tech_ai: 19,
    nature_env: 5,
    space_astronomy: 16,
    titles_typo: 8,
    motion_overlays: 8,
    seasonal_cultural: 15,
    education_science: 16,
    medical_health: 16,
    architecture_const: 2,
    food_beverage: 7,
    finance_economy: 3,
    transport_industry: 20,
    social_marketing: 8
  };

  // Kata kunci Inggris spesifik per kategori (diurutkan komersial & singular)
  const CAT_KEYWORDS = {
    abstract_bg: ["abstract", "background", "flowing", "wallpaper", "backdrop", "gradient", "geometric", "modern"],
    business_infographics: ["business", "infographic", "chart", "growth", "analytics", "data", "corporate", "report"],
    tech_ai: ["technology", "artificial intelligence", "ai", "digital", "data", "network", "future", "cyber"],
    nature_env: ["nature", "environment", "eco", "green", "sustainability", "renewable", "clean energy", "planet"],
    space_astronomy: ["space", "astronomy", "galaxy", "orbit", "planet", "cosmos", "universe", "science"],
    titles_typo: ["title", "typography", "kinetic", "text", "lower third", "opener", "headline", "broadcast"],
    motion_overlays: ["overlay", "bokeh", "particle", "light leak", "sparkle", "glow", "effect", "transition"],
    seasonal_cultural: ["holiday", "celebration", "festive", "seasonal", "greeting", "event", "culture", "decoration"],
    education_science: ["education", "science", "learning", "research", "school", "study", "concept", "diagram"],
    medical_health: ["medical", "healthcare", "health", "biotech", "dna", "science", "clinic", "wellness"],
    architecture_const: ["architecture", "building", "construction", "city", "urban", "blueprint", "smart city", "design"],
    food_beverage: ["food", "drink", "culinary", "kitchen", "menu", "restaurant", "organic", "fresh"],
    finance_economy: ["finance", "economy", "fintech", "market", "money", "investment", "banking", "payment"],
    transport_industry: ["transport", "logistics", "supply chain", "industry", "shipping", "delivery", "global trade", "cargo"],
    social_marketing: ["social media", "marketing", "promotion", "promo", "banner", "advertising", "brand", "content"]
  };

  const COMMON_MOTION_KW = [
    "seamless loop", "looping", "motion graphics", "animation", "animated",
    "loop", "minimalist", "clean", "modern", "video", "clip", "footage",
    "template", "presentation", "commercial", "digital art", "visual",
    "no people", "nobody", "smooth", "dynamic", "creative"
  ];

  // Referensi DOM
  const btnSubRender = $("btnSubRender");
  const btnSubMeta = $("btnSubMeta");
  const subRenderPanel = $("subRenderPanel");
  const subMetaPanel = $("subMetaPanel");

  const metaFilename = $("metaFilename");
  const metaSyncStatus = $("metaSyncStatus");
  const metaTopic = $("metaTopic");
  const metaAdobeCat = $("metaAdobeCat");
  const btnMetaFromStudio = $("btnMetaFromStudio");

  const btnMetaAutoEn = $("btnMetaAutoEn");
  const btnMetaPromptSeo = $("btnMetaPromptSeo");
  const metaSeoPromptWrap = $("metaSeoPromptWrap");
  const metaSeoPromptOut = $("metaSeoPromptOut");
  const btnCopySeoPrompt = $("btnCopySeoPrompt");

  const metaTitle = $("metaTitle");
  const metaTitleCount = $("metaTitleCount");
  const metaTitleWarn = $("metaTitleWarn");
  const btnCopyTitle = $("btnCopyTitle");

  const metaDesc = $("metaDesc");
  const metaDescCount = $("metaDescCount");
  const btnCopyDesc = $("btnCopyDesc");

  const metaKeywords = $("metaKeywords");
  const metaKwCount = $("metaKwCount");
  const btnCopyKw = $("btnCopyKw");

  const metaAutoQueue = $("metaAutoQueue");
  const btnMetaAddQueue = $("btnMetaAddQueue");
  const metaQueueCount = $("metaQueueCount");
  const metaQueueList = $("metaQueueList");
  const btnExportAdobeCsv = $("btnExportAdobeCsv");
  const btnExportExtCsv = $("btnExportExtCsv");
  const btnClearMetaQueue = $("btnClearMetaQueue");

  let toastTimer = null;
  function showToast(msg) {
    const el = $("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2300);
  }

  async function copyText(text, fallbackEl, label) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(`${label} disalin!`);
    } catch (e) {
      if (fallbackEl) {
        fallbackEl.select();
        try { document.execCommand("copy"); } catch (_) {}
      }
      showToast(`${label} disalin!`);
    }
  }

  // 1. INISIALISASI DROPDOWN 21 KATEGORI ADOBE STOCK
  function initAdobeCategories() {
    metaAdobeCat.innerHTML = "";
    ADOBE_CATEGORIES.forEach((c) => {
      const opt = document.createElement("option");
      opt.value = String(c.id);
      opt.textContent = c.name;
      metaAdobeCat.appendChild(opt);
    });
    metaAdobeCat.value = "8";
  }

  // 2. SWITCH SUB-TAB: RENDER VIDEO <-> DESKRIPSI & CSV
  function switchSubTab(target) {
    const isMeta = target === "meta";
    btnSubRender.className = "sub-tab-btn" + (!isMeta ? " active-render" : "");
    btnSubMeta.className = "sub-tab-btn" + (isMeta ? " active-meta" : "");
    subRenderPanel.style.display = isMeta ? "none" : "flex";
    subMetaPanel.style.display = isMeta ? "flex" : "none";
  }

  btnSubRender.addEventListener("click", () => switchSubTab("render"));
  btnSubMeta.addEventListener("click", () => switchSubTab("meta"));

  // 3. AMBIL KONTEKS AKTIF DARI STUDIO / SETTING
  function getStudioContext() {
    const catId = ($("optCategory") && $("optCategory").value) || "abstract_bg";
    const styleId = ($("optStyle") && $("optStyle").value) || "flat_vector";
    const palId = ($("optPalette") && $("optPalette").value) || "cyber_blue";
    const resId = ($("optResPreset") && $("optResPreset").value) || "fhd1080";
    const fps = ($("optFps") && $("optFps").value) || "30";
    const seamless = $("optSeamless") ? $("optSeamless").checked : true;
    const engineLabel = ($("modePill") && $("modePill").textContent) || "CANVAS 2D";

    const cat = CFG.getCategory ? CFG.getCategory(catId) : { name: "Abstract Backgrounds", keywords: "" };
    const style = CFG.getStyle ? CFG.getStyle(styleId) : { name: "Flat Vector" };
    const pal = CFG.getPalette ? CFG.getPalette(palId) : { name: "Cyber Blue" };
    const res = (RND.RESOLUTION_PRESETS && RND.RESOLUTION_PRESETS[resId])
      ? RND.RESOLUTION_PRESETS[resId]
      : { w: 1920, h: 1080, ratio: "16:9" };

    let resName = "Full HD 1080p";
    if (res.w >= 3840) resName = "4K UHD";
    else if (res.ratio === "9:16") resName = "Vertical Full HD 1080x1920";
    else if (res.ratio === "1:1") resName = "Square 1080x1080";
    else if (res.w === 1280) resName = "HD 720p";

    const aspectDesc = res.ratio === "9:16" ? "vertical" : (res.ratio === "1:1" ? "square" : "widescreen");

    return { catId, cat, style, pal, res, resName, aspectDesc, fps, seamless, engineLabel };
  }

  function syncTopicFromStudio() {
    const ctx = getStudioContext();
    const cssTitleVal = ($("cssTitle") && $("cssTitle").value.trim()) || "";
    const themeVal = ($("pTheme") && $("pTheme").value.trim()) || "";
    const isCssLike = /CSS|HYBRID/i.test(ctx.engineLabel);

    let suggested = "";
    if (isCssLike && cssTitleVal) suggested = cssTitleVal;
    else if (themeVal) suggested = themeVal.split("—")[0].trim();
    else suggested = `${ctx.cat.name} ${ctx.style.name}`;

    metaTopic.value = suggested.slice(0, 90);
    metaAdobeCat.value = String(CAT_MAP[ctx.catId] || 8);
    showToast("Topik & kategori disinkronkan!");
  }

  btnMetaFromStudio.addEventListener("click", syncTopicFromStudio);

  // 4. SANITASI KEYWORD & PENGHITUNG KARAKTER
  function parseKeywords(raw) {
    const seen = new Set();
    const list = [];
    String(raw || "")
      .split(/[,;\n]+/)
      .forEach((part) => {
        const clean = part.replace(/["<>]/g, "").replace(/\s+/g, " ").trim().toLowerCase();
        if (clean.length >= 2 && !seen.has(clean)) {
          seen.add(clean);
          list.push(clean);
        }
      });
    return list.slice(0, 49);
  }

  function updateCounters() {
    const tLen = metaTitle.value.length;
    metaTitleCount.textContent = `${tLen} / 200`;
    metaTitleCount.className = tLen > 200 ? "counter-err" : (tLen > 70 ? "counter-warn" : "counter-ok");
    metaTitleWarn.textContent = tLen > 70
      ? "Tips: Adobe Stock menyarankan judul singkat & faktual (kurang dari 70 karakter)."
      : "";

    const dLen = metaDesc.value.length;
    metaDescCount.textContent = `${dLen} karakter`;

    const kwList = parseKeywords(metaKeywords.value);
    metaKwCount.textContent = `${kwList.length} / 49`;
    metaKwCount.className = kwList.length > 49 ? "counter-err" : (kwList.length >= 15 ? "counter-ok" : "counter-warn");
  }

  [metaTitle, metaDesc, metaKeywords].forEach((el) => el.addEventListener("input", updateCounters));

  // 5. GENERATOR OTOMATIS BAHASA INGGRIS (EN)
  function toTitleCase(str) {
    return String(str || "")
      .replace(/[^\w\s-]/g, " ")
      .replace(/\s+/g, " ")
      .trim()
      .split(" ")
      .filter(Boolean)
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(" ");
  }

  function generateAutoMetadata(showFeedback = true) {
    const ctx = getStudioContext();
    let topic = metaTopic.value.trim();
    if (!topic) {
      syncTopicFromStudio();
      topic = metaTopic.value.trim() || `${ctx.cat.name} Animation`;
    }

    const topicClean = toTitleCase(topic);
    const styleName = ctx.style.name;
    const loopPhrase = ctx.seamless ? "Seamless Loop" : "Animation";
    const engineTag = /SVG/i.test(ctx.engineLabel)
      ? "vector"
      : (/WEBGL/i.test(ctx.engineLabel) ? "3D" : (/CSS/i.test(ctx.engineLabel) ? "kinetic typography" : "motion graphics"));

    // Judul singkat, faktual, tanpa koma (optimal untuk CSV Adobe Stock)
    let rawTitle = `${topicClean} ${styleName} ${loopPhrase}`;
    if (rawTitle.length > 195) rawTitle = rawTitle.slice(0, 195).trim();
    metaTitle.value = rawTitle;

    // Deskripsi lengkap untuk Freepik / Vecteezy / Pond5
    const resTag = `${ctx.resName} (${ctx.res.w}x${ctx.res.h}, ${ctx.fps}fps)`;
    const loopDesc = ctx.seamless ? "seamless loop animation" : "motion animation";
    metaDesc.value = `Clean and smooth ${resTag} ${ctx.aspectDesc} ${loopDesc} featuring ${topicClean.toLowerCase()} in ${styleName.toLowerCase()} style with ${ctx.pal.name.toLowerCase()} color palette. Crisp ${engineTag} asset ideal for commercial presentations, social media content, video backgrounds, and creative projects. No people, ready to use.`;

    // Susun keywords (maks 49, kata paling penting di 10 pertama!)
    const topicWords = topicClean.toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    const styleWords = styleName.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length >= 3);
    const catBase = CAT_KEYWORDS[ctx.catId] || [];
    const catExtra = String(ctx.cat.keywords || "").toLowerCase().split(/\s+/).filter((w) => w.length >= 3);
    const techKw = [
      ctx.res.w >= 3840 ? "4k" : "full hd",
      ctx.res.w >= 3840 ? "uhd" : "1080p",
      ctx.res.ratio === "9:16" ? "vertical" : (ctx.res.ratio === "1:1" ? "square" : "widescreen"),
      engineTag,
      `${styleName.toLowerCase().replace(/\s*\/\s*/g, " ")}`
    ];

    const combined = [
      topicClean.toLowerCase(),
      ...topicWords,
      ...styleWords,
      ...catBase,
      ...techKw,
      ...catExtra,
      ...COMMON_MOTION_KW
    ];
    const finalKw = parseKeywords(combined.join(", "));
    metaKeywords.value = finalKw.join(", ");

    // Set kategori Adobe Stock jika masih default
    if (!metaAdobeCat.value) metaAdobeCat.value = String(CAT_MAP[ctx.catId] || 8);

    updateCounters();
    if (showFeedback) showToast("Metadata EN otomatis dibuat!");
  }

  btnMetaAutoEn.addEventListener("click", () => generateAutoMetadata(true));

  // 6. PROMPT AI SEO (UNTUK HASIL METADATA LEBIH TAJAM DI GEMINI/CHATGPT)
  btnMetaPromptSeo.addEventListener("click", () => {
    const ctx = getStudioContext();
    const fname = metaFilename.value.trim() || "motion-video.mp4";
    const topic = metaTopic.value.trim() || ctx.cat.name;
    const catOpt = metaAdobeCat.options[metaAdobeCat.selectedIndex];
    const catText = catOpt ? catOpt.textContent : "8 - Graphic Resources";

    const prompt = `Buatkan metadata SEO microstock berbahasa Inggris yang akurat dan siap lolos kurasi untuk file video berikut:

DETAIL VIDEO:
- Nama File: ${fname}
- Topik / Objek Visual: ${topic}
- Gaya Visual: ${ctx.style.name}
- Palet Warna: ${ctx.pal.name}
- Spesifikasi: ${ctx.resName} (${ctx.res.w}×${ctx.res.h}), ${ctx.fps} FPS, ${ctx.seamless ? "Seamless Loop" : "Animasi standar"}
- Kategori Target Adobe Stock: ${catText}

FORMAT JAWABAN WAJIB:
1. Title (Inggris, faktual & deskriptif, idealnya 50–70 karakter, tanpa koma, tanpa nama merek).
2. Description (Inggris, 1–2 kalimat jelas untuk Freepik / Vecteezy / Pond5).
3. Keywords (Inggris, 25–35 kata paling relevan dipisahkan koma, MAKSIMAL 49, urutkan 10 kata paling penting di paling depan sesuai kata pada Title, gunakan kata benda tunggal).`;

    metaSeoPromptOut.value = prompt;
    metaSeoPromptWrap.style.display = "flex";
    copyText(prompt, metaSeoPromptOut, "Prompt AI SEO");
  });

  btnCopySeoPrompt.addEventListener("click", () => copyText(metaSeoPromptOut.value, metaSeoPromptOut, "Prompt AI SEO"));
  btnCopyTitle.addEventListener("click", () => copyText(metaTitle.value, metaTitle, "Judul"));
  btnCopyDesc.addEventListener("click", () => copyText(metaDesc.value, metaDesc, "Deskripsi"));
  btnCopyKw.addEventListener("click", () => copyText(metaKeywords.value, metaKeywords, "Keywords"));

  // 7. ANTREAN CSV & EXPORT UTF-8 (ADOBE STOCK + EXTENDED)
  function loadQueue() {
    try { return JSON.parse(localStorage.getItem(KEY_QUEUE) || "[]"); }
    catch (e) { return []; }
  }

  function saveQueue(arr) {
    try { localStorage.setItem(KEY_QUEUE, JSON.stringify(arr.slice(0, 500))); }
    catch (e) {}
  }

  function renderQueue() {
    const q = loadQueue();
    metaQueueCount.textContent = `${q.length} Video`;
    if (!q.length) {
      metaQueueList.innerHTML = `<div style="font-size:11px; color:var(--text-muted); text-align:center; padding:8px;">Belum ada baris metadata di antrean CSV.</div>`;
      return;
    }
    metaQueueList.innerHTML = "";
    q.forEach((row) => {
      const el = document.createElement("div");
      el.className = "meta-queue-item";
      el.innerHTML = `
        <div class="meta-q-info">
          <div class="meta-q-name"></div>
          <div class="meta-q-sub"></div>
        </div>
        <div style="display:flex; gap:4px;">
          <button class="btn btn-xs btn-primary btn-q-load">Muat</button>
          <button class="btn btn-xs btn-danger btn-q-del">✕</button>
        </div>
      `;
      el.querySelector(".meta-q-name").textContent = row.filename;
      el.querySelector(".meta-q-sub").textContent = `Kat ${row.category} • ${row.title}`;
      el.querySelector(".btn-q-load").addEventListener("click", () => {
        metaFilename.value = row.filename;
        metaTitle.value = row.title;
        metaDesc.value = row.description || "";
        metaKeywords.value = row.keywords;
        metaAdobeCat.value = String(row.category || 8);
        updateCounters();
        showToast("Baris metadata dimuat!");
      });
      el.querySelector(".btn-q-del").addEventListener("click", () => {
        const next = loadQueue().filter((x) => x.filename !== row.filename);
        saveQueue(next);
        renderQueue();
      });
      metaQueueList.appendChild(el);
    });
  }

  function addCurrentToQueue(silent = false) {
    const filename = metaFilename.value.trim();
    if (!filename) {
      if (!silent) showToast("Isi Nama File Video terlebih dahulu!");
      return false;
    }
    if (!metaTitle.value.trim() || !metaKeywords.value.trim()) {
      generateAutoMetadata(false);
    }

    const kwClean = parseKeywords(metaKeywords.value).join(", ");
    const row = {
      filename,
      title: metaTitle.value.replace(/\r?\n/g, " ").trim().slice(0, 200),
      description: metaDesc.value.replace(/\r?\n/g, " ").trim(),
      keywords: kwClean,
      category: parseInt(metaAdobeCat.value, 10) || 8,
      releases: ""
    };

    const q = loadQueue().filter((x) => x.filename !== filename);
    q.unshift(row);
    saveQueue(q);
    renderQueue();
    if (!silent) showToast(`Ditambahkan ke antrean CSV (${q.length} file)!`);
    return true;
  }

  btnMetaAddQueue.addEventListener("click", () => addCurrentToQueue(false));

  btnClearMetaQueue.addEventListener("click", () => {
    if (!loadQueue().length) return;
    if (confirm("Hapus seluruh antrean CSV tersimpan?")) {
      saveQueue([]);
      renderQueue();
      showToast("Antrean CSV dikosongkan.");
    }
  });

  function csvCell(val, forceQuote = false) {
    const s = String(val == null ? "" : val).replace(/\r?\n/g, " ").trim();
    if (forceQuote || /[",]/.test(s)) return '"' + s.replace(/"/g, '""') + '"';
    return s;
  }

  function downloadCsv(filename, content) {
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Export CSV Ketat Adobe Stock: Filename,Title,Keywords,Category,Releases
  btnExportAdobeCsv.addEventListener("click", () => {
    let rows = loadQueue();
    if (!rows.length) {
      if (!addCurrentToQueue(true)) {
        showToast("Belum ada data untuk diekspor!");
        return;
      }
      rows = loadQueue();
    }
    const lines = ["Filename,Title,Keywords,Category,Releases"];
    rows.forEach((r) => {
      // Hilangkan koma di Title agar tidak menggeser kolom CSV
      const safeTitle = String(r.title || "").replace(/,/g, " ").replace(/\s+/g, " ").trim().slice(0, 200);
      lines.push([
        csvCell(r.filename),
        csvCell(safeTitle),
        csvCell(r.keywords, true),
        csvCell(r.category),
        csvCell(r.releases || "")
      ].join(","));
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`adobe-stock-metadata-${stamp}.csv`, lines.join("\n"));
    showToast(`CSV Adobe Stock (${rows.length} baris) diunduh!`);
  });

  // Export CSV Extended untuk Freepik / Vecteezy / Pond5
  btnExportExtCsv.addEventListener("click", () => {
    let rows = loadQueue();
    if (!rows.length) {
      if (!addCurrentToQueue(true)) {
        showToast("Belum ada data untuk diekspor!");
        return;
      }
      rows = loadQueue();
    }
    const lines = ["Filename,Title,Description,Keywords,Category"];
    rows.forEach((r) => {
      lines.push([
        csvCell(r.filename),
        csvCell(r.title),
        csvCell(r.description || ""),
        csvCell(r.keywords, true),
        csvCell(r.category)
      ].join(","));
    });
    const stamp = new Date().toISOString().slice(0, 10);
    downloadCsv(`microstock-extended-metadata-${stamp}.csv`, lines.join("\n"));
    showToast(`CSV Extended (${rows.length} baris) diunduh!`);
  });

  // 8. AUTO-SINKRONISASI SETELAH VIDEO SELESAI DIRENDER (TANPA UBAH app.js!)
  const dlBtn = $("downloadBtn");
  let lastSynced = "";
  if (dlBtn && typeof MutationObserver !== "undefined") {
    const obs = new MutationObserver(() => {
      const href = dlBtn.getAttribute("href") || "";
      const fname = dlBtn.getAttribute("download") || "";
      if (!href.startsWith("blob:") || !fname || fname === lastSynced) return;
      lastSynced = fname;
      metaFilename.value = fname;
      metaSyncStatus.textContent = `Auto-sync: ${fname.slice(-20)}`;
      if (/\.webm$/i.test(fname)) {
        metaSyncStatus.textContent = "Format WebM (pastikan ekstensi sama saat upload)";
      }
      syncTopicFromStudio();
      generateAutoMetadata(false);
      if (metaAutoQueue && metaAutoQueue.checked) {
        addCurrentToQueue(true);
      }
    });
    obs.observe(dlBtn, { attributes: true, attributeFilter: ["download", "href"] });
  }

  // Bootstrap Awal
  initAdobeCategories();
  // Pemulihan otomatis antrean CSV lama dari v6.0 di localStorage
  function recoverOldV6Queue() {
    const skipKeys = new Set([
      KEY_QUEUE, "ms_v2_projects", "ms_v5_marked", "ms_v5_custom_trends",
      "ms_v7_saved_ideas", "ms_v7_live_cache", "ms_v7_autosave",
      "ms_v5_autosave", "ms_v4_autosave", "ms_v3_autosave", "ms_v2_autosave"
    ]);
    const current = loadQueue();
    const existingNames = new Set(current.map((x) => x.filename));
    let recovered = 0;

    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k || skipKeys.has(k)) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(k));
        const arr = Array.isArray(parsed)
          ? parsed
          : (parsed && (parsed.queue || parsed.items || parsed.list || parsed.data));
        if (!Array.isArray(arr) || !arr.length) continue;

        arr.forEach((it) => {
          if (!it || typeof it !== "object" || it.code || it.production) return;
          const fname = String(
            it.filename || it.fileName || it.file ||
            (typeof it.name === "string" && /\.(mp4|webm|mov)$/i.test(it.name) ? it.name : "")
          ).trim();
          const hasMeta = Boolean(it.title || it.judul || it.keywords || it.tags || it.description || it.desc);
          if (!fname || !hasMeta || existingNames.has(fname)) return;

          const rawKw = Array.isArray(it.keywords || it.tags)
            ? (it.keywords || it.tags).join(", ")
            : String(it.keywords || it.tags || it.keyword || "");

          current.push({
            filename: fname,
            title: String(it.title || it.judul || "").trim().slice(0, 200),
            description: String(it.description || it.desc || it.deskripsi || "").trim(),
            keywords: parseKeywords(rawKw).join(", "),
            category: parseInt(String(it.category || it.cat || it.categoryId || 8), 10) || 8,
            releases: String(it.releases || "")
          });
          existingNames.add(fname);
          recovered++;
        });
      } catch (e) {}
    }

    if (recovered > 0) {
      saveQueue(current);
      showToast(`${recovered} antrean CSV dari v6.0 berhasil dipulihkan!`);
    }
  }
  recoverOldV6Queue();

  renderQueue();
  updateCounters();

  return {
    switchSubTab,
    generateAutoMetadata,
    exportQueue: () => loadQueue()
  };

  })();
  
// === EXPORT KHUSUS VECTEEZY (v7.4 MANDIRI) ===
(function () {
  function getQueueSafe() {
    let best = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(k));
        const arr = Array.isArray(parsed)
          ? parsed
          : (parsed && (Array.isArray(parsed.queue) ? parsed.queue : (Array.isArray(parsed.items) ? parsed.items : null)));
        if (arr && arr.length > 0 && typeof arr[0] === "object" && arr[0] !== null) {
          const s = arr[0];
          const hasFile = ("filename" in s || "fileName" in s || "Filename" in s || "file" in s);
          const hasMeta = ("title" in s || "Title" in s || "keywords" in s || "Keywords" in s || "kw" in s);
          if (hasFile && hasMeta) {
            if (/csv|meta|queue/i.test(k)) return arr;
            if (arr.length > best.length) best = arr;
          }
        }
      } catch (e) {}
    }
    return best;
  }

  function cleanVecText(str) {
    return String(str || "").replace(/[,;"\r\n]+/g, " ").replace(/\s+/g, " ").trim();
  }

  function cleanVecKeywords(raw) {
    const text = Array.isArray(raw) ? raw.join(",") : String(raw || "");
    const arr = text.split(/[,;\n]+/)
      .map((k) => k.toLowerCase().replace(/[^a-z0-9 ]+/g, "").replace(/\s+/g, " ").trim())
      .filter((k) => k.length > 1);
    return Array.from(new Set(arr)).slice(0, 48).join(", ");
  }

  function csvCell(v) {
    const s = String(v || "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  window.msExportVecteezyCsv = function () {
    try {
      const q = getQueueSafe();
      if (!q || !q.length) {
        alert("Antrean CSV masih kosong. Tekan '+ Tambah Baris Ini ke Antrean CSV' dulu.");
        return;
      }
      const lines = ["Filename,Title,Description,Keywords,License"];
      q.forEach((it) => {
        const fn = String(it.filename || it.fileName || it.Filename || it.file || "motion-video.mp4").trim();
        const title = cleanVecText(it.title || it.Title || fn.replace(/\.[^/.]+$/, "")).slice(0, 180);
        const desc = cleanVecText(it.description || it.desc || it.Description || `${title} seamless loop motion graphics animation`).slice(0, 300);
        const kw = cleanVecKeywords(it.keywords || it.Keywords || it.kw || it.tags || "motion graphics, seamless loop, animation, background, modern");
        lines.push([fn, title, desc, kw, "pro"].map(csvCell).join(","));
      });
      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `vecteezy-metadata-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = `CSV Vecteezy (${q.length} video) diunduh!`;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2300);
      }
    } catch (err) {
      alert("Error CSV Vecteezy: " + err.message);
    }
  };

  document.addEventListener("click", function (e) {
    const btn = e.target && e.target.closest("button");
    if (!btn) return;
    if (btn.id === "btnExportVecteezyCsv" || /csv\s*vecteezy/i.test(btn.textContent || "")) {
      e.preventDefault();
      window.msExportVecteezyCsv();
    }
  });
})();


// === EXPORT KHUSUS SHUTTERSTOCK (v7.5.3 MANDIRI) ===
(function () {
  function getQueueSafeSS() {
    let best = [];
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (!k) continue;
      try {
        const parsed = JSON.parse(localStorage.getItem(k));
        const arr = Array.isArray(parsed)
          ? parsed
          : (parsed && (Array.isArray(parsed.queue) ? parsed.queue : (Array.isArray(parsed.items) ? parsed.items : null)));
        if (arr && arr.length > 0 && typeof arr[0] === "object" && arr[0] !== null) {
          const s = arr[0];
          const hasFile = ("filename" in s || "fileName" in s || "Filename" in s || "file" in s);
          const hasMeta = ("title" in s || "Title" in s || "keywords" in s || "Keywords" in s || "kw" in s);
          if (hasFile && hasMeta) {
            if (/csv|meta|queue/i.test(k)) return arr;
            if (arr.length > best.length) best = arr;
          }
        }
      } catch (e) {}
    }
    return best;
  }

  function cleanSSText(str) {
    return String(str || "")
      .replace(/["\r\n]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  function trimDesc200(str) {
    const clean = cleanSSText(str);
    if (clean.length <= 200) return clean;
    const cut = clean.slice(0, 197);
    const lastSpace = cut.lastIndexOf(" ");
    return (lastSpace > 120 ? cut.slice(0, lastSpace) : cut).trim();
  }

  function cleanSSKeywords(raw) {
    const text = Array.isArray(raw) ? raw.join(",") : String(raw || "");
    const base = text
      .split(/[,;\n]+/)
      .map((k) => k.toLowerCase().replace(/[^a-z0-9 ]+/g, "").replace(/\s+/g, " ").trim())
      .filter((k) => k.length > 1);

    const unique = Array.from(new Set(base));
    // Shutterstock mewajibkan minimal 7 kata kunci dan maksimal 50
    const fallbackKw = ["motion graphics", "seamless loop", "animation", "background", "modern", "digital", "video"];
    for (let i = 0; i < fallbackKw.length && unique.length < 7; i++) {
      if (!unique.includes(fallbackKw[i])) unique.push(fallbackKw[i]);
    }
    return unique.slice(0, 48).join(", ");
  }

  function mapShutterstockCategories(item, textAll) {
    const adobeToSS = {
      "1": "Animals/Wildlife",
      "2": "Buildings/Landmarks",
      "3": "Business/Finance",
      "4": "Food and Drink",
      "5": "Nature",
      "6": "Abstract",
      "7": "Food and Drink",
      "8": "Backgrounds/Textures",
      "9": "Arts",
      "10": "Industrial",
      "11": "Nature",
      "12": "People",
      "13": "People",
      "14": "Nature",
      "15": "Religion",
      "16": "Science",
      "17": "Miscellaneous",
      "18": "Sports/Recreation",
      "19": "Technology",
      "20": "Transportation",
      "21": "Buildings/Landmarks"
    };

    const cats = [];
    const addCat = (c) => {
      if (c && !cats.includes(c) && cats.length < 2) cats.push(c);
    };

    const t = String(textAll || "").toLowerCase();
    if (/(ramadan|mosque|eid|islamic|crescent|masjid)/i.test(t)) {
      addCat("Religion");
      addCat("Holidays");
    } else if (/(christmas|new year|lunar|valentine|lantern|firework|holiday)/i.test(t)) {
      addCat("Holidays");
      addCat("Backgrounds/Textures");
    } else if (/(school|classroom|education|study|student|course|learning|book)/i.test(t)) {
      addCat("Education");
      addCat("Interiors");
    } else if (/(medical|hospital|doctor|health|dna|biotech)/i.test(t)) {
      addCat("Healthcare/Medical");
      addCat("Science");
    } else if (/(business|finance|stock|trading|chart|corporate|startup|marketing)/i.test(t)) {
      addCat("Business/Finance");
      addCat("Technology");
    } else if (/(solar|wind|eco|forest|mountain|nature|river|koi|lotus|beach)/i.test(t)) {
      addCat("Nature");
      addCat("Backgrounds/Textures");
    } else if (/(train|car|airplane|traffic|highway|bridge|transport)/i.test(t)) {
      addCat("Transportation");
      addCat("Buildings/Landmarks");
    } else if (/(city|skyline|urban|building|isometric|cyberpunk|neon)/i.test(t)) {
      addCat("Buildings/Landmarks");
      addCat("Technology");
    } else if (/(room|bedroom|office|desk|interior|coffee|lofi)/i.test(t)) {
      addCat("Interiors");
      addCat("Arts");
    } else if (/(ai|neural|server|cloud|cyber|data|hud|tech|network)/i.test(t)) {
      addCat("Technology");
      addCat("Abstract");
    }

    const catNum = String(item.category || item.Category || "").trim();
    if (adobeToSS[catNum]) addCat(adobeToSS[catNum]);

    addCat("Backgrounds/Textures");
    addCat("Abstract");
    return cats.slice(0, 2).join(",");
  }

  function csvCellSS(v) {
    const s = String(v || "");
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }

  window.msExportShutterstockCsv = function () {
    try {
      const q = getQueueSafeSS();
      if (!q || !q.length) {
        alert("Antrean CSV masih kosong. Tekan '+ Tambah Baris Ini ke Antrean CSV' dulu.");
        return;
      }
      const lines = ["Filename,Description,Keywords,Categories,Editorial,Mature content"];
      q.forEach((it) => {
        const fn = String(it.filename || it.fileName || it.Filename || it.file || "motion-video.mp4").trim();
        const rawTitle = cleanSSText(it.title || it.Title || fn.replace(/\.[^/.]+$/, ""));
        const rawDesc = cleanSSText(it.description || it.desc || it.Description || "");
        const descSource = rawDesc.length >= 25 ? rawDesc : `${rawTitle} seamless loop motion graphics animation`;
        const desc = trimDesc200(descSource);
        const kw = cleanSSKeywords(it.keywords || it.Keywords || it.kw || it.tags || "");
        const cats = mapShutterstockCategories(it, `${rawTitle} ${rawDesc} ${kw}`);
        lines.push([fn, desc, kw, cats, "no", "no"].map(csvCellSS).join(","));
      });

      const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `shutterstock-metadata-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = `CSV Shutterstock (${q.length} video) diunduh!`;
        toast.classList.add("show");
        setTimeout(() => toast.classList.remove("show"), 2300);
      }
    } catch (err) {
      alert("Error CSV Shutterstock: " + err.message);
    }
  };

  document.addEventListener("click", function (e) {
    const btn = e.target && e.target.closest("button");
    if (!btn) return;
    if (btn.id === "btnExportShutterstockCsv" || /csv\s*shutterstock/i.test(btn.textContent || "")) {
      e.preventDefault();
      window.msExportShutterstockCsv();
    }
  });
})();
