// =========================================================================
// MOTION STUDIO v8.0 — CONFIGURATION MODULE (18 Visual Styles + 14 Palettes)
// 14 Color Palettes (5 tokens), 14 Visual Styles, 15 Microstock Categories,
// 5 Animation Engines (+ Asset PNG), & Hybrid Modes
// =========================================================================

window.MS_CONFIG = (function () {
  // 1. 14 COLOR PALETTES (6 Lama + 8 Baru — 5 Token Warna Konsisten)
  const PALETTES = {
    flat_nature: {
      id: "flat_nature", name: "Flat Nature Cerah",
      bg: "#0ea5e9", primary: "#22c55e", secondary: "#15803d", accent: "#facc15", support: "#f8fafc",
      promptDesc: "Biru langit cerah (#0ea5e9), Hijau alam (#22c55e, #15803d), Kuning matahari (#facc15), dan Putih bersih (#f8fafc)"
    },
    cyber_blue: {
      id: "cyber_blue", name: "Cyber Blue & Purple",
      bg: "#070b1a", primary: "#38bdf8", secondary: "#818cf8", accent: "#c084fc", support: "#e0f2fe",
      promptDesc: "Biru gelap futuristik (#070b1a), Cyan neon (#38bdf8), Indigo (#818cf8), Ungu terang (#c084fc), dan Putih kebiruan (#e0f2fe)"
    },
    dark_gold: {
      id: "dark_gold", name: "Dark & Gold",
      bg: "#090806", primary: "#f59e0b", secondary: "#b45309", accent: "#fde047", support: "#fef3c7",
      promptDesc: "Hitam mewah (#090806), Emas utama (#f59e0b), Perunggu (#b45309), Kilau emas terang (#fde047), dan Krem hangat (#fef3c7)"
    },
    festive_red: {
      id: "festive_red", name: "Festive Red & Gold",
      bg: "#2b070c", primary: "#dc2626", secondary: "#15803d", accent: "#facc15", support: "#fff7ed",
      promptDesc: "Merah marun dalam (#2b070c), Merah meriah (#dc2626), Hijau pinus (#15803d), Emas perayaan (#facc15), dan Putih salju (#fff7ed)"
    },
    clean_corporate: {
      id: "clean_corporate", name: "Clean Corporate",
      bg: "#f1f5f9", primary: "#1d4ed8", secondary: "#0f172a", accent: "#0ea5e9", support: "#64748b",
      promptDesc: "Latar putih korporat (#f1f5f9), Biru profesional (#1d4ed8), Navy gelap (#0f172a), Aksen cyan (#0ea5e9), dan Abu netral (#64748b)"
    },
    vibrant_sunset: {
      id: "vibrant_sunset", name: "Vibrant Sunset",
      bg: "#1e102e", primary: "#f97316", secondary: "#ec4899", accent: "#fde047", support: "#f5d0fe",
      promptDesc: "Ungu senja (#1e102e), Oranye terang (#f97316), Pink magenta (#ec4899), Kuning hangat (#fde047), dan Lavender lembut (#f5d0fe)"
    },
    pastel_dream: {
      id: "pastel_dream", name: "Pastel Dream",
      bg: "#fdf4ff", primary: "#f472b6", secondary: "#a78bfa", accent: "#38bdf8", support: "#475569",
      promptDesc: "Latar pastel lembut (#fdf4ff), Pink pastel (#f472b6), Lilac (#a78bfa), Biru langit pastel (#38bdf8), dan Abu lembut (#475569)"
    },
    ocean_teal: {
      id: "ocean_teal", name: "Ocean Blue & Teal",
      bg: "#042f2e", primary: "#14b8a6", secondary: "#0284c7", accent: "#5eead4", support: "#ccfbf1",
      promptDesc: "Biru laut dalam (#042f2e), Teal (#14b8a6), Biru samudra (#0284c7), Aqua terang (#5eead4), dan Putih mint (#ccfbf1)"
    },
    earthy_natural: {
      id: "earthy_natural", name: "Earthy Natural",
      bg: "#1f1b16", primary: "#a16207", secondary: "#65a30d", accent: "#d97706", support: "#ede9dc",
      promptDesc: "Cokelat tanah gelap (#1f1b16), Oker hangat (#a16207), Hijau zaitun (#65a30d), Amber natural (#d97706), dan Krem organik (#ede9dc)"
    },
    monochrome: {
      id: "monochrome", name: "Monochrome",
      bg: "#0a0a0a", primary: "#ffffff", secondary: "#737373", accent: "#e5e5e5", support: "#404040",
      promptDesc: "Hitam pekat (#0a0a0a), Putih kontras (#ffffff), Abu medium (#737373), Perak terang (#e5e5e5), dan Abu arang (#404040)"
    },
    electric_neon: {
      id: "electric_neon", name: "Electric Neon",
      bg: "#050510", primary: "#00f5d4", secondary: "#ff007f", accent: "#fee440", support: "#9b5de5",
      promptDesc: "Hitam neon (#050510), Cyan elektrik (#00f5d4), Pink laser (#ff007f), Kuning neon (#fee440), dan Ungu listrik (#9b5de5)"
    },
    terracotta_cream: {
      id: "terracotta_cream", name: "Terracotta & Cream",
      bg: "#fbf5ec", primary: "#c2410c", secondary: "#9a3412", accent: "#d97706", support: "#44403c",
      promptDesc: "Krem hangat (#fbf5ec), Terracotta utama (#c2410c), Bata gelap (#9a3412), Emas tanah (#d97706), dan Batu hangat (#44403c)"
    },
    ice_silver: {
      id: "ice_silver", name: "Ice Blue & Silver",
      bg: "#0c192c", primary: "#7dd3fc", secondary: "#cbd5e1", accent: "#e0f2fe", support: "#64748b",
      promptDesc: "Biru es malam (#0c192c), Biru es cerah (#7dd3fc), Perak metalik (#cbd5e1), Kilau salju (#e0f2fe), dan Baja dingin (#64748b)"
    },
    botanical_green: {
      id: "botanical_green", name: "Botanical Green",
      bg: "#062117", primary: "#10b981", secondary: "#047857", accent: "#a3e635", support: "#ecfdf5",
      promptDesc: "Hijau hutan dalam (#062117), Zamrud segar (#10b981), Daun tua (#047857), Lime botani (#a3e635), dan Putih daun (#ecfdf5)"
    }
  };

  // 2. 14 VISUAL STYLES (Setiap gaya punya bentuk, tekstur, garis, & gerak berbeda)
  const STYLES = {
    flat_vector: {
      id: "flat_vector", name: "Flat Vector",
      traits: "Bentuk geometris bersih, tepi tajam tanpa bayangan berat, gerak mulus easing modern",
      texture: "clean", strokeScale: 0, motionType: "smooth", shadow: 0
    },
    abstract_waves: {
      id: "abstract_waves", name: "Abstract Waves",
      traits: "Gelombang kurva berlapis, gradasi mengalir, ritme sinusoidal organik",
      texture: "gradient", strokeScale: 1.2, motionType: "wave", shadow: 12
    },
    isometric_vector: {
      id: "isometric_vector", name: "Isometric Vector",
      traits: "Proyeksi blok 3D isometrik 30°, sisi terang-sedang-gelap, pergerakan vertikal bertingkat",
      texture: "iso_grid", strokeScale: 0.6, motionType: "stepped", shadow: 4
    },
    neon_cyberpunk: {
      id: "neon_cyberpunk", name: "Neon Cyberpunk",
      traits: "Grid perspektif, garis bercahaya neon (glow), HUD futuristik & denyut energi cepat",
      texture: "scanline", strokeScale: 1.6, motionType: "pulse", shadow: 20
    },
    corporate_data: {
      id: "corporate_data", name: "Corporate Data",
      traits: "Diagram batang, garis tren presisi, simpul data bersih, tata letak simetris bisnis",
      texture: "subtle_grid", strokeScale: 1.0, motionType: "linear_ease", shadow: 2
    },
    particle_bokeh: {
      id: "particle_bokeh", name: "Particle Bokeh",
      traits: "Lingkaran cahaya transparan berbagai kedalaman (depth), melayang lembut dan berpendar",
      texture: "glow_soft", strokeScale: 0, motionType: "drift", shadow: 18
    },
    paper_cutout: {
      id: "paper_cutout", name: "Paper Cutout",
      traits: "Lapisan kertas bertumpuk dengan bayangan jatuh (drop shadow) lembut & paralaks",
      texture: "paper_depth", strokeScale: 0, motionType: "parallax", shadow: 16
    },
    hand_drawn: {
      id: "hand_drawn", name: "Hand Drawn / Doodle",
      traits: "Garis sketsa bergetar halus (boil effect), bentuk coretan organik ekspresif",
      texture: "sketch", strokeScale: 1.8, motionType: "jitter", shadow: 0
    },
    retro_vintage: {
      id: "retro_vintage", name: "Retro Vintage",
      traits: "Garis matahari retro 80s, tekstur halftone/garis horizontal klasik, warna nostalgia",
      texture: "halftone", strokeScale: 1.3, motionType: "retro_step", shadow: 0
    },
    kinetic_typography: {
      id: "kinetic_typography", name: "Kinetic Typography",
      traits: "Tipografi bold dinamis, blok masking, transisi teks berirama editorial & iklan",
      texture: "clean", strokeScale: 1.4, motionType: "snap", shadow: 4
    },
    minimal_line: {
      id: "minimal_line", name: "Minimal Line Art",
      traits: "Hanya garis tipis presisi (monoline) tanpa isian penuh, animasi stroke-dashoffset elegan",
      texture: "clean", strokeScale: 1.1, motionType: "draw", shadow: 0
    },
    soft_3d_clay: {
      id: "soft_3d_clay", name: "Soft 3D / Clay",
      traits: "Bentuk bulat empuk seperti tanah liat 3D dengan highlight radial lembut & pantulan halus",
      texture: "clay_shade", strokeScale: 0, motionType: "elastic", shadow: 14
    },
    editorial_collage: {
      id: "editorial_collage", name: "Editorial Collage",
      traits: "Komposisi bingkai majalah asimetris, potongan kartu geometris, ritme stop-motion modern",
      texture: "collage_frame", strokeScale: 1.0, motionType: "collage", shadow: 10
    },
    cinematic_atmosphere: {
      id: "cinematic_atmosphere", name: "Cinematic Atmosphere",
      traits: "Sinar cahaya volumetrik (light rays), kabut halus, vignette sinematik & gerak lambat megah",
      texture: "vignette", strokeScale: 0.4, motionType: "slow_cinematic", shadow: 22
    },
    glassmorphism_ui: {
      id: "glassmorphism_ui", name: "Glassmorphism UI (Pro v8)",
      traits: "Kartu kaca gelap modern ala Apple/Opal, specular highlight, border glow sweep, kurva easeOutExpo & stagger",
      texture: "glow_soft", strokeScale: 1.0, motionType: "spring_ui", shadow: 24
    },
    ai_circuit_hud: {
      id: "ai_circuit_hud", name: "AI Chip & Circuit Pulse (Pro v8)",
      traits: "Prosesor AI pusat dengan aliran pulsa data bercahaya di papan sirkuit futuristik & glow aditif",
      texture: "scanline", strokeScale: 1.2, motionType: "pulse", shadow: 20
    },
    isometric_diorama: {
      id: "isometric_diorama", name: "Isometric Eco-City (Pro v8)",
      traits: "Kota isometrik padat berlapis dengan bayangan seragam, kincir angin berputar & lalu lintas cahaya mikro",
      texture: "iso_grid", strokeScale: 0.6, motionType: "smooth", shadow: 16
    },
    dna_neural_plexus: {
      id: "dna_neural_plexus", name: "DNA & Neural Plexus (Pro v8)",
      traits: "Heliks ganda DNA 3D berputar di tengah jaringan plexus bercahaya & partikel kedalaman bokeh",
      texture: "glow_soft", strokeScale: 1.0, motionType: "slow_cinematic", shadow: 18
    }
  };

  // 3. 15 MICROSTOCK CATEGORIES
  const CATEGORIES = {
    abstract_bg: {
      id: "abstract_bg", name: "Abstract Backgrounds",
      engine: "canvas", style: "abstract_waves", palette: "cyber_blue",
      keywords: "abstract flowing background loop motion graphics",
      ideas: ["Liquid Gradient Waves", "Glowing Energy Ribbons", "Minimalist Geometric Mesh"]
    },
    business_infographics: {
      id: "business_infographics", name: "Business & Infographics",
      engine: "svg", style: "corporate_data", palette: "clean_corporate",
      keywords: "business growth chart infographic flat vector loop",
      ideas: ["Rising Revenue Bar Chart", "Global Team Network KPI", "Quarterly Growth Dashboard"]
    },
    tech_ai: {
      id: "tech_ai", name: "Technology & Artificial Intelligence",
      engine: "hybrid", style: "neon_cyberpunk", palette: "cyber_blue",
      keywords: "artificial intelligence neural network data center loop",
      ideas: ["AI Neural Core Pulse", "Data Center Server Nodes", "Autonomous Cyber Grid"]
    },
    nature_env: {
      id: "nature_env", name: "Nature & Environment",
      engine: "svg", style: "paper_cutout", palette: "botanical_green",
      keywords: "eco friendly renewable energy nature vector animation",
      ideas: ["Wind Turbine & Solar Valley", "Botanical Leaves Parallax", "Ocean Conservation Waves"]
    },
    space_astronomy: {
      id: "space_astronomy", name: "Space & Astronomy",
      engine: "webgl", style: "cinematic_atmosphere", palette: "ice_silver",
      keywords: "outer space planet orbit galaxy 3d loop",
      ideas: ["Orbiting Exoplanet Ring", "Deep Space Nebula Drift", "Satellite Telemetry Orbit"]
    },
    titles_typo: {
      id: "titles_typo", name: "Titles & Typography",
      engine: "css", style: "kinetic_typography", palette: "monochrome",
      keywords: "kinetic typography lower third title reveal animation",
      ideas: ["Modern Editorial Headline", "Broadcast News Lower Third", "Bold Minimal Promo Opener"]
    },
    motion_overlays: {
      id: "motion_overlays", name: "Motion Effects & Overlays",
      engine: "canvas", style: "particle_bokeh", palette: "dark_gold",
      keywords: "golden bokeh dust light leak overlay loop",
      ideas: ["Floating Gold Bokeh Dust", "Anamorphic Light Streaks", "Sparkle Transition Overlay"]
    },
    seasonal_cultural: {
      id: "seasonal_cultural", name: "Seasonal & Cultural",
      engine: "svg", style: "flat_vector", palette: "festive_red",
      keywords: "holiday festive celebration motion graphics loop",
      ideas: ["Festive Lanterns & Stars", "Winter Snowfall Ornaments", "Cultural Pattern Mandala"]
    },
    education_science: {
      id: "education_science", name: "Education & Science",
      engine: "svg", style: "minimal_line", palette: "ocean_teal",
      keywords: "science laboratory atom education line art animation",
      ideas: ["Atom Electron Orbit", "Digital E-Learning Icons", "Chemistry Molecular Graph"]
    },
    medical_health: {
      id: "medical_health", name: "Medical & Healthcare",
      engine: "hybrid", style: "corporate_data", palette: "ocean_teal",
      keywords: "medical healthcare dna helix heartbeat monitor loop",
      ideas: ["DNA Double Helix Pulse", "ECG Heartbeat Telemetry", "Biotech Cellular Shield"]
    },
    architecture_const: {
      id: "architecture_const", name: "Architecture & Construction",
      engine: "svg", style: "isometric_vector", palette: "terracotta_cream",
      keywords: "isometric smart city architecture blueprint animation",
      ideas: ["Isometric Smart City Blocks", "Architectural Blueprint Draw", "Sustainable Urban Skyline"]
    },
    food_beverage: {
      id: "food_beverage", name: "Food & Beverage",
      engine: "svg", style: "hand_drawn", palette: "terracotta_cream",
      keywords: "coffee culinary food doodle flat vector loop",
      ideas: ["Steaming Coffee Cup Doodle", "Organic Farm-to-Table Icons", "Restaurant Menu Promo Loop"]
    },
    finance_economy: {
      id: "finance_economy", name: "Finance & Economy",
      engine: "hybrid", style: "corporate_data", palette: "dark_gold",
      keywords: "global finance stock market fintech candlestick loop",
      ideas: ["Digital Payment Flow", "Global Trade Supply Chain", "Market Candlestick Momentum"]
    },
    transport_industry: {
      id: "transport_industry", name: "Transportation & Industry",
      engine: "svg", style: "isometric_vector", palette: "clean_corporate",
      keywords: "global logistics shipping route ev transport animation",
      ideas: ["International Shipping Route", "Electric Vehicle Charging", "Automated Factory Logistics"]
    },
    social_marketing: {
      id: "social_marketing", name: "Social Media & Marketing",
      engine: "css", style: "editorial_collage", palette: "vibrant_sunset",
      keywords: "social media marketing notification engagement animation",
      ideas: ["Viral Engagement UI Cards", "Flash Promo Kinetic Banner", "Creator Subscribe Lower Third"]
    }
  };

  // 4. ANIMATION ENGINES & HYBRID COMBINATIONS
  const ENGINES = {
    canvas: { id: "canvas", name: "Canvas 2D", short: "CANVAS 2D", desc: "Partikel, bokeh, light trails, gelombang, pola generatif" },
    svg:    { id: "svg", name: "SVG Motion", short: "SVG MOTION", desc: "Flat vector, ikon, infografis, line art, logo, geometris" },
    css:    { id: "css", name: "CSS Motion", short: "CSS MOTION", desc: "Kinetic typography, lower thirds, transisi teks, UI cards" },
    webgl:  { id: "webgl", name: "WebGL 3D", short: "WEBGL 3D", desc: "Objek 3D abstrak, metalik, liquid 3D, bentuk geometris 3D" },
    hybrid: { id: "hybrid", name: "Hybrid", short: "HYBRID ENGINE", desc: "Kombinasi multi-lapisan (SVG, Canvas, CSS, WebGL)" },
    asset:  { id: "asset", name: "Aset PNG", short: "ASSET BUILDER", desc: "Animasikan gambar PNG/JPG dari galeri + Hapus Background" }
  };

  const HYBRID_COMBOS = [
    { id: "svg+canvas", name: "SVG + Canvas (Vektor di atas Partikel)" },
    { id: "css+svg", name: "CSS + SVG (Tipografi & UI + Vektor)" },
    { id: "canvas+css", name: "Canvas + CSS (Background Partikel + Teks)" },
    { id: "svg+canvas+css", name: "SVG + Canvas + CSS (Full 3-Layer Stack)" },
    { id: "webgl+css", name: "WebGL 3D + CSS (Objek 3D + Lower Third / Judul)" }
  ];

  // PRNG Deterministik (Mulberry32) untuk fitur Random Seed
  function createSeededRng(seedNum) {
    let a = (parseInt(seedNum, 10) || 1337) >>> 0;
    return function () {
      a |= 0;
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  return {
    PALETTES,
    STYLES,
    CATEGORIES,
    ENGINES,
    HYBRID_COMBOS,
    getPalette(id) { return PALETTES[id] || PALETTES.cyber_blue; },
    getStyle(id) { return STYLES[id] || STYLES.flat_vector; },
    getCategory(id) { return CATEGORIES[id] || CATEGORIES.tech_ai; },
    createSeededRng
  };
})();
