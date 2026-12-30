(() => {
  const data = window.NOVEX_DATA;
  const motionToggle = document.querySelector(".motion-toggle");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  function setMotion(enabled) {
    document.body.classList.toggle("motion-paused", !enabled);
    motionToggle.setAttribute("aria-pressed", String(enabled));
    motionToggle.title = enabled ? "Pause ambient motion" : "Resume ambient motion";
  }
  let motionEnabled = !reducedMotion.matches;
  try {
    const saved = sessionStorage.getItem("novex-motion");
    if (saved) motionEnabled = saved === "on" && !reducedMotion.matches;
  } catch {}
  setMotion(motionEnabled);
  if (reducedMotion.matches) {
    motionToggle.disabled = true;
    motionToggle.title = "Reduced motion is enabled";
  }
  motionToggle.addEventListener("click", () => {
    motionEnabled = !motionEnabled;
    setMotion(motionEnabled);
    try { sessionStorage.setItem("novex-motion", motionEnabled ? "on" : "off"); } catch {}
  });
  const menu = document.querySelector(".menu-toggle");
  const mobileNav = document.querySelector("#mobile-nav");
  function closeMenu() {
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation");
    mobileNav.hidden = true;
  }
  menu.addEventListener("click", () => {
    if (!mobileNav.hidden) return closeMenu();
    mobileNav.hidden = false;
    menu.setAttribute("aria-expanded", "true");
    menu.setAttribute("aria-label", "Close navigation");
  });
  mobileNav.querySelectorAll("a").forEach(link => link.addEventListener("click", closeMenu));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !mobileNav.hidden) { closeMenu(); menu.focus(); }
  });
  window.matchMedia("(min-width: 691px)").addEventListener("change", event => { if (event.matches) closeMenu(); });
  document.querySelector("#year").textContent = new Date().getFullYear();
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add("is-visible"); observer.unobserve(entry.target); }
      });
    }, { threshold: .08 });
    document.querySelectorAll(".reveal").forEach(element => observer.observe(element));
    document.documentElement.classList.add("reveal-ready");
  }
  const form = document.querySelector("#inquiry-form");
  const result = document.querySelector("#inquiry-result");
  const status = document.querySelector("#form-status");
  const submit = form.querySelector("button[type=submit]");
  let whatsapp = data.whatsappUrl;
  let settings = { aiEnabled: false, inquiryEnabled: false, whatsappUrl: whatsapp };
  window.NOVEX_CONFIG = fetch("/api/config").then(response => {
    if (!response.ok) throw new Error("Configuration unavailable");
    return response.json();
  }).then(config => {
    settings = { ...settings, ...config };
    whatsapp = settings.whatsappUrl || whatsapp;
    document.querySelectorAll(".whatsapp-link").forEach(link => {
      const query = link.href.includes("?") ? link.href.slice(link.href.indexOf("?")) : "";
      link.href = whatsapp + query;
      link.hidden = !whatsapp;
    });
    submit.innerHTML = settings.inquiryEnabled ? 'Send project inquiry <svg class="icon"><use href="#i-up"/></svg>' : 'Prepare inquiry <svg class="icon"><use href="#i-up"/></svg>';
    return settings;
  }).catch(() => settings);
  document.querySelectorAll("[data-service]").forEach(link => link.addEventListener("click", () => {
    form.elements.service.value = link.dataset.service;
    form.hidden = false;
    result.hidden = true;
  }));
  window.addEventListener("novex:inquiry", event => {
    const { service, requirements } = event.detail || {};
    if (data.services.some(item => item.id === service)) form.elements.service.value = service;
    if (requirements) form.elements.requirements.value = requirements.slice(0, 4000);
    form.hidden = false;
    result.hidden = true;
    status.textContent = "";
    location.hash = "inquiry";
  });
  const summaryFor = values => {
    const service = data.services.find(item => item.id === values.service);
    return ["NOVEX project inquiry", "Name: " + values.name, "Contact: " + values.contact,
      "Service: " + (service ? service.name : values.service), "Budget: " + (values.budget || "Not provided"),
      "Timeline: " + (values.timeline || "Not provided"), "", "Requirements", values.requirements].join("\n");
  };
  let currentSummary = "";
  function showResult(values, sent, message) {
    currentSummary = summaryFor(values);
    document.querySelector("#result-title").textContent = sent ? "Inquiry submitted" : "Your inquiry is ready";
    document.querySelector("#result-description").textContent = message;
    document.querySelector("#result-summary").textContent = currentSummary;
    const link = document.querySelector("#result-whatsapp");
    link.hidden = sent || !whatsapp;
    if (whatsapp) link.href = whatsapp + "?text=" + encodeURIComponent(currentSummary);
    form.hidden = true;
    result.hidden = false;
    result.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
  form.addEventListener("submit", async event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    submit.disabled = true;
    status.textContent = "Preparing your inquiry…";
    try {
      await window.NOVEX_CONFIG;
      if (!settings.inquiryEnabled) {
        showResult(values, false, "Email delivery is not connected here. Open WhatsApp to send this brief, or copy it to share with NOVEX.");
      } else {
        const response = await fetch("/api/inquiry", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values)
        });
        const body = await response.json();
        if (!response.ok || !body.submitted) throw new Error("Submission unavailable");
        showResult(values, true, "Your inquiry was submitted. NOVEX can follow up using the contact details you provided.");
      }
    } catch {
      showResult(values, false, "Your inquiry could not be submitted. You can send the brief through WhatsApp or copy it to share with NOVEX.");
    } finally {
      submit.disabled = false;
      status.textContent = "";
    }
  });
  document.querySelector("#copy-inquiry").addEventListener("click", async event => {
    const button = event.currentTarget;
    try {
      await navigator.clipboard.writeText(currentSummary);
      button.textContent = "Copied";
    } catch {
      const selection = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(document.querySelector("#result-summary"));
      selection.removeAllRanges();
      selection.addRange(range);
      button.textContent = "Text selected";
    }
  });
  document.querySelector("#edit-inquiry").addEventListener("click", () => {
    result.hidden = true;
    form.hidden = false;
    document.querySelector("#copy-inquiry").textContent = "Copy inquiry";
    form.elements.name.focus({ preventScroll: true });
  });
  document.querySelector("#download-inquiry").addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([currentSummary], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "novex-project-brief.txt";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Liquid-glass pointer shine + gentle hero tilt (fine pointers only).
  if (window.matchMedia("(pointer: fine)").matches && !reducedMotion.matches) {
    document.querySelectorAll(".service-block,.process-step,.why-grid article,.project-card,.studio-panel,.offer-panel,.form-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        const rect = card.getBoundingClientRect();
        card.style.setProperty("--mx", ((event.clientX - rect.left) / rect.width * 100) + "%");
        card.style.setProperty("--my", ((event.clientY - rect.top) / rect.height * 100) + "%");
      });
    });
    const stage = document.querySelector(".hero-stage");
    const browserCard = document.querySelector(".hero-browser");
    if (stage && browserCard) {
      stage.addEventListener("pointermove", event => {
        if (!motionEnabled) return;
        const rect = stage.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        browserCard.style.transform = `perspective(1100px) rotateY(${(-7 + x * 7).toFixed(2)}deg) rotateX(${(3 - y * 6).toFixed(2)}deg) rotate(-3deg)`;
      });
      stage.addEventListener("pointerleave", () => { browserCard.style.transform = ""; });
    }
  }

  // Cyber layer: particle network, cursor glow and scroll progress.
  const progressBar = document.querySelector(".scroll-progress");
  if (progressBar) {
    const updateProgress = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      progressBar.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + "%";
    };
    addEventListener("scroll", updateProgress, { passive: true });
    updateProgress();
  }
  const glow = document.querySelector(".cursor-glow");
  if (glow && window.matchMedia("(pointer: fine)").matches && !reducedMotion.matches) {
    addEventListener("pointermove", event => {
      glow.style.opacity = "1";
      glow.style.transform = `translate(${event.clientX - 260}px, ${event.clientY - 260}px)`;
    }, { passive: true });
  }
  const canvas = document.querySelector(".cyber-particles");
  if (canvas && !reducedMotion.matches) {
    const ctx = canvas.getContext("2d");
    let points = [], width = 0, height = 0;
    const resize = () => {
      width = canvas.width = Math.min(innerWidth, 1920);
      height = canvas.height = Math.min(innerHeight, 1200);
      const count = Math.min(78, Math.max(34, Math.floor(width / 22)));
      points = Array.from({ length: count }, () => ({
        x: Math.random() * width, y: Math.random() * height,
        vx: (Math.random() - .5) * .32, vy: (Math.random() - .5) * .32,
        r: Math.random() * 1.6 + .5
      }));
    };
    resize();
    addEventListener("resize", resize, { passive: true });
    (function drawParticles() {
      requestAnimationFrame(drawParticles);
      if (document.hidden || document.body.classList.contains("motion-paused")) return;
      ctx.clearRect(0, 0, width, height);
      for (const point of points) {
        point.x += point.vx; point.y += point.vy;
        if (point.x < 0 || point.x > width) point.vx *= -1;
        if (point.y < 0 || point.y > height) point.vy *= -1;
        ctx.beginPath();
        ctx.arc(point.x, point.y, point.r, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(165,243,252,.75)";
        ctx.fill();
      }
      for (let i = 0; i < points.length; i++) {
        for (let j = i + 1; j < points.length; j++) {
          const a = points[i], b = points[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const distance = dx * dx + dy * dy;
          if (distance < 15000) {
            ctx.beginPath();
            ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
            ctx.strokeStyle = `rgba(139,150,255,${(1 - distance / 15000) * .22})`;
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
    })();
  }
  // 3D textured layer: rotating wireframe globe + torus knot, and tilt cards.
  if (window.matchMedia("(pointer: fine)").matches && !reducedMotion.matches) {
    document.querySelectorAll(".service-block,.process-step,.why-grid article,.project-card,.index-item,.package-card,.testimonial-card").forEach(card => {
      card.addEventListener("pointermove", event => {
        if (!motionEnabled) return;
        const rect = card.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - .5;
        const y = (event.clientY - rect.top) / rect.height - .5;
        const strength = card.classList.contains("service-block") || card.classList.contains("project-card") ? 4.5 : 9;
        card.style.transform = `perspective(1100px) rotateY(${(x * strength).toFixed(2)}deg) rotateX(${(-y * strength).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
  }
  const heroCanvas = document.querySelector(".hero-3d");
  if (heroCanvas && !reducedMotion.matches) {
    const ctx3d = heroCanvas.getContext("2d");
    let w3 = 0, h3 = 0;
    const resize3d = () => {
      const rect = heroCanvas.getBoundingClientRect();
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w3 = heroCanvas.width = Math.max(320, rect.width * dpr);
      h3 = heroCanvas.height = Math.max(320, rect.height * dpr);
    };
    resize3d();
    addEventListener("resize", resize3d, { passive: true });
    const rotate3d = (point, ax, ay) => {
      let [x, y, z] = point;
      let c = Math.cos(ay), s = Math.sin(ay);
      [x, z] = [x * c - z * s, x * s + z * c];
      c = Math.cos(ax); s = Math.sin(ax);
      [y, z] = [y * c - z * s, y * s + z * c];
      return [x, y, z];
    };
    const project3d = (point, scale, cx, cy) => {
      const depth = 3.4 / (3.4 - point[2]);
      return [cx + point[0] * scale * depth, cy + point[1] * scale * depth, depth, point[2]];
    };
    const strokePath3d = (points, ax, ay, scale, cx, cy, color, width) => {
      ctx3d.beginPath();
      points.forEach((point, index) => {
        const projected = project3d(rotate3d(point, ax, ay), scale, cx, cy);
        if (index === 0) ctx3d.moveTo(projected[0], projected[1]);
        else ctx3d.lineTo(projected[0], projected[1]);
      });
      ctx3d.strokeStyle = color;
      ctx3d.lineWidth = width;
      ctx3d.stroke();
    };
    let angle = 0;
    (function draw3d() {
      requestAnimationFrame(draw3d);
      if (document.hidden || document.body.classList.contains("motion-paused")) return;
      angle += .006;
      ctx3d.clearRect(0, 0, w3, h3);
      const cx = w3 * .56, cy = h3 * .50;
      const scale = Math.min(w3, h3) * .34;
      const ax = .42 + Math.sin(angle * .7) * .12;
      const ay = angle;
      // Textured wireframe globe: latitude + longitude lines
      for (let lat = -75; lat <= 75; lat += 15) {
        const phi = lat * Math.PI / 180, ring = [];
        for (let lon = 0; lon <= 360; lon += 6) {
          const theta = lon * Math.PI / 180;
          ring.push([Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]);
        }
        strokePath3d(ring, ax, ay, scale, cx, cy, "rgba(103,232,249,.20)", 1);
      }
      for (let lon = 0; lon < 360; lon += 15) {
        const theta = lon * Math.PI / 180, ring = [];
        for (let lat = -90; lat <= 90; lat += 6) {
          const phi = lat * Math.PI / 180;
          ring.push([Math.cos(phi) * Math.cos(theta), Math.sin(phi), Math.cos(phi) * Math.sin(theta)]);
        }
        strokePath3d(ring, ax, ay, scale, cx, cy, "rgba(167,139,250,.20)", 1);
      }
      // Glowing textured surface points (fibonacci sphere)
      for (let i = 0; i < 340; i++) {
        const y = 1 - (i / 339) * 2;
        const radius = Math.sqrt(Math.max(0, 1 - y * y));
        const theta = i * 2.39996;
        const point = rotate3d([Math.cos(theta) * radius, y, Math.sin(theta) * radius], ax, ay);
        if (point[2] < -.25) continue;
        const projected = project3d(point, scale, cx, cy);
        const hue = 190 + ((point[1] + 1) / 2) * 110;
        ctx3d.beginPath();
        ctx3d.arc(projected[0], projected[1], 1.1 * projected[2], 0, Math.PI * 2);
        ctx3d.fillStyle = `hsla(${hue},95%,76%,${.28 + (point[2] + 1) * .3})`;
        ctx3d.fill();
      }
      // Iridescent torus knot orbiting through the globe
      const knot = [];
      for (let t = 0; t <= Math.PI * 2 + .01; t += .035) {
        const r = 2 + Math.cos(3 * t);
        knot.push([r * Math.cos(2 * t) * .52, r * Math.sin(2 * t) * .52, Math.sin(3 * t) * .52]);
      }
      strokePath3d(knot, ax * .8, -ay * 1.25, scale * .92, cx, cy, "rgba(232,121,249,.42)", 2.2);
      strokePath3d(knot, ax * .8, -ay * 1.25, scale * .92, cx, cy, "rgba(255,255,255,.20)", .8);
      // Orbit ring with a satellite dot
      const orbit = [];
      for (let t = 0; t <= Math.PI * 2 + .01; t += .05) orbit.push([Math.cos(t) * 1.42, Math.sin(t) * .42, Math.sin(t) * .9]);
      strokePath3d(orbit, .25, ay * .55, scale, cx, cy, "rgba(139,233,253,.34)", 1.2);
      const satellite = project3d(rotate3d([Math.cos(angle * 2.2) * 1.42, Math.sin(angle * 2.2) * .42, Math.sin(angle * 2.2) * .9], .25, ay * .55), scale, cx, cy);
      ctx3d.beginPath();
      ctx3d.arc(satellite[0], satellite[1], 4.2, 0, Math.PI * 2);
      ctx3d.fillStyle = "#a5f3fc";
      ctx3d.shadowColor = "#67e8f9"; ctx3d.shadowBlur = 18;
      ctx3d.fill();
      ctx3d.shadowBlur = 0;
    })();
  }

  // FAQ: keep one answer open at a time.
  document.querySelectorAll(".faq-item").forEach(item => {
    item.addEventListener("toggle", () => {
      if (!item.open) return;
      document.querySelectorAll(".faq-item[open]").forEach(other => { if (other !== item) other.open = false; });
    });
  });
})();

// ROI calculator
(() => {
  const visitors = document.querySelector("#calc-visitors");
  const value = document.querySelector("#calc-value");
  if (!visitors || !value) return;
  const out = document.querySelector("#calc-result");
  const note = document.querySelector("#calc-note");
  const update = () => {
    const v = Number(visitors.value), val = Number(value.value);
    document.querySelector("#calc-visitors-out").textContent = v.toLocaleString();
    document.querySelector("#calc-value-out").textContent = "$" + val;
    const monthly = Math.round(v * 0.03 * val);
    out.textContent = "$" + monthly.toLocaleString() + " / month";
    const days = monthly > 0 ? Math.max(1, Math.round(99 / (monthly / 30))) : 0;
    note.textContent = days ? `That covers your $99 first project in about ${days} day${days === 1 ? "" : "s"}.` : "";
  };
  visitors.addEventListener("input", update);
  value.addEventListener("input", update);
  update();
})();
