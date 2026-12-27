/* ============================================================================
 * Motion Studio v8.0 — Pro FX, Smooth Easing, Camera Rig & Blending Engine
 * File: js/pro-fx.js (Tahap 1 — Pondasi Modular & 100% Aman untuk v7.5.5)
 * ============================================================================ */
(function (global) {
  "use strict";

  const TAU = Math.PI * 2;

  function clamp(v, min, max) {
    return v < min ? min : (v > max ? max : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp((x - edge0) / (edge1 - edge0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function remap(v, inMin, inMax, outMin, outMax, doClamp) {
    const t = (v - inMin) / (inMax - inMin || 1);
    return lerp(outMin, outMax, doClamp ? clamp(t, 0, 1) : t);
  }

  // --------------------------------------------------------------------------
  // 1. PRO EASING & SPRING PHYSICS (Anti-Kaku ala Apple/Opal & Blender Motion)
  // --------------------------------------------------------------------------
  const MS_EASE = {
    clamp,
    lerp,
    smoothstep,
    remap,

    linear(t) {
      return clamp(t, 0, 1);
    },

    easeInOutSine(t) {
      t = clamp(t, 0, 1);
      return -(Math.cos(Math.PI * t) - 1) / 2;
    },

    easeOutCubic(t) {
      t = clamp(t, 0, 1);
      return 1 - Math.pow(1 - t, 3);
    },

    easeInOutCubic(t) {
      t = clamp(t, 0, 1);
      return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    },

    easeOutQuart(t) {
      t = clamp(t, 0, 1);
      return 1 - Math.pow(1 - t, 4);
    },

    easeOutQuint(t) {
      t = clamp(t, 0, 1);
      return 1 - Math.pow(1 - t, 5);
    },

    easeOutExpo(t) {
      t = clamp(t, 0, 1);
      return t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
    },

    easeInOutExpo(t) {
      t = clamp(t, 0, 1);
      if (t === 0 || t === 1) return t;
      return t < 0.5
        ? Math.pow(2, 20 * t - 10) / 2
        : (2 - Math.pow(2, -20 * t + 10)) / 2;
    },

    easeOutCirc(t) {
      t = clamp(t, 0, 1);
      return Math.sqrt(1 - Math.pow(t - 1, 2));
    },

    easeOutBack(t, overshoot) {
      t = clamp(t, 0, 1);
      const c1 = typeof overshoot === "number" ? overshoot : 1.70158;
      const c3 = c1 + 1;
      return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    },

    easeInOutBack(t, overshoot) {
      t = clamp(t, 0, 1);
      const c1 = typeof overshoot === "number" ? overshoot : 1.70158;
      const c2 = c1 * 1.525;
      return t < 0.5
        ? (Math.pow(2 * t, 2) * ((c2 + 1) * 2 * t - c2)) / 2
        : (Math.pow(2 * t - 2, 2) * ((c2 + 1) * (t * 2 - 2) + c2) + 2) / 2;
    },

    // Fisika pegas analitik (membal alami & halus, deterministik di setiap frame)
    spring(t, stiffness, damping) {
      t = clamp(t, 0, 1);
      if (t === 0) return 0;
      if (t === 1) return 1;
      const k = typeof stiffness === "number" ? stiffness : 180;
      const c = typeof damping === "number" ? damping : 14;
      const w0 = Math.sqrt(k);
      const zeta = c / (2 * w0);
      const time = t * 1.35;
      if (zeta < 1) {
        const wd = w0 * Math.sqrt(1 - zeta * zeta);
        const env = Math.exp(-zeta * w0 * time);
        return 1 - env * (Math.cos(wd * time) + (zeta * w0 / wd) * Math.sin(wd * time));
      }
      const env = Math.exp(-w0 * time);
      return 1 - env * (1 + w0 * time);
    },

    // Stagger: elemen muncul bergantian secara berirama (tidak serentak kaku)
    stagger(progress, index, total, opts) {
      const cfg = opts || {};
      const spread = typeof cfg.spread === "number" ? cfg.spread : 0.35;
      const span = typeof cfg.duration === "number" ? cfg.duration : 0.45;
      const easeFn = typeof cfg.ease === "function" ? cfg.ease : MS_EASE.easeOutExpo;
      const denom = Math.max(1, (total || 1) - 1);
      const delay = (index / denom) * spread;
      const localT = clamp((progress - delay) / Math.max(0.05, span), 0, 1);
      return easeFn(localT);
    },

    // Seamless loop helpers (0..1 kembali mulus ke titik awal)
    loopWave(progress, freq, phase) {
      return Math.sin(progress * TAU * (freq || 1) + (phase || 0));
    },

    loopPulse(progress, freq, phase) {
      return 0.5 - 0.5 * Math.cos(progress * TAU * (freq || 1) + (phase || 0));
    },

    pingPong(progress) {
      const p = ((progress % 1) + 1) % 1;
      return p < 0.5 ? p * 2 : (1 - p) * 2;
    },

    loopEnterHoldExit(progress, enterEnd, exitStart, easeInFn, easeOutFn) {
      const eEnd = typeof enterEnd === "number" ? enterEnd : 0.18;
      const xStart = typeof exitStart === "number" ? exitStart : 0.82;
      const fnIn = typeof easeInFn === "function" ? easeInFn : MS_EASE.easeOutExpo;
      const fnOut = typeof easeOutFn === "function" ? easeOutFn : MS_EASE.easeInOutCubic;
      const p = ((progress % 1) + 1) % 1;
      if (p < eEnd) return fnIn(p / Math.max(0.001, eEnd));
      if (p > xStart) return 1 - fnOut((p - xStart) / Math.max(0.001, 1 - xStart));
      return 1;
    }
  };

  // --------------------------------------------------------------------------
  // 2. CINEMATIC CAMERA RIG (Auto-Orbit, Slow Dolly & Organic Breathing)
  // --------------------------------------------------------------------------
  const cameraRig = {
    getOrbitPose(progress, opts) {
      const cfg = opts || {};
      const radius = typeof cfg.radius === "number" ? cfg.radius : 8;
      const baseY = typeof cfg.height === "number" ? cfg.height : 3.2;
      const arcRad = typeof cfg.arc === "number" ? cfg.arc : 0.55;
      const fullSpin = !!cfg.fullSpin;
      const breathAmp = typeof cfg.breathAmp === "number" ? cfg.breathAmp : 0.18;
      const startAngle = typeof cfg.startAngle === "number" ? cfg.startAngle : 0;

      const angle = fullSpin
        ? startAngle + progress * TAU
        : startAngle + Math.sin(progress * TAU) * arcRad;

      const yOffset = Math.sin(progress * TAU * 2) * breathAmp;
      const rOffset = Math.cos(progress * TAU) * (cfg.dollyAmp || 0.35);
      const r = radius + rOffset;

      return {
        x: Math.sin(angle) * r,
        y: baseY + yOffset,
        z: Math.cos(angle) * r,
        angle: angle
      };
    },

    getDollyBreath(progress, opts) {
      const cfg = opts || {};
      const zoomAmp = typeof cfg.zoomAmp === "number" ? cfg.zoomAmp : 0.035;
      const panX = typeof cfg.panX === "number" ? cfg.panX : 14;
      const panY = typeof cfg.panY === "number" ? cfg.panY : 8;
      const tiltDeg = typeof cfg.tiltDeg === "number" ? cfg.tiltDeg : 0.8;

      const wave1 = Math.sin(progress * TAU);
      const wave2 = Math.cos(progress * TAU);
      return {
        scale: 1 + (0.5 - 0.5 * wave2) * zoomAmp,
        tx: wave1 * panX,
        ty: Math.sin(progress * TAU * 2) * panY * 0.5,
        rotRad: (wave1 * tiltDeg * Math.PI) / 180
      };
    },

    apply25DCamera(ctx, w, h, progress, opts) {
      const pose = cameraRig.getDollyBreath(progress, opts);
      ctx.translate(w * 0.5 + pose.tx, h * 0.5 + pose.ty);
      if (pose.rotRad) ctx.rotate(pose.rotRad);
      ctx.scale(pose.scale, pose.scale);
      ctx.translate(-w * 0.5, -h * 0.5);
      return pose;
    }
  };

  // --------------------------------------------------------------------------
  // 3. CANVAS 2D PRO BLENDING, SOFT BLOOM, GLASS UI & DATA PULSE
  // --------------------------------------------------------------------------
  let _bloomCanvas = null;
  let _bloomCtx = null;

  function getBloomBuffer(w, h, scale) {
    const s = scale || 0.25;
    const bw = Math.max(64, Math.round(w * s));
    const bh = Math.max(64, Math.round(h * s));
    if (!_bloomCanvas) {
      _bloomCanvas = document.createElement("canvas");
      _bloomCtx = _bloomCanvas.getContext("2d");
    }
    if (_bloomCanvas.width !== bw || _bloomCanvas.height !== bh) {
      _bloomCanvas.width = bw;
      _bloomCanvas.height = bh;
    }
    return { canvas: _bloomCanvas, ctx: _bloomCtx, w: bw, h: bh };
  }

  function roundedRectPath(ctx, x, y, w, h, r) {
    const rad = Math.min(r || 0, w * 0.5, h * 0.5);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w, y, x + w, y + h, rad);
    ctx.arcTo(x + w, y + h, x, y + h, rad);
    ctx.arcTo(x, y + h, x, y, rad);
    ctx.arcTo(x, y, x + w, y, rad);
    ctx.closePath();
  }

  const canvasFX = {
    roundedRectPath,

    // Kunci background solid anti-bintik abu-abu saat render MP4
    ensureCleanBackdrop(ctx, w, h, topColor, bottomColor) {
      const c1 = topColor || "#060913";
      const c2 = bottomColor || "#0d1528";
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, c1);
      grad.addColorStop(1, c2);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.globalAlpha = 1;
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    },

    // Soft Bloom ringan khusus HP (downscale 1/4 + additive screen blend)
    applySoftBloom(ctx, sourceCanvas, opts) {
      if (!ctx || !sourceCanvas) return;
      const cfg = opts || {};
      const strength = typeof cfg.strength === "number" ? cfg.strength : 0.38;
      if (strength <= 0.01) return;
      const blurPx = typeof cfg.blur === "number" ? cfg.blur : 10;
      const scale = typeof cfg.scale === "number" ? cfg.scale : 0.25;
      const blend = cfg.blend || "screen";

      const w = sourceCanvas.width;
      const h = sourceCanvas.height;
      const buf = getBloomBuffer(w, h, scale);

      buf.ctx.save();
      buf.ctx.clearRect(0, 0, buf.w, buf.h);
      if ("filter" in buf.ctx) {
        buf.ctx.filter = `blur(${blurPx}px) brightness(1.15)`;
      }
      buf.ctx.drawImage(sourceCanvas, 0, 0, buf.w, buf.h);
      buf.ctx.restore();

      ctx.save();
      ctx.globalCompositeOperation = blend;
      ctx.globalAlpha = clamp(strength, 0, 1);
      ctx.drawImage(buf.canvas, 0, 0, w, h);
      ctx.restore();
    },

    // Kartu Dark/Light Glassmorphism + Border Sweep (ala Video 4 Opal UI)
    drawGlassCard(ctx, x, y, w, h, radius, opts) {
      const cfg = opts || {};
      const fillTop = cfg.fillTop || "rgba(22, 32, 54, 0.78)";
      const fillBottom = cfg.fillBottom || "rgba(10, 15, 28, 0.88)";
      const borderColor = cfg.borderColor || "rgba(148, 187, 255, 0.24)";
      const accentColor = cfg.accentColor || "#38bdf8";
      const sweep = typeof cfg.sweepProgress === "number" ? cfg.sweepProgress : -1;

      ctx.save();
      ctx.shadowColor = cfg.shadowColor || "rgba(0, 0, 0, 0.45)";
      ctx.shadowBlur = typeof cfg.shadowBlur === "number" ? cfg.shadowBlur : 28;
      ctx.shadowOffsetY = typeof cfg.shadowY === "number" ? cfg.shadowY : 12;

      const bg = ctx.createLinearGradient(x, y, x, y + h);
      bg.addColorStop(0, fillTop);
      bg.addColorStop(1, fillBottom);
      roundedRectPath(ctx, x, y, w, h, radius);
      ctx.fillStyle = bg;
      ctx.fill();

      ctx.shadowColor = "transparent";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetY = 0;

      ctx.save();
      roundedRectPath(ctx, x, y, w, h, radius);
      ctx.clip();
      const sheen = ctx.createLinearGradient(x, y, x + w * 0.4, y + h * 0.55);
      sheen.addColorStop(0, "rgba(255, 255, 255, 0.14)");
      sheen.addColorStop(0.5, "rgba(255, 255, 255, 0.02)");
      sheen.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = sheen;
      ctx.fillRect(x, y, w, h);

      if (sweep >= 0) {
        const p = ((sweep % 1) + 1) % 1;
        const sx = lerp(x - w * 0.4, x + w * 1.4, p);
        const glowGrad = ctx.createRadialGradient(sx, y, 4, sx, y, w * 0.45);
        glowGrad.addColorStop(0, accentColor);
        glowGrad.addColorStop(1, "rgba(56, 189, 248, 0)");
        ctx.globalCompositeOperation = "screen";
        ctx.globalAlpha = 0.55;
        ctx.fillStyle = glowGrad;
        ctx.fillRect(x, y, w, 4);
      }
      ctx.restore();

      roundedRectPath(ctx, x, y, w, h, radius);
      ctx.strokeStyle = borderColor;
      ctx.lineWidth = cfg.borderWidth || 1.25;
      ctx.stroke();

      ctx.restore();
    },

    // Cahaya pendar aditif (orb / rim glow / lens flare)
    drawGlowOrb(ctx, x, y, radius, color, alpha) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.globalAlpha = typeof alpha === "number" ? alpha : 0.6;
      const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.22, color || "#38bdf8");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, Math.max(1, radius), 0, TAU);
      ctx.fill();
      ctx.restore();
    },

    // Koneksi Plexus halus antar node (ala Video 5 & 10)
    drawPlexusNetwork(ctx, points, opts) {
      if (!points || !points.length) return;
      const cfg = opts || {};
      const maxDist = cfg.maxDist || 170;
      const lineColor = cfg.lineColor || "56, 189, 248";
      const nodeColor = cfg.nodeColor || "#7dd3fc";
      const maxAlpha = typeof cfg.maxAlpha === "number" ? cfg.maxAlpha : 0.45;

      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = cfg.lineWidth || 1.1;

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          if (d < maxDist) {
            const alpha = (1 - d / maxDist) * maxAlpha;
            ctx.strokeStyle = `rgba(${lineColor}, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const r = p.r || 2.8;
        canvasFX.drawGlowOrb(ctx, p.x, p.y, r * 4.5, nodeColor, 0.55);
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, r, 0, TAU);
        ctx.fill();
      }
      ctx.restore();
    },

    // Aliran pulsa data bercahaya di sepanjang jalur sirkuit/workflow (ala Video 10)
    drawDataPulsePath(ctx, pts, progress, opts) {
      if (!pts || pts.length < 2) return;
      const cfg = opts || {};
      const trackColor = cfg.trackColor || "rgba(56, 189, 248, 0.22)";
      const pulseColor = cfg.pulseColor || "#38bdf8";
      const lineWidth = cfg.lineWidth || 2.2;
      const tailLen = typeof cfg.tailLen === "number" ? cfg.tailLen : 0.16;

      const segs = [];
      let totalLen = 0;
      for (let i = 0; i < pts.length - 1; i++) {
        const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
        segs.push({ a: pts[i], b: pts[i + 1], start: totalLen, len });
        totalLen += len;
      }
      if (totalLen <= 0.001) return;

      function sampleAt(u) {
        const dist = clamp(u, 0, 1) * totalLen;
        for (let i = 0; i < segs.length; i++) {
          const s = segs[i];
          if (dist <= s.start + s.len || i === segs.length - 1) {
            const lt = clamp((dist - s.start) / (s.len || 1), 0, 1);
            return { x: lerp(s.a.x, s.b.x, lt), y: lerp(s.a.y, s.b.y, lt) };
          }
        }
        return pts[pts.length - 1];
      }

      ctx.save();
      ctx.strokeStyle = trackColor;
      ctx.lineWidth = lineWidth;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
      ctx.stroke();

      const p = ((progress % 1) + 1) % 1;
      const steps = 14;
      ctx.globalCompositeOperation = "lighter";
      for (let i = 0; i < steps; i++) {
        const f0 = i / steps;
        const f1 = (i + 1) / steps;
        const u0 = p - tailLen * (1 - f0);
        const u1 = p - tailLen * (1 - f1);
        if (u1 < 0 || u0 > 1) continue;
        const q0 = sampleAt(u0);
        const q1 = sampleAt(u1);
        ctx.strokeStyle = pulseColor;
        ctx.globalAlpha = f1 * 0.9;
        ctx.lineWidth = lineWidth * (1 + f1 * 0.9);
        ctx.beginPath();
        ctx.moveTo(q0.x, q0.y);
        ctx.lineTo(q1.x, q1.y);
        ctx.stroke();
      }

      const head = sampleAt(p);
      canvasFX.drawGlowOrb(ctx, head.x, head.y, lineWidth * 6, pulseColor, 0.85);
      ctx.restore();
    },

    // Vignette sinematik bersih (tanpa bintik noise kasar)
    drawCinematicVignette(ctx, w, h, strength) {
      const s = typeof strength === "number" ? strength : 0.35;
      if (s <= 0.01) return;
      ctx.save();
      const cx = w * 0.5;
      const cy = h * 0.5;
      const rInner = Math.min(w, h) * 0.36;
      const rOuter = Math.hypot(cx, cy);
      const vg = ctx.createRadialGradient(cx, cy, rInner, cx, cy, rOuter);
      vg.addColorStop(0, "rgba(0,0,0,0)");
      vg.addColorStop(1, `rgba(2, 6, 16, ${clamp(s, 0, 0.85)})`);
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }
  };

  // --------------------------------------------------------------------------
  // 4. WEBGL / THREE.JS PRO STUDIO LIGHTING, TONE MAPPING & MATERIALS
  // --------------------------------------------------------------------------
  const threeFX = {
    upgradeRenderer(renderer, opts) {
      if (!renderer) return;
      const cfg = opts || {};
      const THREE = global.THREE;
      try {
        if (THREE && "ACESFilmicToneMapping" in THREE) {
          renderer.toneMapping = THREE.ACESFilmicToneMapping;
          renderer.toneMappingExposure = typeof cfg.exposure === "number" ? cfg.exposure : 1.12;
        }
        if (THREE && "SRGBColorSpace" in THREE && "outputColorSpace" in renderer) {
          renderer.outputColorSpace = THREE.SRGBColorSpace;
        } else if (THREE && "sRGBEncoding" in THREE && "outputEncoding" in renderer) {
          renderer.outputEncoding = THREE.sRGBEncoding;
        }
        if (cfg.shadows !== false && renderer.shadowMap) {
          renderer.shadowMap.enabled = true;
          if (THREE && "PCFSoftShadowMap" in THREE) {
            renderer.shadowMap.type = THREE.PCFSoftShadowMap;
          }
        }
      } catch (e) {}
    },

    // Pencahayaan Studio 3-Titik (Key + Fill + Rim Light ala Video 1, 6, 9)
    setupStudioLights(THREE, scene, opts) {
      if (!THREE || !scene) return null;
      const cfg = opts || {};
      const group = new THREE.Group();
      group.name = "MS_ProStudioLights";

      const hemi = new THREE.HemisphereLight(
        cfg.skyColor || 0xdbeafe,
        cfg.groundColor || 0x1e1b4b,
        typeof cfg.hemiIntensity === "number" ? cfg.hemiIntensity : 0.75
      );
      group.add(hemi);

      const key = new THREE.DirectionalLight(
        cfg.keyColor || 0xfff5e4,
        typeof cfg.keyIntensity === "number" ? cfg.keyIntensity : 1.65
      );
      key.position.set(6, 9, 7);
      if (cfg.shadows !== false) {
        key.castShadow = true;
        if (key.shadow) {
          key.shadow.mapSize.width = 1024;
          key.shadow.mapSize.height = 1024;
          key.shadow.bias = -0.0005;
        }
      }
      group.add(key);

      const fill = new THREE.DirectionalLight(
        cfg.fillColor || 0x60a5fa,
        typeof cfg.fillIntensity === "number" ? cfg.fillIntensity : 0.7
      );
      fill.position.set(-7, 4, 5);
      group.add(fill);

      const rim = new THREE.DirectionalLight(
        cfg.rimColor || 0x38bdf8,
        typeof cfg.rimIntensity === "number" ? cfg.rimIntensity : 1.35
      );
      rim.position.set(-2, 6, -8);
      group.add(rim);

      scene.add(group);

      if (cfg.fogColor && THREE.FogExp2) {
        scene.fog = new THREE.FogExp2(cfg.fogColor, cfg.fogDensity || 0.032);
      }

      return { group, hemi, key, fill, rim };
    },

    makeClayMaterial(THREE, color, opts) {
      const cfg = opts || {};
      return new THREE.MeshStandardMaterial({
        color: color,
        roughness: typeof cfg.roughness === "number" ? cfg.roughness : 0.52,
        metalness: typeof cfg.metalness === "number" ? cfg.metalness : 0.06,
        emissive: cfg.emissive || 0x000000,
        emissiveIntensity: cfg.emissiveIntensity || 0
      });
    },

    makeGlassMaterial(THREE, color, opts) {
      const cfg = opts || {};
      const MatClass = THREE.MeshPhysicalMaterial || THREE.MeshStandardMaterial;
      return new MatClass({
        color: color || 0x93c5fd,
        roughness: typeof cfg.roughness === "number" ? cfg.roughness : 0.12,
        metalness: typeof cfg.metalness === "number" ? cfg.metalness : 0.08,
        transparent: true,
        opacity: typeof cfg.opacity === "number" ? cfg.opacity : 0.42
      });
    },

    makeMetallicMaterial(THREE, color, opts) {
      const cfg = opts || {};
      return new THREE.MeshStandardMaterial({
        color: color || 0x94a3b8,
        roughness: typeof cfg.roughness === "number" ? cfg.roughness : 0.24,
        metalness: typeof cfg.metalness === "number" ? cfg.metalness : 0.85,
        emissive: cfg.emissive || 0x000000,
        emissiveIntensity: cfg.emissiveIntensity || 0
      });
    },

    makeGlowMaterial(THREE, color, intensity) {
      return new THREE.MeshStandardMaterial({
        color: color || 0x38bdf8,
        emissive: color || 0x38bdf8,
        emissiveIntensity: typeof intensity === "number" ? intensity : 1.4,
        roughness: 0.2,
        metalness: 0.1
      });
    }
  };

  // --------------------------------------------------------------------------
  // 5. SVG PRO GLOW & SOFT SHADOW DEFINITIONS
  // --------------------------------------------------------------------------
  const svgFX = {
    injectGlowDefs(svgEl) {
      if (!svgEl || svgEl.querySelector("#msProGlow")) return;
      const ns = "http://www.w3.org/2000/svg";
      let defs = svgEl.querySelector("defs");
      if (!defs) {
        defs = document.createElementNS(ns, "defs");
        svgEl.insertBefore(defs, svgEl.firstChild);
      }
      const wrapper = document.createElementNS(ns, "g");
      wrapper.innerHTML =
        '<filter id="msProGlow" x="-40%" y="-40%" width="180%" height="180%">' +
        '  <feGaussianBlur stdDeviation="4.5" result="blur"/>' +
        '  <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>' +
        '</filter>' +
        '<filter id="msProSoftShadow" x="-30%" y="-30%" width="160%" height="160%">' +
        '  <feDropShadow dx="0" dy="8" stdDeviation="8" flood-color="#000000" flood-opacity="0.35"/>' +
        '</filter>';
      while (wrapper.firstChild) defs.appendChild(wrapper.firstChild);
    }
  };

  // --------------------------------------------------------------------------
  // 6. PENGATURAN GLOBAL v8.0 & SELF-TEST
  // --------------------------------------------------------------------------
  const MS_PRO_FX = {
    version: "8.0.0-stage1",
    settings: {
      bloomEnabled: true,
      bloomStrength: 0.34,
      cameraMotion: true,
      vignetteStrength: 0.28,
      antiNoiseLock: true
    },
    ease: MS_EASE,
    camera: cameraRig,
    canvas: canvasFX,
    three: threeFX,
    svg: svgFX,

    selfTest() {
      const s = MS_EASE.spring(0.5);
      const e = MS_EASE.easeOutExpo(0.5);
      const p = cameraRig.getOrbitPose(0.25);
      return {
        ok: isFinite(s) && isFinite(e) && isFinite(p.x),
        version: MS_PRO_FX.version,
        springMid: Number(s.toFixed(4)),
        expoMid: Number(e.toFixed(4))
      };
    }
  };

  global.MS_EASE = MS_EASE;
  global.MS_PRO_FX = MS_PRO_FX;

  try {
    console.log("[Motion Studio] Pro FX " + MS_PRO_FX.version + " siap digunakan.");
  } catch (e) {}
})(window);
  