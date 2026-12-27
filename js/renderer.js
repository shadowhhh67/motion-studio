// =========================================================================
// MOTION STUDIO v8.0 — PRO CINEMATIC COMPOSITOR + OFFLINE WEBCODECS MP4
// Zero-Stutter Frame-by-Frame MP4 Encoder (Exact Duration, Constant FPS)
// =========================================================================

window.MS_RENDERER = (function () {
  const ENGINES = window.MS_ENGINES;

  // 1. DAFTAR PRESET RESOLUSI RESMI
  const RESOLUTION_PRESETS = {
    hd720:   { id: "hd720",   w: 1280, h: 720,  ratio: "16:9", label: "1280 × 720 (HD Ringan HP)" },
    fhd1080: { id: "fhd1080", w: 1920, h: 1080, ratio: "16:9", label: "1920 × 1080 (Full HD 16:9)" },
    uhd4k:   { id: "uhd4k",   w: 3840, h: 2160, ratio: "16:9", label: "3840 × 2160 (4K UHD — Berat)" },
    vert:    { id: "vert",    w: 1080, h: 1920, ratio: "9:16", label: "1080 × 1920 (Vertical 9:16)" },
    square:  { id: "square",  w: 1080, h: 1080, ratio: "1:1",  label: "1080 × 1080 (Square 1:1)" }
  };

  const PREVIEW_MAX_DIM = {
    low: 480,
    medium: 640,
    high: 960,
    full: 9999
  };

  // 2. STATE INTERNAL RENDERER
  let canvas = null;
  let ctx = null;
  let grainPattern = null;

  let isPlaying = true;
  let isRendering = false;
  let isAsyncRender = false;
  let isOfflineWebCodecs = false;
  let isBatchRunning = false;
  let batchAborted = false;

  let currentTime = 0;
  let lastFrameNow = performance.now();
  let renderStartNow = 0;
  let renderTargetDur = 10;

  let targetWidth = 1920;
  let targetHeight = 1080;
  let activePresetId = "fhd1080";
  let activePreviewQual = "medium";

  let mediaRecorder = null;
  let recordedChunks = [];
  let activeBlobUrl = null;
  let activeResolve = null;
  let onProgressCb = null;
  let getStateCb = null;
  let onTickCb = null;

  let formatInfo = {
    supported: false,
    supportsMp4: false,
    mimeType: "",
    ext: "webm",
    label: "Belum terdeteksi",
    warning: ""
  };

  function makeEven(n) {
    const r = Math.round(n);
    return r % 2 === 0 ? r : r + 1;
  }

  function hasOfflineWebCodecs() {
    return (
      typeof VideoEncoder === "function" &&
      typeof VideoFrame === "function" &&
      Boolean(window.Mp4Muxer && window.Mp4Muxer.Muxer && window.Mp4Muxer.ArrayBufferTarget)
    );
  }

  // Pilih profil H.264 paling cocok untuk resolusi & FPS target
  async function pickWebCodecsConfig(w, h, fps, bitrate) {
    if (!hasOfflineWebCodecs()) return null;

    const is4K = Math.max(w, h) >= 2160;
    const needL42 = fps >= 50 || bitrate > 20000000;
    const codecs = is4K
      ? (fps >= 50
          ? ["avc1.640034", "avc1.4D4034", "avc1.640033", "avc1.4D4033"]
          : ["avc1.640033", "avc1.4D4033", "avc1.420033"])
      : (needL42
          ? ["avc1.64002A", "avc1.4D402A", "avc1.640028", "avc1.4D4028", "avc1.420028"]
          : ["avc1.640028", "avc1.4D4028", "avc1.420028", "avc1.42E01F"]);

    const hwModes = ["no-preference", "prefer-hardware", "prefer-software"];
    for (const hw of hwModes) {
      for (const codec of codecs) {
        const cfg = {
          codec,
          width: w,
          height: h,
          bitrate,
          framerate: fps,
          hardwareAcceleration: hw,
          avc: { format: "avc" }
        };
        try {
          const res = await VideoEncoder.isConfigSupported(cfg);
          if (res && res.supported) return cfg;
        } catch (e) {}
      }
    }
    return null;
  }

  // 3. DETEKSI FORMAT MP4 / WEBM
  function detectFormats() {
    if (hasOfflineWebCodecs()) {
      formatInfo = {
        supported: true,
        supportsMp4: true,
        mimeType: "video/mp4",
        ext: "mp4",
        label: "MP4 Offline (WebCodecs H.264 — Anti Patah)",
        warning: ""
      };
      return formatInfo;
    }

    if (typeof MediaRecorder === "undefined" || (canvas && !canvas.captureStream)) {
      formatInfo = {
        supported: false,
        supportsMp4: false,
        mimeType: "",
        ext: "mp4",
        label: "Tidak Didukung Browser",
        warning: "Browser ini tidak mendukung perekaman video. Gunakan Google Chrome terbaru di Android."
      };
      return formatInfo;
    }

    const mp4Candidates = [
      { mimeType: "video/mp4;codecs=avc1.640028", ext: "mp4", label: "MP4 (H.264 High L4.0)", supportsMp4: true },
      { mimeType: "video/mp4;codecs=avc1.4D4028", ext: "mp4", label: "MP4 (H.264 Main L4.0)", supportsMp4: true },
      { mimeType: "video/mp4;codecs=avc1.42E028", ext: "mp4", label: "MP4 (H.264 Baseline L4.0)", supportsMp4: true },
      { mimeType: "video/mp4;codecs=avc1",        ext: "mp4", label: "MP4 (H.264)", supportsMp4: true },
      { mimeType: "video/mp4",                    ext: "mp4", label: "MP4", supportsMp4: true }
    ];

    const webmCandidates = [
      { mimeType: "video/webm;codecs=vp9", ext: "webm", label: "WebM (VP9)", supportsMp4: false },
      { mimeType: "video/webm;codecs=vp8", ext: "webm", label: "WebM (VP8)", supportsMp4: false },
      { mimeType: "video/webm",            ext: "webm", label: "WebM",       supportsMp4: false }
    ];

    for (const c of mp4Candidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) {
        formatInfo = { ...c, supported: true, warning: "" };
        return formatInfo;
      }
    }

    for (const c of webmCandidates) {
      if (MediaRecorder.isTypeSupported(c.mimeType)) {
        formatInfo = {
          ...c,
          supported: true,
          warning: "Browser ini memakai format WebM (VP9/VP8)."
        };
        return formatInfo;
      }
    }

    formatInfo = {
      supported: true,
      supportsMp4: false,
      mimeType: "",
      ext: "webm",
      label: "Default Browser",
      warning: "Browser menggunakan format perekaman bawaan."
    };
    return formatInfo;
  }

  function checkDeviceCapability(presetId, fps, engineMode) {
    const p = RESOLUTION_PRESETS[presetId] || RESOLUTION_PRESETS.fhd1080;
    const isMobile = /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent || "");
    const memGB = navigator.deviceMemory || (isMobile ? 4 : 8);
    const messages = [];
    let level = "ok";

    if (!formatInfo.supported) {
      return { ok: false, level: "danger", message: formatInfo.warning };
    }
    if (!formatInfo.supportsMp4 && formatInfo.warning) {
      messages.push(formatInfo.warning);
      level = "warn";
    }
    if (p.w >= 3840) {
      if (isMobile && memGB <= 4) {
        level = "danger";
        messages.push(`4K (${p.w}×${p.h}) cukup berat pada HP RAM ≤${memGB} GB. Disarankan 1920×1080.`);
      } else {
        if (level === "ok") level = "warn";
        messages.push(`Mode 4K (${p.w}×${p.h}) butuh waktu render lebih lama. Tutup tab lain agar stabil.`);
      }
    }
    if (isMobile && fps >= 50 && !hasOfflineWebCodecs() && (p.w >= 1920 || engineMode === "webgl" || engineMode === "svg")) {
      if (level === "ok") level = "warn";
      messages.push(`${fps} FPS di resolusi tinggi berat di mode MediaRecorder. Disarankan 30 FPS.`);
    }

    return { ok: true, level, message: messages.join(" ") };
  }

  // 4. FILM GRAIN RINGAN (ANTI-BANDING)
  function initGrainTile() {
    if (!ctx) return;
    const tile = document.createElement("canvas");
    tile.width = 96;
    tile.height = 96;
    const tCtx = tile.getContext("2d");
    const img = tCtx.createImageData(96, 96);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.random() * 255;
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    tCtx.putImageData(img, 0, 0);
    grainPattern = ctx.createPattern(tile, "repeat");
  }

  function applyFilmGrain(grainLevel, bgOpt, mode) {
    const level = parseInt(grainLevel, 10) || 0;
    if (!level || !grainPattern) return;
    if (bgOpt && bgOpt.mode === "greenscreen") return;
    if (mode === "asset" && ENGINES.asset && ENGINES.asset.store && ENGINES.asset.store.bgType === "solid" && ENGINES.asset.store.bgValue.toLowerCase() === "#00ff00") return;

    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = level / 220;
    ctx.globalCompositeOperation = "source-over";
    const ox = Math.floor(Math.random() * 96);
    const oy = Math.floor(Math.random() * 96);
    ctx.translate(-ox, -oy);
    ctx.fillStyle = grainPattern;
    ctx.fillRect(ox, oy, canvas.width + 96, canvas.height + 96);
    ctx.restore();
  }

  // 4B. PRO FX v8.0 COMPOSITOR (Soft Bloom + Cinematic Vignette + Anti-Noise Lock)
  let _gsProbeCanvas = null;
  let _gsProbeCtx = null;
  let _compBaseCanvas = null;
  let _compBaseCtx = null;

  function isCanvasGreenScreen(srcCanvas, stateObj) {
    if (stateObj && stateObj.bgOpt && stateObj.bgOpt.mode === "greenscreen") return true;
    if (
      stateObj && stateObj.mode === "asset" &&
      ENGINES.asset && ENGINES.asset.store &&
      ENGINES.asset.store.bgType === "solid" &&
      String(ENGINES.asset.store.bgValue || "").toLowerCase() === "#00ff00"
    ) return true;
    try {
      if (!_gsProbeCanvas) {
        _gsProbeCanvas = document.createElement("canvas");
        _gsProbeCanvas.width = 4;
        _gsProbeCanvas.height = 4;
        _gsProbeCtx = _gsProbeCanvas.getContext("2d", { willReadFrequently: true });
      }
      _gsProbeCtx.clearRect(0, 0, 4, 4);
      _gsProbeCtx.drawImage(srcCanvas, 0, 0, 4, 4);
      const data = _gsProbeCtx.getImageData(0, 0, 4, 4).data;
      const corners = [0, 3, 12, 15];
      let hits = 0;
      for (let i = 0; i < corners.length; i++) {
        const off = corners[i] * 4;
        if (data[off + 3] > 230 && data[off + 1] > 195 && data[off] < 95 && data[off + 2] < 95) hits++;
      }
      return hits >= 3;
    } catch (e) {
      return false;
    }
  }

  function applyAntiNoiseSolidUnderlay(targetCtx, w, h, stateObj) {
    const FX = window.MS_PRO_FX;
    const pfx = stateObj && stateObj.proFx;
    if (!FX || !pfx || !pfx.enabled || !pfx.antiNoiseLock) return;
    if (stateObj.bgOpt && stateObj.bgOpt.mode === "greenscreen") return;
    if (!isRendering && stateObj.bgOpt && stateObj.bgOpt.mode === "transparent") return;

    try {
      if (!_compBaseCanvas) {
        _compBaseCanvas = document.createElement("canvas");
        _compBaseCtx = _compBaseCanvas.getContext("2d");
      }
      if (_compBaseCanvas.width !== w || _compBaseCanvas.height !== h) {
        _compBaseCanvas.width = w;
        _compBaseCanvas.height = h;
      }
      const pal = stateObj.palette || { bg: "#070b1a" };
      _compBaseCtx.save();
      _compBaseCtx.globalCompositeOperation = "source-over";
      _compBaseCtx.globalAlpha = 1;
      FX.canvas.ensureCleanBackdrop(_compBaseCtx, w, h, pal.bg || "#070b1a", "#060913");
      _compBaseCtx.drawImage(targetCtx.canvas, 0, 0, w, h);
      _compBaseCtx.restore();

      targetCtx.save();
      targetCtx.setTransform(1, 0, 0, 1, 0, 0);
      targetCtx.globalCompositeOperation = "source-over";
      targetCtx.globalAlpha = 1;
      targetCtx.drawImage(_compBaseCanvas, 0, 0, w, h);
      targetCtx.restore();
    } catch (e) {}
  }

  function applyProPostFX(targetCtx, w, h, stateObj) {
    const FX = window.MS_PRO_FX;
    const pfx = stateObj && stateObj.proFx;
    if (!FX || !pfx || !pfx.enabled) return;

    // 1. Kunci latar solid agar piksel transparan tidak jadi bintik abu-abu di MP4
    if (pfx.antiNoiseLock) {
      applyAntiNoiseSolidUnderlay(targetCtx, w, h, stateObj);
    }

    // Otomatis lindungi Green Screen agar Chroma Key tetap murni #00FF00
    if (isCanvasGreenScreen(targetCtx.canvas, stateObj)) return;

    // 2. Soft Bloom / Glow sinematik (halus di preview maupun export 1080p/4K)
    const bloomPct = Number(pfx.bloom) || 0;
    if (bloomPct > 0) {
      FX.canvas.applySoftBloom(targetCtx, targetCtx.canvas, {
        strength: Math.min(0.65, bloomPct / 100),
        blur: Math.max(5, Math.round(w * 0.0065)),
        scale: 0.25,
        blend: "screen"
      });
    }

    // 3. Cinematic Vignette lembut untuk kedalaman bingkai
    const vigPct = Number(pfx.vignette) || 0;
    if (vigPct > 0) {
      FX.canvas.drawCinematicVignette(targetCtx, w, h, Math.min(0.45, vigPct / 100));
    }
  }

  // 5. PENGATURAN UKURAN KANVAS
  function applyResolution(presetId, previewQual, forRender = false) {
    activePresetId = RESOLUTION_PRESETS[presetId] ? presetId : "fhd1080";
    activePreviewQual = PREVIEW_MAX_DIM[previewQual] ? previewQual : "medium";
    const preset = RESOLUTION_PRESETS[activePresetId];

    targetWidth = makeEven(preset.w);
    targetHeight = makeEven(preset.h);

    if (!canvas) return { targetWidth, targetHeight };

    const maxPreview = PREVIEW_MAX_DIM[activePreviewQual];
    if (!forRender && Math.max(targetWidth, targetHeight) > maxPreview) {
      const factor = maxPreview / Math.max(targetWidth, targetHeight);
      canvas.width = makeEven(targetWidth * factor);
      canvas.height = makeEven(targetHeight * factor);
    } else {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
    }

    ENGINES.resetSvgState();
    return {
      targetWidth,
      targetHeight,
      previewWidth: canvas.width,
      previewHeight: canvas.height,
      ratio: preset.ratio
    };
  }

  function calcProgress(tVal, dur, speed, seamless) {
    if (seamless) {
      const cycles = speed >= 1 ? Math.round(speed) : speed;
      let p = ((tVal / dur) * cycles) % 1;
      if (p < 0) p += 1;
      return p;
    }
    return Math.min(1, Math.max(0, (tVal / dur) * speed));
  }

  // 6. MENGGAMBAR 1 FRAME PENUH
  function drawFrameAt(tVal, stateObj) {
    if (!canvas || !ctx || !stateObj) return;
    const dur = Math.max(5, Math.min(60, Number(stateObj.dur) || 10));
    const speed = Math.max(0.25, Math.min(4, Number(stateObj.speed) || 1));
    const seamless = stateObj.seamless !== false;
    const progress = calcProgress(tVal, dur, speed, seamless);

    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";

    const bgModeEl = document.getElementById("optBgMode");
    if (!isRendering && bgModeEl && bgModeEl.value === "transparent") {
      const cw = ctx.canvas.width;
      const ch = ctx.canvas.height;
      const sz = Math.max(12, Math.round(Math.min(cw, ch) / 28));
      for (let y = 0; y < ch; y += sz) {
        for (let x = 0; x < cw; x += sz) {
          ctx.fillStyle = ((x / sz + y / sz) % 2 === 0) ? "#1e293b" : "#0f172a";
          ctx.fillRect(x, y, sz, sz);
        }
      }
    }

    ENGINES.renderFrame(ctx, canvas.width, canvas.height, {
      ...stateObj,
      t: tVal * speed,
      dur,
      progress,
      isRendering
    });

    applyProPostFX(ctx, canvas.width, canvas.height, stateObj);
    applyFilmGrain(stateObj.grain, stateObj.bgOpt, stateObj.mode);
  }

  // 7. LOOP UTAMA (PREVIEW & FALLBACK MEDIARECORDER)
  function tickLoop(now) {
    const dt = Math.min((now - lastFrameNow) / 1000, 0.1);
    lastFrameNow = now;

    const st = getStateCb ? getStateCb() : null;
    const dur = st ? Math.max(5, Math.min(60, Number(st.dur) || 10)) : 10;

    if (isRendering && !isAsyncRender) {
      const elapsed = (now - renderStartNow) / 1000;
      if (elapsed >= renderTargetDur) {
        currentTime = renderTargetDur;
        drawFrameAt(renderTargetDur, st);
        if (onProgressCb) onProgressCb(100, currentTime, renderTargetDur);
        stopRecording(false);
      } else {
        currentTime = elapsed;
        drawFrameAt(currentTime, st);
        const pct = Math.min(99, Math.floor((elapsed / renderTargetDur) * 100));
        if (onProgressCb) onProgressCb(pct, currentTime, renderTargetDur);
      }
      if (onTickCb) onTickCb(currentTime, renderTargetDur, true);
    } else if (!isRendering && isPlaying && st) {
      currentTime = (currentTime + dt) % dur;
      drawFrameAt(currentTime, st);
      if (onTickCb) onTickCb(currentTime, dur, false);
    }

    requestAnimationFrame(tickLoop);
  }

  // 8A. ENGINE UTAMA v7.5: RENDER OFFLINE FRAME-BY-FRAME (WEBCODECS MP4)
  async function runOfflineWebCodecsRender(st, opts, fps, bitrate, webCodecsCfg) {
    const w = canvas.width;
    const h = canvas.height;
    const dur = Math.max(5, Math.min(60, Number(st.dur) || 10));
    const speed = Math.max(0.25, Math.min(4, Number(st.speed) || 1));
    const seamless = st.seamless !== false;
    const totalFrames = Math.max(1, Math.round(renderTargetDur * fps));
    const frameDurUs = Math.round(1000000 / fps);

    let encoder = null;
    let encoderErr = null;

    try {
      const muxer = new window.Mp4Muxer.Muxer({
        target: new window.Mp4Muxer.ArrayBufferTarget(),
        video: {
          codec: "avc",
          width: w,
          height: h
        },
        fastStart: "in-memory"
      });

      encoder = new VideoEncoder({
        output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
        error: (err) => {
          encoderErr = err || new Error("VideoEncoder error");
        }
      });

      encoder.configure(webCodecsCfg);

      isRendering = true;
      isAsyncRender = true;
      isOfflineWebCodecs = true;
      currentTime = 0;
      if (onProgressCb) onProgressCb(0, 0, renderTargetDur);

      for (let f = 0; f < totalFrames; f++) {
        if (!isRendering) break;
        if (encoderErr) throw encoderErr;

        const tVal = f / fps;
        currentTime = tVal;

        if (st.mode === "svg" && typeof ENGINES.renderSvgFrameAsync === "function") {
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = "high";
          await ENGINES.renderSvgFrameAsync(ctx, w, h, {
            ...st,
            t: tVal * speed,
            dur,
            progress: calcProgress(tVal, dur, speed, seamless),
            isRendering: true
          });
          applyProPostFX(ctx, w, h, st);
          applyFilmGrain(st.grain, st.bgOpt, st.mode);
        } else {
          drawFrameAt(tVal, st);
        }

        if (!isRendering) break;

        // Cegah RAM HP penuh jika antrean encoder menumpuk
        while (encoder.encodeQueueSize > 5 && isRendering && !encoderErr) {
          await new Promise((r) => setTimeout(r, 12));
        }
        if (!isRendering) break;
        if (encoderErr) throw encoderErr;

        const timestamp = Math.round((f * 1000000) / fps);
        const frame = new VideoFrame(canvas, {
          timestamp,
          duration: frameDurUs
        });
        try {
          encoder.encode(frame, { keyFrame: f % (fps * 2) === 0 });
        } finally {
          frame.close();
        }

        const pct = Math.min(99, Math.floor(((f + 1) / totalFrames) * 100));
        if (onProgressCb) onProgressCb(pct, tVal, renderTargetDur);
        if (onTickCb) onTickCb(tVal, renderTargetDur, true);

        // Beri napas singkat agar UI progress & tombol Batal tetap responsif
        await new Promise((r) => setTimeout(r, 0));
      }

      if (!isRendering) {
        try { encoder.close(); } catch (e) {}
        return { ok: false, cancelled: true, reason: "Render dibatalkan." };
      }
      if (encoderErr) throw encoderErr;

      await encoder.flush();
      encoder.close();
      encoder = null;
      muxer.finalize();

      const buffer = muxer.target.buffer;
      const blob = new Blob([buffer], { type: "video/mp4" });
      if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
      activeBlobUrl = URL.createObjectURL(blob);

      const safePrefix = String(opts.filePrefix || `motion-${st.mode}-${targetWidth}x${targetHeight}`)
        .replace(/[^a-zA-Z0-9_-]/g, "_");
      const fileName = `${safePrefix}-${fps}fps-${Date.now()}.mp4`;
      const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);

      let fileObj = null;
      try {
        fileObj = new File([blob], fileName, { type: "video/mp4" });
      } catch (e) {}

      if (onProgressCb) onProgressCb(100, renderTargetDur, renderTargetDur);

      return {
        ok: true,
        blob,
        url: activeBlobUrl,
        fileName,
        sizeMB,
        ext: "mp4",
        formatLabel: "MP4 Offline (WebCodecs H.264 — Anti Patah)",
        fileObj
      };
    } catch (err) {
      if (encoder) {
        try { encoder.close(); } catch (e) {}
      }
      return {
        ok: false,
        webCodecsFailed: true,
        reason: err && err.message ? err.message : String(err)
      };
    } finally {
      isRendering = false;
      isAsyncRender = false;
      isOfflineWebCodecs = false;
      applyResolution(activePresetId, activePreviewQual, false);
      const curSt = getStateCb ? getStateCb() : null;
      if (curSt) drawFrameAt(currentTime, curSt);
    }
  }

  // 8B. PEREKAM VIDEO UTAMA (OTOMATIS PILIH OFFLINE WEBCODECS, FALLBACK MEDIARECORDER)
  function renderVideoAsync(opts) {
    return new Promise(async (resolve) => {
      detectFormats();
      if (!formatInfo.supported) {
        resolve({ ok: false, reason: formatInfo.warning });
        return;
      }
      if (isRendering) {
        resolve({ ok: false, reason: "Proses render lain sedang berjalan." });
        return;
      }

      const st = getStateCb ? getStateCb() : null;
      if (!st) {
        resolve({ ok: false, reason: "State animasi belum siap." });
        return;
      }

      const presetId = opts.presetId || activePresetId;
      const fps = parseInt(opts.fps, 10) || 30;
      const bitrate = parseInt(opts.bitrate, 10) || 16000000;
      renderTargetDur = Math.max(5, Math.min(60, Number(opts.dur) || 10));
      onProgressCb = opts.onProgress || null;

      applyResolution(presetId, activePreviewQual, true);

      // Coba Mesin Offline WebCodecs MP4 Dulu (100% Anti Patah & Durasi Pas)
      const wcCfg = await pickWebCodecsConfig(canvas.width, canvas.height, fps, bitrate);
      if (wcCfg) {
        const res = await runOfflineWebCodecsRender(st, opts, fps, bitrate, wcCfg);
        if (res.ok || res.cancelled) {
          resolve(res);
          return;
        }
        // Jika WebCodecs gagal di perangkat tertentu, lanjut fallback ke MediaRecorder
        applyResolution(presetId, activePreviewQual, true);
      }

      // Fallback MediaRecorder (jika offline/browser belum mendukung WebCodecs)
      if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
        applyResolution(activePresetId, activePreviewQual, false);
        resolve({ ok: false, reason: "Browser ini tidak mendukung WebCodecs maupun MediaRecorder." });
        return;
      }

      activeResolve = resolve;
      recordedChunks = [];

      try {
        const stream = canvas.captureStream(fps);
        const recOpts = { videoBitsPerSecond: bitrate };
        if (formatInfo.mimeType && MediaRecorder.isTypeSupported(formatInfo.mimeType)) {
          recOpts.mimeType = formatInfo.mimeType;
        }

        mediaRecorder = new MediaRecorder(stream, recOpts);

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) recordedChunks.push(e.data);
        };

        mediaRecorder.onerror = (ev) => {
          const msg = (ev && ev.error && ev.error.message) ? ev.error.message : "Encoder video gagal.";
          stopRecording(true, msg);
        };

        mediaRecorder.onstop = () => {
          applyResolution(activePresetId, activePreviewQual, false);
          const curSt = getStateCb ? getStateCb() : null;
          if (curSt) drawFrameAt(currentTime, curSt);

          const cancelled = !recordedChunks.length;
          if (cancelled) {
            if (activeResolve) {
              const fn = activeResolve;
              activeResolve = null;
              fn({ ok: false, cancelled: true, reason: "Render dibatalkan." });
            }
            return;
          }

          if (activeBlobUrl) URL.revokeObjectURL(activeBlobUrl);
          const blobType = recOpts.mimeType || "video/webm";
          const ext = blobType.includes("mp4") ? "mp4" : "webm";
          const blob = new Blob(recordedChunks, { type: blobType });
          activeBlobUrl = URL.createObjectURL(blob);

          const safePrefix = String(opts.filePrefix || `motion-${st.mode}-${targetWidth}x${targetHeight}`)
            .replace(/[^a-zA-Z0-9_-]/g, "_");
          const fileName = `${safePrefix}-${fps}fps-${Date.now()}.${ext}`;
          const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);

          let fileObj = null;
          try {
            fileObj = new File([blob], fileName, { type: blobType.split(";")[0] });
          } catch (e) {}

          if (activeResolve) {
            const fn = activeResolve;
            activeResolve = null;
            fn({
              ok: true,
              blob,
              url: activeBlobUrl,
              fileName,
              sizeMB,
              ext,
              formatLabel: formatInfo.label,
              fileObj
            });
          }
        };

        isRendering = true;
        isAsyncRender = false;
        currentTime = 0;
        renderStartNow = performance.now();
        drawFrameAt(0, st);
        mediaRecorder.start(250);
        if (onProgressCb) onProgressCb(0, 0, renderTargetDur);
      } catch (err) {
        applyResolution(activePresetId, activePreviewQual, false);
        isRendering = false;
        isAsyncRender = false;
        resolve({
          ok: false,
          reason: `Gagal memulai perekaman (${targetWidth}×${targetHeight}): ${err.message}.`
        });
      }
    });
  }

  function stopRecording(isCancelled, customReason) {
    isRendering = false;
    isAsyncRender = false;
    if (isCancelled) batchAborted = true;
    if (isOfflineWebCodecs) return;

    if (mediaRecorder && mediaRecorder.state !== "inactive") {
      if (isCancelled) recordedChunks = [];
      try { mediaRecorder.stop(); } catch (e) {}
    } else {
      applyResolution(activePresetId, activePreviewQual, false);
      if (activeResolve) {
        const fn = activeResolve;
        activeResolve = null;
        fn({ ok: false, cancelled: Boolean(isCancelled), reason: customReason || "Dihentikan." });
      }
    }
  }

  // 9. INISIALISASI & KONTROL PUBLIK
  function init(canvasEl, callbacks) {
    canvas = canvasEl;
    ctx = canvas.getContext("2d");
    getStateCb = callbacks && callbacks.getState;
    onTickCb = callbacks && callbacks.onTick;
    detectFormats();
    initGrainTile();
    applyResolution("fhd1080", "medium", false);
    lastFrameNow = performance.now();
    requestAnimationFrame(tickLoop);
  }

  return {
    RESOLUTION_PRESETS,
    init,
    detectFormats,
    checkDeviceCapability,
    applyResolution,
    drawFrameNow(stateObj) { drawFrameAt(currentTime, stateObj); },
    renderVideoAsync,
    cancelRender: () => stopRecording(true, "Dibatalkan pengguna."),
    setPlaying(v) { isPlaying = Boolean(v); },
    isPlaying: () => isPlaying,
    isRendering: () => isRendering,
    setBatchRunning(v) { isBatchRunning = Boolean(v); if (!v) batchAborted = false; },
    isBatchRunning: () => isBatchRunning,
    isBatchAborted: () => batchAborted,
    restartTime(stateObj) {
      currentTime = 0;
      ENGINES.resetSvgState();
      if (stateObj) drawFrameAt(0, stateObj);
    },
    getFormatInfo: () => formatInfo,
    getTargetDimensions: () => ({ w: targetWidth, h: targetHeight, presetId: activePresetId })
  };
})();
