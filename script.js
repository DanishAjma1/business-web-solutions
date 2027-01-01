/* 1. Theme Toggle */
const root = document.documentElement;
const themeBtn = document.getElementById("theme-toggle");
const savedTheme = localStorage.getItem("bws-theme") || "dark";
root.setAttribute("data-theme", savedTheme);

if (themeBtn) {
  themeBtn.textContent = savedTheme === "dark" ? "☀" : "☾";
  themeBtn.addEventListener("click", () => {
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    localStorage.setItem("bws-theme", next);
    themeBtn.textContent = next === "dark" ? "☀" : "☾";
  });
}

/* 2. Scroll-Aware Floating Navbar + Mobile Drawer */
const navbar = document.getElementById("navbar");
const mobileBtn = document.getElementById("mobile-menu-btn");
const mobileDrawer = document.getElementById("mobile-drawer");

if (mobileBtn && mobileDrawer) {
  mobileBtn.addEventListener("click", () => {
    const open = mobileDrawer.classList.toggle("is-open");
    mobileBtn.setAttribute("aria-expanded", String(open));
    mobileDrawer.setAttribute("aria-hidden", String(!open));
    mobileBtn.textContent = open ? "✕" : "☰";
  });
  mobileDrawer.querySelectorAll(".drawer-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileDrawer.classList.remove("is-open");
      mobileBtn.setAttribute("aria-expanded", "false");
      mobileDrawer.setAttribute("aria-hidden", "true");
      mobileBtn.textContent = "☰";
    });
  });
}

let lastY = window.scrollY;
window.addEventListener(
  "scroll",
  () => {
    const y = window.scrollY;
    if (!navbar) return;
    if (y > 90 && y > lastY) {
      navbar.classList.add("is-compact");
    } else if (y < lastY || y <= 60) {
      navbar.classList.remove("is-compact");
    }
    lastY = y;
  },
  { passive: true }
);

/* 3. Real Verified .GLB 3D Hero (Coinwise Style, Zero Cartoon Primitives) */
const canvas = document.getElementById("hero-canvas");
// Loaded on demand so a slow or blocked CDN can't break the rest of the page
async function initHero() {
  const THREE = await import("https://esm.sh/three@0.174.0");
  const { GLTFLoader } = await import("https://esm.sh/three@0.174.0/examples/jsm/loaders/GLTFLoader.js");
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.setSize(canvas.clientWidth, canvas.clientHeight, false);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    42,
    canvas.clientWidth / Math.max(canvas.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 0.2, 6.2);

  const keyLight = new THREE.DirectionalLight(0x96c6ea, 3.6);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xf187fb, 3.4);
  rimLight.position.set(-5, 2, -3);
  scene.add(rimLight);

  const blueLight = new THREE.PointLight(0x439cfb, 3.0, 20);
  blueLight.position.set(3, -2, 4);
  scene.add(blueLight);

  const fillLight = new THREE.AmbientLight(0xb597f6, 1.3);
  scene.add(fillLight);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new GLTFLoader();
  const GLB_URL = "https://cdn.jsdelivr.net/gh/drcmda/the-substance@master/public/diamond.glb";

  loader.load(GLB_URL, (gltf) => {
    const base = gltf.scene;
    const blueMat = new THREE.MeshPhysicalMaterial({
      color: 0x439cfb,
      metalness: 0.72,
      roughness: 0.12,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
    });
    const pinkMat = new THREE.MeshPhysicalMaterial({
      color: 0xf187fb,
      metalness: 0.78,
      roughness: 0.14,
      clearcoat: 1,
    });
    const lavenderMat = new THREE.MeshPhysicalMaterial({
      color: 0xb597f6,
      metalness: 0.85,
      roughness: 0.12,
      clearcoat: 1,
    });

    const configs = [
      { pos: [-3.1, 0.85, -1.1], scale: 0.95, mat: pinkMat, rot: [-0.2, 0.8, 0.3] },
      { pos: [0.15, 0.1, -0.2], scale: 1.35, mat: blueMat, rot: [0.3, 0.4, 0.1] },
      { pos: [3.2, -0.55, -0.9], scale: 1.05, mat: lavenderMat, rot: [0.4, -0.5, -0.2] },
    ];

    configs.forEach((cfg) => {
      const clone = base.clone(true);
      clone.traverse((node) => {
        if (node.isMesh) node.material = cfg.mat;
      });
      clone.position.set(...cfg.pos);
      clone.scale.setScalar(cfg.scale);
      clone.rotation.set(...cfg.rot);
      group.add(clone);
    });
  });

  let pointerX = 0;
  let pointerY = 0;
  window.addEventListener(
    "pointermove",
    (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.4;
    },
    { passive: true }
  );

  const onResize = () => {
    const w = canvas.clientWidth;
    const h = Math.max(canvas.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
  };
  window.addEventListener("resize", onResize);

  const clock = new THREE.Clock();
  const animate = () => {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    group.children.forEach((child, idx) => {
      child.rotation.y += 0.0035 + idx * 0.001;
      child.position.y += Math.sin(t * 1.1 + idx * 2) * 0.0015;
    });
    group.rotation.y += (pointerX - group.rotation.y) * 0.04;
    group.rotation.x += (pointerY - group.rotation.x) * 0.04;
    renderer.render(scene, camera);
  };
  animate();
}

}
initHero().catch((err) => console.warn("3D hero unavailable", err));

