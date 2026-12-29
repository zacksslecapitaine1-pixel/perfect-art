"use strict";
(() => {
  document.getElementById("year").textContent = new Date().getFullYear();
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Bandeau : on double la liste pour un défilement sans coupure
  const track = document.querySelector(".track");
  [...track.children].forEach((li) => {
    const copy = li.cloneNode(true);
    copy.setAttribute("aria-hidden", "true");
    track.appendChild(copy);
  });

  // Les six pôles défilent un à un
  const poles = [
    "Architecture et décoration",
    "Communication et signalétique",
    "Création et personnalisation",
    "Événementiel et scénographie",
    "Textile personnalisé",
    "Graphisme et 3D",
  ];
  const pole = document.getElementById("pole");
  let i = 0;
  setInterval(() => {
    pole.classList.add("out");
    setTimeout(() => {
      i = (i + 1) % poles.length;
      pole.textContent = poles[i];
      pole.classList.remove("out");
    }, 350);
  }, 2600);

  // Fond en profondeur : points et traits, comme un plan qui se dessine
  const canvas = document.getElementById("scene");
  const ctx = canvas.getContext("2d");
  // Sans la feuille de style, on masque le fond pour que le texte reste lisible
  if (!ctx || getComputedStyle(canvas).position !== "fixed") { canvas.hidden = true; return; }
  let w, h, dots, px = 0, py = 0, tx = 0, ty = 0;

  function resize() {
    const r = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * r; canvas.height = h * r;
    ctx.setTransform(r, 0, 0, r, 0, 0);
    const n = Math.min(70, Math.round((w * h) / 16000));
    dots = Array.from({ length: n }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      z: 0.3 + Math.random() * 0.7,
      vx: (Math.random() - 0.5) * 0.25,
      vy: (Math.random() - 0.5) * 0.25,
      m: Math.random() < 0.4,
    }));
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);
    px += (tx - px) * 0.04; py += (ty - py) * 0.04;
    const pts = dots.map((d) => {
      d.x = (d.x + d.vx * d.z + w) % w;
      d.y = (d.y + d.vy * d.z + h) % h;
      return { x: d.x + px * d.z * 30, y: d.y + py * d.z * 30, z: d.z, m: d.m };
    });
    for (let a = 0; a < pts.length; a++) {
      const p = pts[a];
      for (let b = a + 1; b < pts.length; b++) {
        const q = pts[b];
        const dist = Math.hypot(p.x - q.x, p.y - q.y);
        if (dist < 120) {
          ctx.strokeStyle = `rgba(35,31,32,${0.13 * (1 - dist / 120)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
      }
      ctx.fillStyle = p.m ? `rgba(236,0,140,${0.7 * p.z})` : `rgba(35,31,32,${0.35 * p.z})`;
      ctx.beginPath(); ctx.arc(p.x, p.y, 3 * p.z, 0, Math.PI * 2); ctx.fill();
    }
    if (!calm) requestAnimationFrame(draw);
  }

  addEventListener("pointermove", (e) => {
    tx = e.clientX / w - 0.5;
    ty = e.clientY / h - 0.5;
  }, { passive: true });
  addEventListener("resize", () => { resize(); if (calm) draw(); });
  resize();
  draw();
})();
