// =========================================================================
// MOTION STUDIO v7.0 — VIDEO RENDERING & DEVICE CAPABILITY ENGINE
// Presets: 1920x1080, 3840x2160 (4K), 1080x1920, 1080x1080, 1280x720
// FPS: 24, 25, 30, 50, 60 | Duration: 5-60s | Seamless Loop | Batch Render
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

  // 3. DETEKSI FORMAT MP4 / WEBM & KAPASITAS PERANGKAT ANDROID
  function detectFormats() {
    if (typeof MediaRecorder === "undefined" || (canvas && !canvas.captureStream)) {
      formatInfo = {
        supported: false,
        supportsMp4: false,
        mimeType: "",
        ext: "mp4",
        label: "Tidak Didukung Browser",
        warning: "Browser ini tidak mendukung MediaRecorder / captureStream. Gunakan Google Chrome versi terbaru di Android."
      };
      return formatInfo;
    }

    // Prioritaskan MP4 H.264 sesuai standar microstock
    const mp4Candidates = [
      { mimeType: "video/mp4;codecs=avc1.42E01E", ext: "mp4", label: "MP4 (H.264 Baseline)", supportsMp4: true },
      { mimeType: "video/mp4;codecs=avc1.4D401E", ext: "mp4", label: "MP4 (H.264 Main)", supportsMp4: true },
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
          warning: "Browser di perangkat ini belum mendukung ekspor MP4 langsung via MediaRecorder, sehingga otomatis memakai format WebM (VP9/VP8)."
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
    let level = "ok"; // "ok" | "warn" | "danger"

    if (!formatInfo.supported) {
      return { ok: false, level: "danger", message: formatInfo.warning };
    }
    if (!formatInfo.supportsMp4 && formatInfo.warning) {
      messages.push(formatInfo.warning);
      level = "warn";
    }

    // Uji dukungan 4K
    if (p.w >= 3840) {
      if (isMobile && memGB <= 4) {
        level = "danger";
        messages.push(`4K (${p.w}×${p.h}) sangat berat pada HP dengan estimasi RAM ≤${memGB} GB dan berisiko crash atau frame patah. Disarankan 1920×1080.`);
      } else {
        if (level === "ok") level = "warn";
        messages.push(`Mode 4K (${p.w}×${p.h}) membutuhkan memori besar. Tutup tab lain & pakai 24–30 FPS agar stabil.`);
      }
    }

    // Uji kombinasi FPS tinggi + Engine berat di mobile
    if (isMobile && fps >= 50 && (p.w >= 1920 || engineMode === "webgl" || engineMode === "svg")) {
      if (level === "ok") level = "warn";
      messages.push(`${fps} FPS di resolusi tinggi dapat membuat HP hangat. Jika hasil terasa patah, turunkan ke 30 FPS.`);
    }

    return {
      ok: true,
      level,
      message: messages.join(" ")
    };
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
    // Jangan tambahkan grain di atas Green Screen agar chroma key bersih
    if (bgOpt && bgOpt.mode === "greenscreen") return;
    if (mode === "asset" && ENGINES.asset.store.bgType === "solid" && ENGINES.asset.store.bgValue.toLowerCase() === "#00ff00") return;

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

  // 5. PENGATURAN UKURAN KANVAS (PREVIEW RINGAN VS OUTPUT PENUH)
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

  // 6. MENGGAMBAR 1 FRAME PENUH (SEAMLESS LOOP + SPEED + SEED + GRAIN)
  function drawFrameAt(tVal, stateObj) {
    if (!canvas || !ctx || !stateObj) return;
    const dur = Math.max(5, Math.min(60, Number(stateObj.dur) || 10));
    const speed = Math.max(0.25, Math.min(4, Number(stateObj.speed) || 1));
    const seamless = stateObj.seamless !== false;

    // Jika seamless loop aktif, progress membungkus bersih 0..1 sesuai pengali kecepatan
    let progress = 0;
    if (seamless) {
      const cycles = speed >= 1 ? Math.round(speed) : speed;
      progress = ((tVal / dur) * cycles) % 1;
      if (progress < 0) progress += 1;
    } else {
      progress = Math.min(1, Math.max(0, (tVal / dur) * speed));
    }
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
      progress
    });

    applyFilmGrain(stateObj.grain, stateObj.bgOpt, stateObj.mode);
  }

  // 7. LOOP UTAMA (PREVIEW & PEREKAMAN REAL-TIME)
  function tickLoop(now) {
    const dt = Math.min((now - lastFrameNow) / 1000, 0.1);
    lastFrameNow = now;

    const st = getStateCb ? getStateCb() : null;
    const dur = st ? Math.max(5, Math.min(60, Number(st.dur) || 10)) : 10;

    if (isRendering) {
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
    } else if (isPlaying && st) {
      currentTime = (currentTime + dt) % dur;
      drawFrameAt(currentTime, st);
      if (onTickCb) onTickCb(currentTime, dur, false);
    }

    requestAnimationFrame(tickLoop);
  }

  // 8. PEREKAM VIDEO ASYNC (MENDUKUNG RENDER TUNGGAL & BATCH)
  function renderVideoAsync(opts) {
    return new Promise((resolve) => {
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

      // Naikkan kanvas ke resolusi target penuh khusus selama perekaman
      applyResolution(presetId, activePreviewQual, true);
      activeResolve = resolve;
      recordedChunks = [];

      try {
        const stream = canvas.captureStream(fps);
        const recOpts = { videoBitsPerSecond: bitrate };
        if (formatInfo.mimeType) recOpts.mimeType = formatInfo.mimeType;

        mediaRecorder = new MediaRecorder(stream, recOpts);

        mediaRecorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) recordedChunks.push(e.data);
        };

        mediaRecorder.onerror = (ev) => {
          const msg = (ev && ev.error && ev.error.message) ? ev.error.message : "Encoder video gagal (coba turunkan resolusi/FPS).";
          stopRecording(true, msg);
        };

        mediaRecorder.onstop = () => {
          // Kembalikan ukuran kanvas ke mode preview ringan agar HP tidak berat
          applyResolution(activePresetId, activePreviewQual, false);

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
          const blobType = formatInfo.mimeType || "video/webm";
          const blob = new Blob(recordedChunks, { type: blobType });
          activeBlobUrl = URL.createObjectURL(blob);

          const safePrefix = String(opts.filePrefix || `motion-${st.mode}-${targetWidth}x${targetHeight}`)
            .replace(/[^a-zA-Z0-9_-]/g, "_");
          const fileName = `${safePrefix}-${fps}fps-${Date.now()}.${formatInfo.ext}`;
          const sizeMB = (blob.size / (1024 * 1024)).toFixed(2);

          let fileObj = null;
          try {
            const cleanMime = blobType.split(";")[0];
            fileObj = new File([blob], fileName, { type: cleanMime });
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
              ext: formatInfo.ext,
              formatLabel: formatInfo.label,
              fileObj
            });
          }
        };

        isRendering = true;
        currentTime = 0;
        renderStartNow = performance.now();
        drawFrameAt(0, st);
        mediaRecorder.start(100);
        if (onProgressCb) onProgressCb(0, 0, renderTargetDur);
      } catch (err) {
        applyResolution(activePresetId, activePreviewQual, false);
        isRendering = false;
        resolve({
          ok: false,
          reason: `Gagal memulai perekaman (${targetWidth}×${targetHeight}): ${err.message}. Coba turunkan resolusi ke 1920×1080 atau 1280×720.`
        });
      }
    });
  }

  function stopRecording(isCancelled, customReason) {
    isRendering = false;
    if (isCancelled) batchAborted = true;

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