/* 4. Process steps scroll story */
const story = document.getElementById("steps");
const stepEls = document.querySelectorAll(".step");
const tabEls = document.querySelectorAll(".story-tab");
const bar = document.getElementById("story-progress");
const onStory = () => {
  const total = story.offsetHeight - window.innerHeight;
  const p = Math.min(Math.max(-story.getBoundingClientRect().top / total, 0), 1);
  const idx = Math.min(stepEls.length - 1, Math.floor(p * stepEls.length));
  bar.style.width = `${Math.max(8, p * 100)}%`;
  stepEls.forEach((el, i) => el.classList.toggle("active", i === idx));
  tabEls.forEach((el, i) => el.classList.toggle("active", i === idx));
};
window.addEventListener("scroll", onStory, { passive: true });
tabEls.forEach((btn, i) => btn.addEventListener("click", () => {
  const total = story.offsetHeight - window.innerHeight;
  window.scrollTo({ top: story.offsetTop + (total * (i + 0.5)) / stepEls.length, behavior: "smooth" });
}));

/* 5. Reelmark-Style Curved Perspective Carousel + Niche Bundle Modal */
const reelNiches = [
  {
    niche: "Jewellery",
    img: "images/jewellery.jpg",
    sites: [
      { name: "Aurelia Sovereign Gold House", desc: "Luxury UAE gold storefront + Admin POS.", img: "images/jewellery.jpg", url: "https://aurelia-sovereign-gold-house.vercel.app" },
      { name: "Sapheira Sapphire Ring Journey", desc: "Interactive luxury gemstone showcase.", img: "images/sapheira-sapphire.jpg", url: "https://sapheira-sapphire-ring-journey.vercel.app" },
      { name: "Maison Bellcourt", desc: "Editorial fine-jewellery house experience.", img: "images/maison-bellcourt.jpg", url: "https://maison-bellcourt.vercel.app" },
    ],
  },
  {
    niche: "Logistics",
    img: "images/logistics.jpg",
    sites: [
      { name: "Al-Masar Logistics UAE", desc: "Bilingual UAE freight & relocation quotes.", img: "images/logistics.jpg", url: "https://al-masar-logistics.vercel.app" },
      { name: "Supreme Shipping & Logistics LLC", desc: "Dubai customs & container transport.", img: "images/supreme-shipping.jpg", url: "https://supreme-shipping-logistics.vercel.app" },
    ],
  },
  {
    niche: "Restaurants",
    img: "images/restaurant.jpg",
    sites: [
      { name: "Ember & Oak Dining + POS", desc: "Automated restaurant web & POS suite.", img: "images/restaurant.jpg", url: "https://ai-driven-resturant.vercel.app" },
      { name: "Papa's Pizza Gujrat", desc: "Local visual menu & direct ordering.", img: "images/papas-pizza.jpg", url: "https://papas-pizza-gujrat.vercel.app" },
    ],
  },
  {
    niche: "Agencies",
    img: "images/agency.jpg",
    sites: [
      { name: "Omnipulse Marketing Workflows", desc: "Automated agency workflows & lead capture.", img: "images/agency.jpg", url: "https://omnipulse-web.vercel.app" },
      { name: "MarketFlow (ABCD Media UK)", desc: "UK agency growth & service suite.", img: "images/marketflow-uk.jpg", url: "https://abcdmedia.co.uk" },
    ],
  },
  {
    niche: "Dental Clinic",
    img: "images/clinic.jpg",
    sites: [{ name: "Smart Dental Clinic", desc: "Online patient appointment scheduling.", img: "images/clinic.jpg", url: "https://dentist-clinic-appointment.vercel.app" }],
  },
  {
    niche: "Real Estate",
    img: "images/alden-vale.jpg",
    sites: [
      { name: "Alden & Vale Luxury Estates", desc: "Architectural residences with scroll-scrubbed stories & private advisory.", img: "images/alden-vale.jpg", url: "https://alden-and-vale.vercel.app" },
      { name: "PropTech Real Estate", desc: "Property listings & buyer lead capture.", img: "images/realestate.jpg", url: "https://real-estate-web-demo-nine.vercel.app" },
    ],
  },
  {
    niche: "Fitness & Gym",
    img: "images/fitness.jpg",
    sites: [{ name: "Fitness & Gym POS", desc: "Club membership & front-desk billing.", img: "images/fitness.jpg", url: "https://fintness-platform.vercel.app" }],
  },
  {
    niche: "Barber & Salon",
    img: "images/salon.jpg",
    sites: [{ name: "Muhammadi Studio", desc: "24/7 chair scheduling & grooming studio.", img: "images/salon.jpg", url: "https://barber-shop-pi-ivory.vercel.app" }],
  },
  {
    niche: "Manufacturing",
    img: "images/gujrat-fans.jpg",
    sites: [{ name: "Gujrat Fans Catalog", desc: "Dealer & wholesale product catalog.", img: "images/gujrat-fans.jpg", url: "https://gujrat-fans.vercel.app" }],
  },
];

