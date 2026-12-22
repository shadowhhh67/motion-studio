// =========================================================================
// MOTION STUDIO v7.0 — REAL-TIME MICROSTOCK TREND INTELLIGENCE ENGINE
// Official Public APIs (HN, Reddit JSON, Wikimedia Pageviews, Spaceflight)
// + 7-Indicator Scoring (0-100) + 5 Discovery Groups + Production Mapper
// + Preserved Seasonal & Evergreen Research System (v5.0/v6.0)
// =========================================================================

window.MS_TRENDS = (function () {
  const CFG = window.MS_CONFIG;

  const KEY_MARKED = "ms_v5_marked";
  const KEY_CUSTOM = "ms_v5_custom_trends";
  const KEY_SAVED_IDEAS = "ms_v7_saved_ideas";
  const KEY_LIVE_CACHE = "ms_v7_live_cache";

  // 1. FILTER KEAMANAN & KEPATUTAN KOMERSIAL MICROSTOCK
  // Menghindari eksploitasi tragedi, kekerasan, atau gosip tanpa nilai komersial
  const BLOCKED_SAFETY_RE = /\b(murder|killed|massacre|shooting|homicide|suicide|rape|assault|gore|terrorist attack|bombing|casualties|dead body|execution|war crime|genocide|porn|nsfw|celebrity scandal|arrested for)\b/i;

  // 2. DOMAIN MAPPER (MENGUBAH BERITA / TREN DUNIA -> PELUANG VISUAL AMAN & KOMERSIAL)
  const DOMAIN_RULES = [
    {
      id: "ai_datacenter",
      re: /\b(ai agent|data center|datacenter|gpu|nvidia|llm|openai|anthropic|gemini|artificial intelligence|machine learning|neural|deep learning|chatgpt|claude|model)\b/i,
      categoryId: "tech_ai",
      engine: "hybrid", hybridCombo: "svg+canvas+css", styleId: "neon_cyberpunk", paletteId: "cyber_blue",
      webglPreset: "cyber_cubes", cssPreset: "ui_card",
      targetAudience: "Startup AI, media teknologi, presentasi korporat SaaS, YouTuber tech",
      baseCommercial: 92, baseVisual: 90, baseCompetition: 58, baseEvergreen: 85,
      safeAngle: "AI Data Center, Neural Nodes & Digital Infrastructure",
      keywordsBase: "artificial intelligence data center neural network technology loop",
      subIdeas: [
        "Animated AI Data Center Server Rack",
        "Neural Network Autonomous Agent Nodes",
        "Cloud Computing Digital Infrastructure",
        "AI Chipset Processing Pulse",
        "Futuristic Machine Learning Dashboard"
      ]
    },
    {
      id: "robotics_auto",
      re: /\b(robot|humanoid|autonomous|self-driving|drone|automation|bionics|exoskeleton|cybersecurity|hacker|encryption|zero trust|quantum)\b/i,
      categoryId: "tech_ai",
      engine: "webgl", hybridCombo: "webgl+css", styleId: "neon_cyberpunk", paletteId: "electric_neon",
      webglPreset: "metallic_icosa", cssPreset: "lower_third",
      targetAudience: "Perusahaan robotika, keamanan siber, manufaktur pintar, dokumenter teknologi",
      baseCommercial: 88, baseVisual: 92, baseCompetition: 68, baseEvergreen: 84,
      safeAngle: "Robotics, Quantum & Cybersecurity Visual Metaphor",
      keywordsBase: "robotics automation cybersecurity shield quantum technology 3d loop",
      subIdeas: [
        "3D Futuristic Cyber Security Core",
        "Autonomous Logistics Drone Network",
        "Humanoid Robotics Telemetry HUD",
        "Quantum Computing Sphere Rotation",
        "Encrypted Digital Shield Barrier"
      ]
    },
    {
      id: "geopolitics_trade",
      re: /\b(tariff|trade|sanction|supply chain|shipping|export|import|treaty|diplomacy|summit|geopolitic|policy|border|global market|energy crisis|oil|gas pipeline|semiconductor ban)\b/i,
      categoryId: "transport_industry",
      engine: "svg", hybridCombo: "svg+canvas", styleId: "isometric_vector", paletteId: "clean_corporate",
      webglPreset: "cinematic_ring", cssPreset: "editorial",
      targetAudience: "Media berita bisnis, analis ekonomi, perusahaan logistik & ekspor-impor",
      baseCommercial: 86, baseVisual: 82, baseCompetition: 76, baseEvergreen: 80,
      safeAngle: "Global Supply Chain, International Logistics & Trade Routes (Aman & Netral)",
      keywordsBase: "global supply chain international logistics shipping route trade economy animation",
      subIdeas: [
        "Global Supply Chain Container Flow",
        "International Shipping Routes Network",
        "World Trade Economy Connectivity",
        "Cross-Border Logistics Isometric Hub",
        "Global Energy Distribution Infographics"
      ]
    },
    {
      id: "economy_fintech",
      re: /\b(economy|inflation|interest rate|stock market|fintech|crypto|bitcoin|blockchain|payment|startup|venture|e-commerce|layoff|job market|remote work|banking|recession|gdp)\b/i,
      categoryId: "finance_economy",
      engine: "hybrid", hybridCombo: "css+svg", styleId: "corporate_data", paletteId: "dark_gold",
      webglPreset: "abstract_torus", cssPreset: "ui_card",
      targetAudience: "Kanal finansial, perusahaan fintech, agensi perbankan, e-commerce",
      baseCommercial: 90, baseVisual: 84, baseCompetition: 60, baseEvergreen: 88,
      safeAngle: "Global Finance, Digital Payment & Market Analytics",
      keywordsBase: "finance economy digital payment stock chart fintech infographic loop",
      subIdeas: [
        "Digital Payment Contactless Flow",
        "Global Economy Growth Chart Animation",
        "Fintech Mobile Wallet Transaction",
        "Modern Startup KPI Dashboard",
        "Blockchain Ledger Nodes Loop"
      ]
    },
    {
      id: "climate_green",
      re: /\b(climate|renewable|solar|wind energy|electric vehicle|ev battery|carbon|sustainability|recycling|plastic|ocean|wildfire|weather|green energy|biodiversity|conservation)\b/i,
      categoryId: "nature_env",
      engine: "svg", hybridCombo: "svg+canvas", styleId: "paper_cutout", paletteId: "botanical_green",
      webglPreset: "liquid_sphere", cssPreset: "lower_third",
      targetAudience: "Laporan ESG perusahaan, kampanye lingkungan, produsen EV & energi terbarukan",
      baseCommercial: 88, baseVisual: 89, baseCompetition: 72, baseEvergreen: 90,
      safeAngle: "Renewable Energy, EV Transition & Sustainable Living",
      keywordsBase: "renewable energy solar wind electric vehicle eco sustainability vector loop",
      subIdeas: [
        "Renewable Solar & Wind Power Valley",
        "Electric Vehicle Clean Charging Loop",
        "Circular Recycling Eco Infographic",
        "Ocean Conservation Paper Cutout Waves",
        "Carbon Neutral Green City Motion"
      ]
    },
    {
      id: "space_science",
      re: /\b(nasa|spacex|rocket|mars|moon|lunar|satellite|telescope|orbit|asteroid|astronomy|exoplanet|iss|starship|launch|galaxy|physics|biotech|dna|genome|vaccine|medical|cancer|health|longevity)\b/i,
      categoryId: "space_astronomy",
      engine: "webgl", hybridCombo: "webgl+css", styleId: "cinematic_atmosphere", paletteId: "ice_silver",
      webglPreset: "cinematic_ring", cssPreset: "editorial",
      targetAudience: "Dokumenter sains, edukasi STEM, perusahaan bioteknologi & dirgantara",
      baseCommercial: 82, baseVisual: 94, baseCompetition: 74, baseEvergreen: 86,
      safeAngle: "Space Exploration, Scientific Discovery & Biotech Visuals",
      keywordsBase: "space exploration satellite orbit science discovery biotech 3d loop",
      subIdeas: [
        "3D Planetary Orbit & Satellite Ring",
        "Deep Space Cinematic Nebula Drift",
        "Biotech DNA Helix Molecular Motion",
        "Modern Medical Science Telemetry",
        "Space Mission Trajectory Infographic"
      ]
    },
    {
      id: "lifestyle_creator",
      re: /\b(tiktok|youtube|instagram|creator|podcast|editing|design trend|smart home|wellness|mental health|fitness|education|online course|e-learning|architecture|urban|food|coffee)\b/i,
      categoryId: "social_marketing",
      engine: "css", hybridCombo: "canvas+css", styleId: "editorial_collage", paletteId: "vibrant_sunset",
      webglPreset: "liquid_sphere", cssPreset: "kinetic",
      targetAudience: "Kreator konten, brand gaya hidup, agensi sosial media, platform kursus daring",
      baseCommercial: 84, baseVisual: 86, baseCompetition: 65, baseEvergreen: 82,
      safeAngle: "Modern Lifestyle, Digital Creator & Social Engagement Assets",
      keywordsBase: "modern lifestyle digital learning wellness social media kinetic motion",
      subIdeas: [
        "Kinetic Social Promo Opener",
        "Work From Anywhere Lifestyle Icons",
        "Smart Home Connected Devices UI",
        "Wellness & Mindfulness Soft Motion",
        "Digital Creator Notification Lower Third"
      ]
    }
  ];

  // 3. DATABASE MUSIMAN & EVERGREEN LAMA (DIPERTAHANKAN PENUH DARI v5.0/v6.0)
  const BUILTIN_SEASONAL = [
    { id: "xmas_bg", title: "Christmas Snowfall & Ornaments", event: "Natal (25 Des)", month: 12, day: 25, categoryId: "seasonal_cultural", engine: "canvas", styleId: "particle_bokeh", paletteId: "festive_red", keyword: "christmas snowfall bokeh loop background", tip: "Laku keras sepanjang Desember untuk iklan promo & ucapan perusahaan.", subIdeas: ["Christmas Gold Snowfall Bokeh", "Minimalist Holiday Ribbon Background", "Winter Sparkle Promo Backdrop"] },
    { id: "xmas_vec", title: "Christmas Gift & Santa Sleigh Vector", event: "Natal (25 Des)", month: 12, day: 25, categoryId: "seasonal_cultural", engine: "svg", styleId: "flat_vector", paletteId: "festive_red", keyword: "christmas flat vector motion graphics loop", tip: "Gaya flat vector tajam sangat disukai untuk video explainer & banner web.", subIdeas: ["Flat Vector Winter Village", "Animated Christmas Gift Boxes", "Minimal Pine Tree Snow Loop"] },
    { id: "newyear", title: "New Year Fireworks & Gold Countdown", event: "Tahun Baru (1 Jan)", month: 1, day: 1, categoryId: "seasonal_cultural", engine: "canvas", styleId: "abstract_waves", paletteId: "dark_gold", keyword: "happy new year gold particles fireworks loop", tip: "Hindari menulis angka tahun di video agar bisa laku setiap tahun!", subIdeas: ["Luxury Gold Fireworks Particles", "Golden Celebration Bokeh Loop", "New Year Elegant Light Trails"] },
    { id: "cny_lantern", title: "Lunar New Year Red Lanterns & Gold", event: "Imlek (6 Feb)", month: 2, day: 6, categoryId: "seasonal_cultural", engine: "svg", styleId: "flat_vector", paletteId: "festive_red", keyword: "lunar new year chinese lantern gold loop", tip: "Target ideal 1–2 bulan sebelum Februari untuk pasar Asia & global.", subIdeas: ["Swaying Red Lanterns & Gold Clouds", "Lunar New Year Festive Frame", "Traditional Gold Coins Pattern Loop"] },
    { id: "ramadan", title: "Ramadan Crescent Moon & Mosque Lantern", event: "Ramadan (8 Feb)", month: 2, day: 8, categoryId: "seasonal_cultural", engine: "svg", styleId: "flat_vector", paletteId: "dark_gold", keyword: "ramadan kareem islamic lantern crescent moon loop", tip: "Permintaan sangat tinggi di Adobe Stock & Freepik mulai 6 minggu sebelum Ramadan.", subIdeas: ["Glowing Fanoos Lantern & Crescent", "Islamic Mosque Silhouette Starry Night", "Gold Arabesque Pattern Loop"] },
    { id: "valentine", title: "Valentine Floating Hearts & Romantic Glow", event: "Valentine (14 Feb)", month: 2, day: 14, categoryId: "seasonal_cultural", engine: "canvas", styleId: "particle_bokeh", paletteId: "pastel_dream", keyword: "valentine hearts romantic bokeh background loop", tip: "Cocok untuk konten media sosial, kartu ucapan digital, dan promo Februari.", subIdeas: ["Pastel Floating Hearts Bokeh", "Romantic Soft Glow Background", "Minimalist Love Ribbon Kinetic"] },
    { id: "eid_fitr", title: "Eid Mubarak Geometric Islamic Pattern", event: "Idul Fitri (10 Mar)", month: 3, day: 10, categoryId: "seasonal_cultural", engine: "svg", styleId: "minimal_line", paletteId: "dark_gold", keyword: "eid mubarak geometric pattern gold animation", tip: "Puncak penjualan terjadi 3–4 minggu sebelum Hari Raya.", subIdeas: ["Rotating Gold Islamic Mandala", "Ketupat Flat Vector Motion", "Eid Celebration Luxury Frame"] },
    { id: "stpatrick", title: "St. Patrick's Day Shamrock Clover Loop", event: "St. Patrick's Day US (17 Mar)", month: 3, day: 17, categoryId: "seasonal_cultural", engine: "svg", styleId: "flat_vector", paletteId: "botanical_green", keyword: "st patrick day shamrock clover green loop", tip: "Hari besar populer di pasar Amerika Serikat dengan kompetisi video relatif ringan.", subIdeas: ["Shamrock Clover Spinning Pattern", "Emerald Green Gold Sparkles", "Festive Irish Banner Motion"] },
    { id: "easter", title: "Spring Blossom & Easter Eggs Pastel", event: "Easter / Musim Semi (28 Mar)", month: 3, day: 28, categoryId: "nature_env", engine: "svg", styleId: "paper_cutout", paletteId: "pastel_dream", keyword: "spring flowers easter pastel vector loop", tip: "Gunakan visual umum musim semi agar tetap dicari hingga bulan Mei.", subIdeas: ["Spring Blooming Petals Parallax", "Pastel Floral Frame Animation", "Minimalist Easter Icons Loop"] },
    { id: "earthday", title: "Earth Day Eco Green Planet Animation", event: "Earth Day (22 Apr)", month: 4, day: 22, categoryId: "nature_env", engine: "hybrid", styleId: "paper_cutout", paletteId: "botanical_green", keyword: "earth day eco friendly sustainability vector loop", tip: "Keyword ESG & sustainability laku sepanjang tahun, puncak di bulan April.", subIdeas: ["Eco Planet Wind & Solar Loop", "Green Sustainability Infographic", "Botanical Leaves Nature Backdrop"] },
    { id: "mothersday", title: "Mother's Day Floral Ribbon Motion", event: "Mother's Day US (9 Mei)", month: 5, day: 9, categoryId: "seasonal_cultural", engine: "svg", styleId: "hand_drawn", paletteId: "pastel_dream", keyword: "mothers day floral pink background animation", tip: "Buat ruang kosong di tengah agar pembeli mudah menambahkan teks sendiri.", subIdeas: ["Hand-Drawn Floral Greeting Frame", "Soft Pastel Petal Drift", "Minimalist Heart Botanical Loop"] },
    { id: "us_indep", title: "4th of July Stars & Stripes Fireworks", event: "Independence Day US (4 Jul)", month: 7, day: 4, categoryId: "seasonal_cultural", engine: "canvas", styleId: "abstract_waves", paletteId: "cyber_blue", keyword: "fourth of july fireworks stars loop", tip: "Pasar pembeli terbesar di Adobe Stock berasal dari Amerika Serikat.", subIdeas: ["Patriotic Fireworks Burst Loop", "Red White Blue Flowing Ribbon", "Stars Celebration Particle Field"] },
    { id: "backschool", title: "Back to School Stationery Icons Loop", event: "Back to School (15 Agu)", month: 8, day: 15, categoryId: "education_science", engine: "svg", styleId: "flat_vector", paletteId: "clean_corporate", keyword: "back to school education icons flat vector loop", tip: "Laku keras dari Juli hingga September untuk iklan kursus & edukasi.", subIdeas: ["Floating Stationery & Book Icons", "E-Learning Classroom Motion", "Student Study Schedule Infographics"] },
    { id: "laborday", title: "US Labor Day Patriotic Tools & Gears", event: "Labor Day US (6 Sep)", month: 9, day: 6, categoryId: "transport_industry", engine: "svg", styleId: "isometric_vector", paletteId: "clean_corporate", keyword: "labor day celebration gears banner loop", tip: "Niche liburan US dengan persaingan video lebih ringan dibanding Natal.", subIdeas: ["Rotating Industrial Gears Vector", "Modern Workforce Banner Loop", "Isometric Construction & Industry"] },
    { id: "halloween", title: "Halloween Spooky Pumpkin & Bats Loop", event: "Halloween (31 Okt)", month: 10, day: 31, categoryId: "seasonal_cultural", engine: "svg", styleId: "paper_cutout", paletteId: "vibrant_sunset", keyword: "halloween pumpkin bats moon flat vector loop", tip: "Salah satu musim terlaris di microstock—unggah mulai Agustus/September.", subIdeas: ["Full Moon & Flying Bats Silhouette", "Spooky Night Paper Cutout", "Glowing Pumpkin Flat Vector"] },
    { id: "diwali", title: "Diwali Festival of Lights Diya Lamp", event: "Diwali (29 Okt)", month: 10, day: 29, categoryId: "seasonal_cultural", engine: "svg", styleId: "minimal_line", paletteId: "dark_gold", keyword: "diwali diya oil lamp mandala gold loop", tip: "Permintaan global tinggi menjelang Oktober–November.", subIdeas: ["Spinning Gold Rangoli Mandala", "Warm Diya Flame Particle Glow", "Festival of Lights Luxury Frame"] },
    { id: "blackfriday", title: "Black Friday & Cyber Monday Neon Sale", event: "Black Friday (26 Nov)", month: 11, day: 26, categoryId: "social_marketing", engine: "hybrid", styleId: "neon_cyberpunk", paletteId: "electric_neon", keyword: "black friday cyber monday neon sale background", tip: "Jangan taruh angka diskon tetap agar bisa dipakai semua toko.", subIdeas: ["Cyber Monday Neon Grid Opener", "Flash Sale Kinetic Typography", "Dark Luxury Promo Overlay"] }
  ];

  const BUILTIN_EVERGREEN = [
    { id: "ever_corp", title: "Corporate Growth Chart & Data HUD", categoryId: "business_infographics", engine: "svg", styleId: "corporate_data", paletteId: "clean_corporate", keyword: "business growth chart infographic flat vector loop", tip: "Niche evergreen terlaris untuk presentasi kantor dan video finansial.", subIdeas: ["Rising Bar Chart & Trend Arrow", "Quarterly KPI Dashboard Loop", "Clean Corporate Data Nodes"] },
    { id: "ever_ai", title: "AI Neural Network & Digital Nodes", categoryId: "tech_ai", engine: "hybrid", styleId: "neon_cyberpunk", paletteId: "cyber_blue", keyword: "artificial intelligence neural network nodes loop", tip: "Tema teknologi AI terus dicari setiap hari tanpa terikat musim.", subIdeas: ["AI Neural Core Connection", "Data Center Fiber Pulse", "Machine Learning Matrix Grid"] },
    { id: "ever_3d", title: "Abstract 3D Metallic Liquid Sculpture", categoryId: "abstract_bg", engine: "webgl", styleId: "soft_3d_clay", paletteId: "ice_silver", webglPreset: "liquid_sphere", keyword: "abstract 3d liquid metallic morphing loop background", tip: "Aset 3D abstrak sangat diminati untuk background keynote, website, dan iklan premium.", subIdeas: ["3D Morphing Chrome Sphere", "Metallic Torus Knot Rotation", "Minimal Glass 3D Geometric Loop"] },
    { id: "ever_typo", title: "Broadcast Lower Third & Kinetic Opener", categoryId: "titles_typo", engine: "css", styleId: "kinetic_typography", paletteId: "monochrome", cssPreset: "lower_third", keyword: "minimal broadcast lower third kinetic title animation", tip: "Editor YouTube dan media berita selalu butuh template judul & lower third bersih.", subIdeas: ["Clean News Lower Third Bar", "Editorial Split Headline Reveal", "Minimalist Social Callout Card"] },
    { id: "ever_med", title: "Medical Biotech DNA & Health Telemetry", categoryId: "medical_health", engine: "svg", styleId: "minimal_line", paletteId: "ocean_teal", keyword: "medical healthcare biotech infographic line art loop", tip: "Industri farmasi dan kesehatan memiliki nilai lisensi komersial yang stabil.", subIdeas: ["Minimalist Heartbeat Pulse Line", "Biotech Cellular Molecular Grid", "Telemedicine App UI Animation"] }
  ];

  // 4. STATE RISET & STORAGE
  const state = {
    period: "7d", // "live" | "24h" | "7d" | "30d" | "90d"
    status: "delayed", // "updated" | "delayed" | "unavailable"
    lastCheckedAt: null,
    sources: {
      hn: { name: "Hacker News API", state: "idle", count: 0 },
      reddit: { name: "Reddit Official JSON", state: "idle", count: 0 },
      wiki: { name: "Wikimedia Pageviews", state: "idle", count: 0 },
      space: { name: "Spaceflight News v4", state: "idle", count: 0 }
    },
    liveItems: [],
    markedIds: new Set(),
    customTrends: [],
    savedIdeas: []
  };

  function loadLocalData() {
    try {
      state.markedIds = new Set(JSON.parse(localStorage.getItem(KEY_MARKED) || "[]"));
      state.customTrends = JSON.parse(localStorage.getItem(KEY_CUSTOM) || "[]");
      state.savedIdeas = JSON.parse(localStorage.getItem(KEY_SAVED_IDEAS) || "[]");
      const cached = JSON.parse(localStorage.getItem(KEY_LIVE_CACHE) || "null");
      if (cached && Array.isArray(cached.items) && cached.items.length) {
        state.liveItems = cached.items;
        state.lastCheckedAt = cached.checkedAt || null;
        state.status = "delayed";
      } else {
        state.status = "unavailable";
      }
    } catch (e) {
      state.status = "unavailable";
    }
  }

  function saveLocalData() {
    try {
      localStorage.setItem(KEY_MARKED, JSON.stringify(Array.from(state.markedIds)));
      localStorage.setItem(KEY_CUSTOM, JSON.stringify(state.customTrends.slice(0, 80)));
      localStorage.setItem(KEY_SAVED_IDEAS, JSON.stringify(state.savedIdeas.slice(0, 80)));
    } catch (e) {}
  }

  function saveLiveCache() {
    try {
      localStorage.setItem(KEY_LIVE_CACHE, JSON.stringify({
        checkedAt: state.lastCheckedAt,
        period: state.period,
        items: state.liveItems.slice(0, 45)
      }));
    } catch (e) {}
  }

  // 5. UTILITAS FETCH AMAN DENGAN TIMEOUT (ANTI-HANG DI HP ANDROID)
  async function fetchJsonSafe(url, timeoutMs = 8000) {
    const ctrl = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = ctrl ? setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, ctrl ? { signal: ctrl.signal } : undefined);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function periodToMaxHours(period) {
    if (period === "live") return 18;
    if (period === "24h") return 28;
    if (period === "7d") return 168;
    if (period === "30d") return 720;
    return 2160; // 90d
  }

  // 6. ANALISIS PELUANG, SKOR 0-100, GRUP TREN, & PRIORITAS PRODUKSI
  function matchDomain(titleText) {
    for (let i = 0; i < DOMAIN_RULES.length; i++) {
      if (DOMAIN_RULES[i].re.test(titleText)) return DOMAIN_RULES[i];
    }
    return null;
  }

  function extractCleanKeywords(titleText, domain) {
      const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "into", "over", "after", "about", "will", "have", "says", "said", "more", "than", "their", "what", "when", "where", "how", "why", "your", "new", "first", "just", "now"]);
    const words = String(titleText || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length >= 4 && !stop.has(w))
      .slice(0, 4);
    const base = domain ? domain.keywordsBase : "modern concept motion graphics loop";
    const merged = Array.from(new Set([...words, ...base.split(" ")])).slice(0, 8);
    return merged.join(" ");
  }

  function buildAnalyzedLiveItem(raw) {
    const text = String(raw.title || "").trim();
    if (!text || BLOCKED_SAFETY_RE.test(text)) return null;

    const domain = matchDomain(text);
    const nowMs = Date.now();
    const pubMs = raw.publishedMs || nowMs;
    const ageHours = Math.max(0.5, (nowMs - pubMs) / 3600000);
    const engagement = Math.max(1, Number(raw.engagement) || 10);

    // 7 Indikator Transparan (0-100 — estimasi internal berdasarkan sinyal sumber + relevansi domain)
    const searchInterest = Math.min(98, Math.max(25, Math.round(32 + Math.log10(engagement + 1) * 20)));
    const velocityRaw = engagement / Math.pow(ageHours + 2, 0.85);
    const trendVelocity = Math.min(98, Math.max(20, Math.round(28 + Math.log10(velocityRaw + 1) * 24)));

    // Berita viral tanpa kegunaan komersial microstock TETAP mendapat commercialRelevance rendah!
    const commercialRelevance = domain ? domain.baseCommercial : 38;
    const visualPotential = domain ? domain.baseVisual : 45;
    const competitionLevel = domain ? domain.baseCompetition : 62;
    const evergreenPotential = domain ? domain.baseEvergreen : 35;
    const timingOpportunity = ageHours <= 24 ? 90 : (ageHours <= 168 ? 82 : 68);

    // Skor total berbobot (Relevansi Komersial & Potensi Visual diberi bobot tertinggi)
    const totalScore = Math.round(
      commercialRelevance * 0.25 +
      visualPotential * 0.18 +
      timingOpportunity * 0.15 +
      trendVelocity * 0.14 +
      searchInterest * 0.10 +
      competitionLevel * 0.10 +
      evergreenPotential * 0.08
    );

    // Klasifikasi 3 Kelompok Dinamis (Emerging, Rising, Viral Now)
    let group = "rising";
    if (raw.hintGroup === "viral" || (searchInterest >= 80 && engagement >= 800)) {
      group = "viral";
    } else if (ageHours <= 18 && engagement < 450) {
      group = "emerging";
    } else if (trendVelocity >= 65) {
      group = "rising";
    } else {
      group = "emerging";
    }

    // Penentuan Prioritas Produksi (Bagian 10)
    let priority = { code: "persiapkan", label: "Persiapkan Beberapa Minggu ke Depan", reason: "Sinyal mulai terbentuk; siapkan aset visual lebih awal sebelum pasar ramai." };
    if (commercialRelevance < 50) {
      priority = { code: "diferensiasi", label: "Relevansi Komersial Rendah — Butuh Diferensiasi", reason: "Topik ramai dibicarakan, tetapi kebutuhan visual komersial langsung masih terbatas. Ubah menjadi metafora abstrak/editorial jika ingin diproduksi." };
    } else if (group === "emerging" && commercialRelevance >= 75) {
      priority = { code: "buat_sekarang", label: "Buat Sekarang (Peluang Awal / Early Mover)", reason: "Topik baru muncul dengan relevansi komersial tinggi sebelum kompetitor membanjiri pasar." };
    } else if (group === "viral") {
      priority = { code: "viral_cepat", label: "Lonjakan Viral — Cepat & Bebas Merek Dagang", reason: "Perhatian melonjak cepat. Buat versi visual konsep orisinal tanpa logo/merek berhak cipta." };
    } else if (evergreenPotential >= 85 && competitionLevel < 65) {
      priority = { code: "diferensiasi", label: "Topik Populer — Wajib Diferensiasi Gaya", reason: "Permintaan stabil, tetapi banyak kreator membuat topik serupa. Gunakan gaya unik (Isometric / WebGL 3D / Paper Cutout)." };
    } else if (evergreenPotential >= 84) {
      priority = { code: "evergreen", label: "Potensi Evergreen & Rising", reason: "Permintaan meningkat sekaligus berpotensi tetap dicari dalam jangka panjang." };
    }

    const catId = domain ? domain.categoryId : "abstract_bg";
    const engine = domain ? domain.engine : "css";
    const styleId = domain ? domain.styleId : "editorial_collage";
    const paletteId = domain ? domain.paletteId : "cyber_blue";
    const shortTitle = text.length > 74 ? text.slice(0, 71) + "..." : text;
    const conceptTitle = domain ? domain.subIdeas[Math.floor(engagement) % domain.subIdeas.length] : `Editorial Motion: ${shortTitle.slice(0, 36)}`;

    return {
      id: raw.id,
      isLive: true,
      group, // "emerging" | "rising" | "viral"
      topicName: shortTitle,
      categoryId: catId,
      categoryName: CFG.getCategory(catId).name,
      sourceName: raw.sourceName,
      sourceUrl: raw.sourceUrl,
      publishedAt: new Date(pubMs).toISOString(),
      checkedAt: new Date(nowMs).toISOString(),
      confidence: domain ? "Tinggi (Sinyal API + Cocok Komersial)" : "Sedang (Sinyal API — Perlu Kurasi Konsep)",
      trendIndicator: `${group === "viral" ? "Lonjakan Perhatian" : (group === "emerging" ? "Sinyal Baru Muncul" : "Minat Meningkat")} • Engagement sumber: ${engagement.toLocaleString("id-ID")}`,
      scores: {
        total: totalScore,
        searchInterest,
        trendVelocity,
        commercialRelevance,
        visualPotential,
        competitionLevel,
        evergreenPotential,
        timingOpportunity,
        explanation: domain
          ? `Skor estimasi internal ${totalScore}/100: Relevansi komersial tinggi (${commercialRelevance}) karena berkaitan dengan ${domain.safeAngle}.`
          : `Skor estimasi internal ${totalScore}/100: Meskipun ada perhatian publik (${searchInterest}), relevansi komersial langsung dinilai konservatif (${commercialRelevance}) karena belum spesifik ke kategori stok komersial.`
      },
      priority,
      production: {
        videoTitle: conceptTitle,
        conceptDesc: domain
          ? `Transformasi aman dari tren "${shortTitle}" menjadi aset visual ${domain.safeAngle} tanpa elemen berita sensitif atau merek dagang.`
          : `Interpretasi editorial visual orisinal yang terinspirasi dari topik "${shortTitle}" untuk kebutuhan media & konten kreator.`,
        categoryId: catId,
        targetAudience: domain ? domain.targetAudience : "Media digital, kanal YouTube edukasi, dan konten kreator",
        engine,
        hybridCombo: domain ? domain.hybridCombo : "canvas+css",
        styleId,
        paletteId,
        webglPreset: domain ? domain.webglPreset : "abstract_torus",
        cssPreset: domain ? domain.cssPreset : "editorial",
        cssTitle: conceptTitle.slice(0, 22).toUpperCase(),
        cssSubtitle: (domain ? domain.safeAngle : "Global Trend Visual Motion").slice(0, 42),
        cssBadge: group === "emerging" ? "EMERGING TREND" : (group === "viral" ? "VIRAL INSIGHT" : "RISING TOPIC"),
        ratio: "16:9",
        duration: 10,
        keywordsEn: extractCleanKeywords(text, domain),
        relevanceReason: domain
          ? `Perkembangan nyata di sektor ${CFG.getCategory(catId).name} mendorong kebutuhan visual pendukung bagi media berita, agensi iklan, dan presentasi industri.`
          : `Sinyal perhatian publik dapat dimanfaatkan untuk template judul editorial atau latar abstrak netral.`,
        subIdeas: domain ? domain.subIdeas : [conceptTitle, "Editorial Kinetic Title Background", "Abstract Global News Overlay"]
      }
    };
  }

  // 7. FETCHER 4 SUMBER API PUBLIK RESMI
  async function fetchHackerNews(period) {
    try {
      const endpoint = period === "live"
        ? "https://hacker-news.firebaseio.com/v0/newstories.json"
        : "https://hacker-news.firebaseio.com/v0/topstories.json";
      const ids = await fetchJsonSafe(endpoint, 7000);
      const sliceIds = (ids || []).slice(0, 12);
      const stories = await Promise.all(
        sliceIds.map((id) => fetchJsonSafe(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, 6000).catch(() => null))
      );
      const maxH = periodToMaxHours(period);
      const out = [];
      stories.forEach((st) => {
        if (!st || !st.title) return;
        const pubMs = (st.time || Math.floor(Date.now() / 1000)) * 1000;
        if ((Date.now() - pubMs) / 3600000 > maxH) return;
        const item = buildAnalyzedLiveItem({
          id: `hn_${st.id}`,
          title: st.title,
          sourceName: "Hacker News Official API",
          sourceUrl: st.url || `https://news.ycombinator.com/item?id=${st.id}`,
          publishedMs: pubMs,
          engagement: (st.score || 10) + (st.descendants || 0) * 2
        });
        if (item) out.push(item);
      });
      state.sources.hn = { name: "Hacker News API", state: "ok", count: out.length };
      return out;
    } catch (e) {
      state.sources.hn = { name: "Hacker News API", state: "err", count: 0 };
      return [];
    }
  }

  async function fetchSpaceflightNews(period) {
    try {
      const data = await fetchJsonSafe("https://api.spaceflightnewsapi.net/v4/articles/?limit=10", 7500);
      const results = (data && data.results) || [];
      const maxH = periodToMaxHours(period);
      const out = [];
      results.forEach((art) => {
        const pubMs = art.published_at ? Date.parse(art.published_at) : Date.now();
        if ((Date.now() - pubMs) / 3600000 > maxH) return;
        const item = buildAnalyzedLiveItem({
          id: `space_${art.id}`,
          title: art.title,
          sourceName: `Spaceflight News (${art.news_site || "API v4"})`,
          sourceUrl: art.url,
          publishedMs: pubMs,
          engagement: 180
        });
        if (item) out.push(item);
      });
      state.sources.space = { name: "Spaceflight News v4", state: "ok", count: out.length };
      return out;
    } catch (e) {
      state.sources.space = { name: "Spaceflight News v4", state: "err", count: 0 };
      return [];
    }
  }

  async function fetchRedditPublic(period) {
    try {
      const subs = "technology+artificial+economics+science+environment+worldnews";
      let url = `https://www.reddit.com/r/${subs}/rising.json?limit=14`;
      if (period === "24h") url = `https://www.reddit.com/r/${subs}/top.json?t=day&limit=14`;
      else if (period === "7d") url = `https://www.reddit.com/r/${subs}/top.json?t=week&limit=14`;
      else if (period === "30d") url = `https://www.reddit.com/r/${subs}/top.json?t=month&limit=14`;
      else if (period === "90d") url = `https://www.reddit.com/r/${subs}/top.json?t=year&limit=14`;

      const data = await fetchJsonSafe(url, 7500);
      const posts = (data && data.data && data.data.children) || [];
      const out = [];
      posts.forEach((p) => {
        const d = p && p.data;
        if (!d || !d.title || d.over_18) return;
        const pubMs = (d.created_utc || Math.floor(Date.now() / 1000)) * 1000;
        const item = buildAnalyzedLiveItem({
          id: `rd_${d.id}`,
          title: d.title,
          sourceName: `Reddit r/${d.subreddit}`,
          sourceUrl: `https://www.reddit.com${d.permalink}`,
          publishedMs: pubMs,
          engagement: (d.ups || 20) + (d.num_comments || 0) * 3,
          hintGroup: period === "live" ? "emerging" : ((d.ups || 0) > 2500 ? "viral" : "rising")
        });
        if (item) out.push(item);
      });
      state.sources.reddit = { name: "Reddit Official JSON", state: "ok", count: out.length };
      return out;
    } catch (e) {
      state.sources.reddit = { name: "Reddit Official JSON", state: "err", count: 0 };
      return [];
    }
  }

  async function fetchWikimediaSpikes() {
    try {
      // Ambil data 2 hari lalu agar data pageviews harian Wikimedia pasti sudah tersedia
      const d = new Date(Date.now() - 2 * 86400000);
      const y = d.getUTCFullYear();
      const m = String(d.getUTCMonth() + 1).padStart(2, "0");
      const day = String(d.getUTCDate()).padStart(2, "0");
      const url = `https://wikimedia.org/api/rest_v1/metrics/pageviews/top/en.wikipedia/all-access/${y}/${m}/${day}`;
      const data = await fetchJsonSafe(url, 7500);
      const articles = (data && data.items && data.items[0] && data.items[0].articles) || [];
      const skipRe = /^(Main_Page|Special:|Wikipedia:|Portal:|File:|Help:|Deaths_in_)/i;
      const out = [];
      for (let i = 0; i < articles.length && out.length < 8; i++) {
        const a = articles[i];
        if (!a || !a.article || skipRe.test(a.article)) continue;
        const cleanTitle = decodeURIComponent(a.article).replace(/_/g, " ");
        // Prioritaskan topik yang memiliki kecocokan domain atau lonjakan besar
        const hasDomain = Boolean(matchDomain(cleanTitle));
        if (!hasDomain && out.length >= 4) continue;
        const item = buildAnalyzedLiveItem({
          id: `wiki_${y}${m}${day}_${i}`,
          title: `Global Search Spike: ${cleanTitle}`,
          sourceName: "Wikimedia Pageviews API",
          sourceUrl: `https://en.wikipedia.org/wiki/${encodeURIComponent(a.article)}`,
          publishedMs: d.getTime(),
          engagement: Math.round((a.views || 50000) / 80),
          hintGroup: "viral"
        });
        if (item) out.push(item);
      }
      state.sources.wiki = { name: "Wikimedia Pageviews", state: "ok", count: out.length };
      return out;
    } catch (e) {
      state.sources.wiki = { name: "Wikimedia Pageviews", state: "err", count: 0 };
      return [];
    }
  }

  async function refreshResearch(period) {
    state.period = period || state.period || "7d";
    const [hn, space, reddit, wiki] = await Promise.all([
      fetchHackerNews(state.period),
      fetchSpaceflightNews(state.period),
      fetchRedditPublic(state.period),
      fetchWikimediaSpikes()
    ]);

    const combined = [...hn, ...reddit, ...space, ...wiki];
    const seen = new Set();
    const deduped = [];
    combined.forEach((it) => {
      const k = it.topicName.toLowerCase().slice(0, 40);
      if (!seen.has(k)) { seen.add(k); deduped.push(it); }
    });
    deduped.sort((a, b) => b.scores.total - a.scores.total);

    if (deduped.length > 0) {
      state.liveItems = deduped;
      state.lastCheckedAt = new Date().toISOString();
      const anyErr = Object.values(state.sources).some((s) => s.state === "err");
      state.status = anyErr ? "delayed" : "updated";
      saveLiveCache();
    } else if (state.liveItems.length > 0) {
      state.status = "delayed";
    } else {
      state.status = "unavailable";
    }
    return state;
  }

  // 8. FORMAT ITEM SEASONAL, EVERGREEN & CUSTOM AGAR SERAGAM DENGAN LIVE ITEMS
  function getDaysUntilEvent(month, day) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    let target = new Date(now.getFullYear(), month - 1, day);
    let diff = Math.round((target - today) / 86400000);
    if (diff < -5) {
      target = new Date(now.getFullYear() + 1, month - 1, day);
      diff = Math.round((target - today) / 86400000);
    }
    return diff;
  }

  function buildStaticItems() {
    const nowIso = new Date().toISOString();
    const seasonal = BUILTIN_SEASONAL.map((s) => {
      const days = getDaysUntilEvent(s.month, s.day);
      const isIdeal = days > 20 && days <= 105;
      const isNow = days <= 20;
      const timing = isIdeal ? 94 : (isNow ? 64 : 52);
      const total = Math.round(86 * 0.25 + 88 * 0.18 + timing * 0.15 + 70 * 0.14 + 78 * 0.10 + 62 * 0.10 + 65 * 0.08);
      return {
        id: s.id,
        isLive: false,
        group: "seasonal",
        daysUntil: days,
        topicName: s.title,
        eventLabel: s.event,
        categoryId: s.categoryId,
        categoryName: CFG.getCategory(s.categoryId).name,
        sourceName: "Kalender Musiman Global (Terjadwal)",
        sourceUrl: `https://stock.adobe.com/search/video?k=${encodeURIComponent(s.keyword)}`,
        publishedAt: nowIso,
        checkedAt: nowIso,
        confidence: "Terverifikasi Kalender Tahunan",
        trendIndicator: days <= 0 ? "Sedang Berlangsung" : `H-${days} menuju ${s.event}`,
        scores: {
          total, searchInterest: 78, trendVelocity: isNow ? 88 : 66,
          commercialRelevance: 86, visualPotential: 88, competitionLevel: 62,
          evergreenPotential: 65, timingOpportunity: timing,
          explanation: isIdeal
            ? `Estimasi internal ${total}/100: Waktu paling ideal (1–3 bulan sebelum puncak) agar lolos kurasi lebih awal.`
            : (isNow ? `Estimasi internal ${total}/100: Momen sudah sangat dekat (H-${days}); cocok untuk akun yang antrean review-nya cepat.` : `Estimasi internal ${total}/100: Jadwal masih cukup jauh (H-${days}); bisa dicicil sebagai tabungan portofolio.`)
        },
        priority: isIdeal
          ? { code: "persiapkan", label: "Persiapkan Sekarang (Ideal 1–3 Bln)", reason: "Jarak 1–3 bulan sebelum perayaan memberi waktu aman untuk proses review microstock." }
          : (isNow
            ? { code: "buat_sekarang", label: "Momen Bulan Ini — Unggah Cepat", reason: "Pencarian sedang aktif sekarang, namun waspadai durasi review akun baru." }
            : { code: "persiapkan", label: "Agenda Musiman Mendatang", reason: "Simpan sebagai referensi produksi bulan-bulan berikutnya." }),
        production: {
          videoTitle: s.title,
          conceptDesc: s.tip,
          categoryId: s.categoryId,
          targetAudience: "Agensi iklan musiman, UMKM, sosial media brand, dan video ucapan korporat",
          engine: s.engine,
          hybridCombo: "svg+canvas",
          styleId: s.styleId,
          paletteId: s.paletteId,
          webglPreset: "abstract_torus",
          cssPreset: "kinetic",
          cssTitle: s.title.slice(0, 20).toUpperCase(),
          cssSubtitle: s.event,
          cssBadge: "SEASONAL LOOP",
          ratio: "16:9",
          duration: 10,
          keywordsEn: s.keyword,
          relevanceReason: s.tip,
          subIdeas: s.subIdeas || [s.title]
        }
      };
    });

    const evergreen = [...state.customTrends, ...BUILTIN_EVERGREEN].map((e) => {
      const total = 82;
      return {
        id: e.id,
        isLive: false,
        group: "evergreen",
        daysUntil: 999,
        topicName: e.title,
        eventLabel: e.isCustom ? "Riset Pribadi" : "Permintaan Stabil Sepanjang Tahun",
        categoryId: e.categoryId || "business_infographics",
        categoryName: CFG.getCategory(e.categoryId || "business_infographics").name,
        sourceName: e.isCustom ? "Catatan Riset Pribadi" : "Pola Permintaan Evergreen Microstock",
        sourceUrl: `https://stock.adobe.com/search/video?k=${encodeURIComponent(e.keyword)}`,
        publishedAt: nowIso,
        checkedAt: nowIso,
        confidence: e.isCustom ? "Input Manual Pengguna" : "Referensi Kategori Evergreen",
        trendIndicator: "Permintaan Stabil • Tidak Terikat Musim",
        scores: {
          total, searchInterest: 76, trendVelocity: 60,
          commercialRelevance: 90, visualPotential: 86, competitionLevel: 64,
          evergreenPotential: 94, timingOpportunity: 82,
          explanation: `Estimasi internal ${total}/100: Nilai komersial & ketahanan jangka panjang tinggi, membutuhkan diferensiasi visual agar menonjol.`
        },
        priority: { code: "evergreen", label: "Potensi Evergreen Jangka Panjang", reason: "Relevan sepanjang tahun; fokus pada kualitas gerak mulus dan desain bersih." },
        production: {
          videoTitle: e.title,
          conceptDesc: e.tip || "Konsep animasi evergreen untuk kebutuhan komersial berkelanjutan.",
          categoryId: e.categoryId || "business_infographics",
          targetAudience: "Bisnis, edukasi, media digital, dan video explainer profesional",
          engine: e.engine || "svg",
          hybridCombo: "svg+canvas+css",
          styleId: e.styleId || "corporate_data",
          paletteId: e.paletteId || "clean_corporate",
          webglPreset: e.webglPreset || "liquid_sphere",
          cssPreset: e.cssPreset || "lower_third",
          cssTitle: e.title.slice(0, 20).toUpperCase(),
          cssSubtitle: "Evergreen Commercial Motion",
          cssBadge: "EVERGREEN",
          ratio: "16:9",
          duration: 10,
          keywordsEn: e.keyword,
          relevanceReason: e.tip || "Dicari secara konsisten sepanjang tahun.",
          subIdeas: e.subIdeas || [e.title]
        }
      };
    });

    return { seasonal, evergreen };
  }

  function getAllOpportunities() {
    const { seasonal, evergreen } = buildStaticItems();
    return [...state.liveItems, ...seasonal, ...evergreen];
  }

  function findSimilarIdeas(item) {
    const cat = CFG.getCategory(item.categoryId);
    const pool = [...(item.production.subIdeas || []), ...(cat.ideas || [])];
    return Array.from(new Set(pool)).slice(0, 6);
  }

  function getExternalVerificationLinks(keyword) {
    const k = encodeURIComponent(keyword || "motion graphics");
    return [
      { name: "Adobe Stock", url: `https://stock.adobe.com/search/video?k=${k}` },
      { name: "Pond5", url: `https://www.pond5.com/search?kw=${k}&media=footage` },
      { name: "Shutterstock", url: `https://www.shutterstock.com/video/search/${k}` },
      { name: "Google Trends", url: `https://trends.google.com/trends/explore?q=${k}` },
      { name: "Google News", url: `https://news.google.com/search?q=${k}` },
      { name: "Exploding Topics", url: `https://explodingtopics.com/` }
    ];
  }

  // 9. AKSI MARK, CUSTOM KEYWORD & SIMPAN IDE
  function toggleMark(id) {
    if (state.markedIds.has(id)) state.markedIds.delete(id);
    else state.markedIds.add(id);
    saveLocalData();
    return state.markedIds.has(id);
  }

  function addCustomKeyword(title, keyword, categoryId) {
    const item = {
      id: "cust_" + Date.now(),
      isCustom: true,
      title,
      keyword,
      categoryId: categoryId || "business_infographics",
      engine: CFG.getCategory(categoryId || "business_infographics").engine,
      styleId: CFG.getCategory(categoryId || "business_infographics").style,
      paletteId: CFG.getCategory(categoryId || "business_infographics").palette,
      tip: "Keyword ditambahkan manual dari hasil riset pribadimu."
    };
    state.customTrends.unshift(item);
    saveLocalData();
    return item;
  }

  function saveIdea(item) {
    if (state.savedIdeas.some((s) => s.id === item.id)) return false;
    state.savedIdeas.unshift({
      id: item.id,
      savedAt: new Date().toISOString(),
      topicName: item.topicName,
      categoryName: item.categoryName,
      sourceUrl: item.sourceUrl,
      production: item.production
    });
    saveLocalData();
    return true;
  }

  function removeSavedIdea(id) {
    state.savedIdeas = state.savedIdeas.filter((s) => s.id !== id);
    saveLocalData();
  }

  loadLocalData();

  return {
    state,
    refreshResearch,
    getAllOpportunities,
    findSimilarIdeas,
    getExternalVerificationLinks,
    toggleMark,
    addCustomKeyword,
    saveIdea,
    removeSavedIdea,
    saveLocalData,
    loadLocalData
  };
})();
  