const reelWrap = document.getElementById("reel-cards");
const bundleModal = document.getElementById("bundle-modal");
const bundleBackdrop = document.getElementById("bundle-backdrop");
const bundleClose = document.getElementById("bundle-close");
const bundleTitle = document.getElementById("bundle-modal-title");
const bundleEyebrow = document.getElementById("bundle-modal-eyebrow");
const bundleGrid = document.getElementById("bundle-grid");

function openBundleModal(item) {
  if (!bundleModal || !bundleGrid) return;
  if (bundleEyebrow) bundleEyebrow.textContent = `${item.sites.length} LIVE WEBSITES IN ${item.niche.toUpperCase()}`;
  if (bundleTitle) bundleTitle.textContent = `${item.niche} Portfolio Bundle`;
  bundleGrid.innerHTML = item.sites
    .map(
      (s) => `
      <a class="bundle-item" href="${s.url}" target="_blank" rel="noopener noreferrer">
        <img src="${s.img}" alt="${s.name}" />
        <div class="bundle-item-body">
          <h4>${s.name}</h4>
          <p>${s.desc}</p>
          <span class="work-link" style="font-size:0.74rem;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;">Visit Live Website ↗</span>
        </div>
      </a>`
    )
    .join("");
  bundleModal.classList.add("is-open");
  bundleModal.setAttribute("aria-hidden", "false");
}

function closeBundleModal() {
  if (!bundleModal) return;
  bundleModal.classList.remove("is-open");
  bundleModal.setAttribute("aria-hidden", "true");
}

if (bundleClose) bundleClose.addEventListener("click", closeBundleModal);
if (bundleBackdrop) bundleBackdrop.addEventListener("click", closeBundleModal);
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeBundleModal();
});

if (reelWrap) {
  const cardEls = reelNiches.map((item) => {
    const isBundle = item.sites.length > 1;
    const el = document.createElement("a");
    el.className = "reel-card" + (isBundle ? " is-bundle" : "");
    el.href = isBundle ? "#work" : item.sites[0].url;
    if (!isBundle) {
      el.target = "_blank";
      el.rel = "noopener noreferrer";
    }
    el.draggable = false;
    el.innerHTML = `
      <img src="${item.img}" alt="${item.niche}" />
      <div class="reel-card-overlay">
        <span class="reel-pill">${isBundle ? `${item.sites.length} Sites Bundle` : "Direct Live Site ↗"}</span>
        <div class="reel-meta">
          <h3>${item.niche}</h3>
          <span>${isBundle ? "Tap to expand bundle" : item.sites[0].name}</span>
        </div>
      </div>`;
    el.addEventListener("click", (e) => {
      if (wasDragged) {
        e.preventDefault();
        return;
      }
      if (isBundle) {
        e.preventDefault();
        openBundleModal(item);
      }
    });
    reelWrap.appendChild(el);
    return el;
  });

  const N = cardEls.length;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mobile = matchMedia("(max-width: 820px)");
  const SPEED = 44;
  let offset = 0;
  let vel = 0;
  let drag = null;
  let wasDragged = false;
  let lastT = null;

  function roundedQuad(p, r) {
    let d = "";
    const n = p.length;
    for (let i = 0; i <= n; i++) {
      const c = p[i % n];
      const a = p[(i + n - 1) % n];
      const b = p[(i + 1) % n];
      const la = Math.hypot(a[0] - c[0], a[1] - c[1]);
      const lb = Math.hypot(b[0] - c[0], b[1] - c[1]);
      const k = Math.min(r, la / 2, lb / 2);
      const p1 = [c[0] + ((a[0] - c[0]) / la) * k, c[1] + ((a[1] - c[1]) / la) * k];
      const p2 = [c[0] + ((b[0] - c[0]) / lb) * k, c[1] + ((b[1] - c[1]) / lb) * k];
      d += (i ? "L" : "M") + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + "Q" + c[0].toFixed(1) + " " + c[1].toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1);
    }
    return `path("${d}Z")`;
  }

  function tick(t) {
    const dt = lastT == null ? 0 : Math.max(0, Math.min(0.1, (t - lastT) / 1000));
    lastT = t;
    const R = reelWrap.getBoundingClientRect();
    if (R.width < 10) {
      requestAnimationFrame(tick);
      return;
    }
    const m = mobile.matches;
    const u = m ? Math.max(R.width / 460, 0.72) : R.width / 1440;
    const cx = R.width / 2;
    const span = (m ? 380 : 700) * u;
    if (!drag) {
      if (Math.abs(vel) > 1) {
        offset += vel * dt;
        vel *= Math.pow(0.05, dt);
      } else {
        vel = 0;
      }
      if (!reduce && !reelWrap.matches(":hover") && !bundleModal.classList.contains("is-open")) offset += SPEED * u * dt;
    }
    const pitch = (m ? 220 : 230) * u;
    const L = pitch * N;
    const cy = R.height / 2;
    const H = (x) => {
      const q = Math.min(1.15, Math.abs(x - cx) / span);
      return (m ? 235 + 48 * Math.pow(q, 2.2) : 275 + 88 * Math.pow(q, 2.4)) * u;
    };

    for (let i = 0; i < N; i++) {
      const xl0 = (((i * pitch - offset) % L) + L) % L - pitch * 1.5;
      const tt = xl0 - cx;
      const x = cx + tt * (1 + 0.075 * (tt / span) * (tt / span));
      const d = Math.min(1.15, Math.abs(x - cx) / span);
      const W = (m ? 195 + 24 * d * d : 202 + 44 * d * d) * u;
      const xl = x - W / 2;
      const xr = x + W / 2;
      const hl = H(xl);
      const hr = H(xr);
      const hm = Math.max(hl, hr);
      const yc = cy - 8 * d * d * u;
      const el = cardEls[i];
      el.style.width = `${W}px`;
      el.style.height = `${hm}px`;
      el.style.transform = `translate(${xl.toFixed(2)}px, ${(yc - hm / 2).toFixed(2)}px)`;
      el.style.clipPath = roundedQuad(
        [
          [0, (hm - hl) / 2],
          [W, (hm - hr) / 2],
          [W, (hm + hr) / 2],
          [0, (hm + hl) / 2],
        ],
        14 * u
      );
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

  reelWrap.addEventListener("pointerdown", (e) => {
    drag = { x: e.clientX, t: performance.now(), moved: 0 };
    wasDragged = false;
    vel = 0;
  });
  reelWrap.addEventListener("pointermove", (e) => {
    if (!drag) return;
    if (e.pointerType === "mouse" && !e.buttons) { drag = null; return; }
    const dx = e.clientX - drag.x;
    const tt = performance.now();
    const dtt = Math.max(1, tt - drag.t);
    offset -= dx;
    vel = (-dx / dtt) * 1000;
    drag.x = e.clientX;
    drag.t = tt;
    drag.moved += Math.abs(dx);
    if (drag.moved > 8 && !wasDragged) {
      wasDragged = true;
      reelWrap.setPointerCapture(e.pointerId);
      reelWrap.classList.add("dragging");
    }
  });
  const endDrag = () => {
    if (!drag) return;
    reelWrap.classList.remove("dragging");
    drag = null;
  };
  reelWrap.addEventListener("pointerup", endDrag);
  reelWrap.addEventListener("pointercancel", endDrag);
}

/* Package buttons fill the inquiry form */
const plans = {
  starter: ["starter", "Build and launch first, decide later", "I need a one-page website with our services, opening hours, map directions and WhatsApp/Call buttons."],
  growth: ["growth", "Yes", "I need a multi-page website with booking or quote requests, a gallery and local search basics."],
  suite: ["suite", "Yes", "I need a storefront with a product catalog, private admin/POS panel and inventory. Please include Arabic options."],
  care: ["", "Yes", "I'd like monthly care: hosting, security, backups and content updates."],
};
let filled = "";
document.querySelectorAll("[data-plan]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    const [plan, care, text] = plans[btn.dataset.plan];
    const goal = document.getElementById("biz-goal");
    const careEl = document.getElementById("biz-care");
    document.getElementById("biz-plan").value = plan;
    careEl.selectedIndex = care === "Yes" ? 0 : 1;
    // never overwrite something the visitor typed
    if (!goal.value.trim() || goal.value === filled) goal.value = filled = text;
    const form = document.getElementById("contact-form");
    form.classList.remove("flash");
    void form.offsetWidth;
    form.classList.add("flash");
    document.getElementById("contact").scrollIntoView({ behavior: "smooth" });
    document.getElementById("biz-name").focus({ preventScroll: true });
  });
});

/* 6. Scroll Reveal Observer */
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);
document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

/* 8. Non-Technical Business Inquiry -> Direct Gmail Compose Integration */
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("biz-name")?.value.trim() || "My Business";
    const industry = document.getElementById("biz-industry")?.value || "";
    const contact = document.getElementById("biz-contact")?.value.trim() || "";
    const care = document.getElementById("biz-care")?.value || "";
    const goal = document.getElementById("biz-goal")?.value.trim() || "";

    const subject = encodeURIComponent(`Website Inquiry: ${name} (${industry})`);
    const body = encodeURIComponent(
      `Business Name: ${name}\nIndustry: ${industry}\nContact (WhatsApp/Email): ${contact}\nAfter-Build Care: ${care}\nPackage: ${document.getElementById("biz-plan").value || "Not sure yet"}\n\nProject Goal:\n${goal}`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=danishajmal@gmail.com&su=${subject}&body=${body}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");

    formStatus.textContent = `Gmail compose opened for ${name}. Just press Send and I will reply within 24 hours.`;
    contactForm.reset();
  });
}

/* Live demo viewer */
const demoSites = reelNiches.flatMap((n) => n.sites);
const demoSelect = document.getElementById("demo-site");
const demoStage = document.getElementById("demo-stage");
const demoFrame = document.getElementById("demo-frame");
const demoOpen = document.getElementById("demo-open");
demoSites.forEach((s, i) => demoSelect.add(new Option(s.name, i)));
let demoView = window.innerWidth < 760 ? "phone" : "desktop";
let demoLive = false;
function fitDemo() {
  const w = demoView === "phone" ? 390 : 1280;
  const h = demoView === "phone" ? 760 : 800;
  const scale = Math.min(1, demoStage.parentElement.clientWidth / w);
  demoFrame.style.cssText = `width:${w}px;height:${h}px;transform:scale(${scale})`;
  demoStage.style.width = `${w * scale}px`;
  demoStage.style.height = `${h * scale}px`;
  document.querySelectorAll("[data-view]").forEach((b) => {
    b.classList.toggle("active", b.dataset.view === demoView);
    b.setAttribute("aria-pressed", String(b.dataset.view === demoView));
  });
}
function showDemo() {
  const site = demoSites[demoSelect.value];
  demoOpen.href = site.url;
  if (demoLive) demoFrame.src = site.url;
}
demoSelect.addEventListener("change", showDemo);
document.querySelectorAll("[data-view]").forEach((b) => b.addEventListener("click", () => { demoView = b.dataset.view; fitDemo(); }));
window.addEventListener("resize", fitDemo);
fitDemo();
showDemo();
// load the embedded site only when the visitor gets close, to keep first load fast
new IntersectionObserver(([entry], obs) => {
  if (!entry.isIntersecting) return;
  demoLive = true;
  showDemo();
  obs.disconnect();
}, { rootMargin: "300px" }).observe(demoStage);

/* Interactive Screencast-Style Solutions Accordion */
const solData = [
  {
    tag: "LOCAL PRESENCE",
    rows: [
      ["Google Maps", "Connected"],
      ["WhatsApp CTA", "One-Tap Live"],
      ["Mobile Load", "Under 1.4s"],
      ["Updates", "24h Turnaround"],
    ],
    cta: "See Live Examples ↗",
    href: "#work",
  },
  {
    tag: "STORES & CATALOGS",
    rows: [
      ["Named Pieces", "Filterable"],
      ["Piece Inquiry", "Ask About Piece"],
      ["Bilingual", "EN / Arabic"],
      ["Commission", "0% Platform Fee"],
    ],
    cta: "Open Aurelia Gold ↗",
    href: "https://aurelia-sovereign-gold-house.vercel.app",
  },
  {
    tag: "BOOKING & QUOTES",
    rows: [
      ["Logistics Form", "From / To / Weight"],
      ["Appointments", "24/7 Self-Book"],
      ["App Fees", "Zero Commission"],
      ["Lead Delivery", "Instant Email/WA"],
    ],
    cta: "Open Al-Masar Logistics ↗",
    href: "https://al-masar-logistics.vercel.app",
  },
  {
    tag: "ADMIN & POS",
    rows: [
      ["Counter Billing", "Live Receipts"],
      ["Inventory", "Auto-Synced"],
      ["Access", "Password-Gated"],
      ["Device", "Phone & Desktop"],
    ],
    cta: "Request POS Demo →",
    href: "#contact",
  },
  {
    tag: "WEB APPS & WORKFLOWS",
    rows: [
      ["Client Portal", "Custom Built"],
      ["Lead Routing", "Automated"],
      ["Reporting", "Real-Time"],
      ["Maintenance", "Handled For You"],
    ],
    cta: "Open Omnipulse ↗",
    href: "https://omnipulse-web.vercel.app",
  },
  {
    tag: "LANDING PAGES",
    rows: [
      ["Hero Motion", "3D / Scroll-Story"],
      ["Launch Speed", "5 to 10 Days"],
      ["Hosting & SSL", "Included"],
      ["Ad Ready", "High Conversion"],
    ],
    cta: "Start Your Page →",
    href: "#contact",
  },
];

const solShowcase = document.getElementById("solutions-showcase");
if (solShowcase) {
  const navBtns = solShowcase.querySelectorAll(".acc-nav-item");
  const items = solShowcase.querySelectorAll(".acc-item");
  const panelTag = document.getElementById("sol-panel-tag");
  const panelRows = document.getElementById("sol-panel-rows");
  const panelLink = document.getElementById("sol-panel-link");

  function setSol(idx) {
    navBtns.forEach((b, i) => b.classList.toggle("active", i === idx));
    items.forEach((it, i) => it.classList.toggle("active", i === idx));
    const d = solData[idx];
    if (!d) return;
    if (panelTag) panelTag.textContent = d.tag;
    if (panelRows) {
      panelRows.innerHTML = d.rows
        .map(([k, v]) => `<div><span>${k}</span><strong>${v}</strong></div>`)
        .join("");
    }
    if (panelLink) {
      panelLink.textContent = d.cta;
      panelLink.href = d.href;
      if (d.href.startsWith("http")) {
        panelLink.target = "_blank";
        panelLink.rel = "noopener noreferrer";
      } else {
        panelLink.removeAttribute("target");
        panelLink.removeAttribute("rel");
      }
    }
  }

  navBtns.forEach((b) =>
    b.addEventListener("click", () => setSol(Number(b.dataset.sol)))
  );
  items.forEach((it) => {
    const trig = it.querySelector(".acc-trigger");
    if (trig) trig.addEventListener("click", () => setSol(Number(it.dataset.sol)));
  });

  const solSection = document.getElementById("solutions");
  let activeSol = 0;
  if (solSection) {
    window.addEventListener(
      "scroll",
      () => {
        if (window.innerWidth <= 1080) return;
        const rect = solSection.getBoundingClientRect();
        const total = solSection.offsetHeight - window.innerHeight;
        if (total <= 0) return;
        const p = Math.min(Math.max(-rect.top / total, 0), 0.999);
        const nextIdx = Math.min(solData.length - 1, Math.floor(p * solData.length));
        if (nextIdx !== activeSol) {
          activeSol = nextIdx;
          setSol(nextIdx);
        }
      },
      { passive: true }
    );
  }
}
