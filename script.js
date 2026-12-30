import * as THREE from "https://esm.sh/three@0.174.0";
import { GLTFLoader } from "https://esm.sh/three@0.174.0/examples/jsm/loaders/GLTFLoader.js";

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

  const keyLight = new THREE.DirectionalLight(0xffe6f0, 3.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xc84672, 2.8);
  rimLight.position.set(-5, 2, -3);
  scene.add(rimLight);

  const fillLight = new THREE.AmbientLight(0x4c1d57, 1.1);
  scene.add(fillLight);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new GLTFLoader();
  const GLB_URL = "https://cdn.jsdelivr.net/gh/drcmda/the-substance@master/public/diamond.glb";

  loader.load(GLB_URL, (gltf) => {
    const base = gltf.scene;
    const roseMat = new THREE.MeshPhysicalMaterial({
      color: 0xc84672,
      metalness: 0.78,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const plumMat = new THREE.MeshPhysicalMaterial({
      color: 0x581c87,
      metalness: 0.85,
      roughness: 0.14,
      clearcoat: 1,
    });
    const obsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x1a1026,
      metalness: 0.9,
      roughness: 0.1,
      clearcoat: 1,
    });

    const configs = [
      { pos: [0, 0.45, 0], scale: 1.45, mat: roseMat, rot: [0.3, 0.4, 0.1] },
      { pos: [-2.3, 0.9, -1.1], scale: 0.95, mat: plumMat, rot: [-0.2, 0.8, 0.3] },
      { pos: [2.4, 0.65, -0.9], scale: 1.05, mat: obsidianMat, rot: [0.4, -0.5, -0.2] },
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

/* 4. 360dvh Sticky Flagship Scroll-Story */
const storyChapters = [
  {
    eyebrow: "01 / LUXURY JEWELLERY",
    title: "Aurelia Sovereign Gold House",
    desc: "A luxury gold and bespoke jewellery website built to turn browsers into private showroom appointments and direct WhatsApp inquiries.",
    outcomes: [
      "Named gold pieces with instant inquiry buttons",
      "English and Arabic bilingual experience for UAE buyers",
      "Built-in private Admin POS counter for daily store sales",
    ],
    img: "images/jewellery.jpg",
    badge: "Live Storefront + Admin POS",
    url: "https://aurelia-sovereign-gold-house.vercel.app",
  },
  {
    eyebrow: "02 / FREIGHT & LOGISTICS",
    title: "Al-Masar Logistics UAE",
    desc: "A complete bilingual UAE freight and relocation platform designed so business clients can request accurate shipping quotes in seconds.",
    outcomes: [
      "Quick quote form with From, To, Weight, and Cargo Type",
      "Clear service breakdown for sea, air, and UAE relocations",
      "Fast mobile experience for on-the-go operations managers",
    ],
    img: "images/logistics.jpg",
    badge: "Bilingual UAE Logistics Platform",
    url: "https://al-masar-logistics.vercel.app",
  },
  {
    eyebrow: "03 / RESTAURANTS & DINING",
    title: "Ember & Oak + Papa's Pizza",
    desc: "Mouth-watering digital menus and ordering flows built to increase direct orders without paying heavy third-party commissions.",
    outcomes: [
      "Visual menu categories that load fast on every phone",
      "Direct table booking, takeaway, and POS workflow support",
      "Easy seasonal menu and price updates handled for you",
    ],
    img: "images/restaurant.jpg",
    badge: "Hospitality & Direct Ordering",
    url: "https://ai-driven-resturant.vercel.app",
  },
  {
    eyebrow: "04 / AGENCIES & AUTOMATION",
    title: "Omnipulse & MarketFlow UK",
    desc: "High-converting agency websites paired with automated lead capture so inquiries go straight to your team without manual chasing.",
    outcomes: [
      "Clear service positioning that wins higher-value retainers",
      "Automated follow-up workflows and client dashboards",
      "Ongoing hosting, speed, and content updates included",
    ],
    img: "images/agency.jpg",
    badge: "Agency Growth & Workflows",
    url: "https://omnipulse-web.vercel.app",
  },
  {
    eyebrow: "05 / CLINICS & BOOKINGS",
    title: "Smart Dental Clinic & Salon Booking",
    desc: "Calm, trustworthy websites for clinics, salons, and fitness clubs where clients book their own appointments 24/7.",
    outcomes: [
      "Simple online appointment booking with zero phone tag",
      "Clear treatment lists, pricing, and location directions",
      "Reliable uptime and security handled continuously",
    ],
    img: "images/clinic.jpg",
    badge: "24/7 Client Scheduling",
    url: "https://dentist-clinic-appointment.vercel.app",
  },
];

const storySection = document.getElementById("story-section");
const storyEyebrow = document.getElementById("story-eyebrow");
const storyTitle = document.getElementById("story-title");
const storyDesc = document.getElementById("story-desc");
const storyOutcomes = document.getElementById("story-outcomes");
const storyImg = document.getElementById("story-img");
const storyBadge = document.getElementById("story-badge");
const storyLink = document.getElementById("story-link");
const storyProgress = document.getElementById("story-progress");
const storyTabsWrap = document.getElementById("story-tabs");

let activeChapter = -1;

function renderChapter(idx) {
  if (idx === activeChapter || !storyChapters[idx]) return;
  activeChapter = idx;
  const ch = storyChapters[idx];
  if (storyEyebrow) storyEyebrow.textContent = ch.eyebrow;
  if (storyTitle) storyTitle.textContent = ch.title;
  if (storyDesc) storyDesc.textContent = ch.desc;
  if (storyOutcomes) {
    storyOutcomes.innerHTML = ch.outcomes.map((item) => `<li>${item}</li>`).join("");
  }
  if (storyImg) {
    storyImg.src = ch.img;
    storyImg.alt = ch.title;
  }
  if (storyBadge) storyBadge.textContent = ch.badge;
  if (storyLink) storyLink.href = ch.url;
  if (storyTabsWrap) {
    Array.from(storyTabsWrap.children).forEach((btn, i) => {
      btn.classList.toggle("active", i === idx);
    });
  }
}

if (storyTabsWrap) {
  storyChapters.forEach((ch, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "story-tab" + (idx === 0 ? " active" : "");
    btn.textContent = `0${idx + 1}`;
    btn.addEventListener("click", () => renderChapter(idx));
    storyTabsWrap.appendChild(btn);
  });
}

renderChapter(0);

if (storySection) {
  window.addEventListener(
    "scroll",
    () => {
      const rect = storySection.getBoundingClientRect();
      const total = storySection.offsetHeight - window.innerHeight;
      if (total <= 0) return;
      const progress = Math.min(Math.max(-rect.top / total, 0), 1);
      if (storyProgress) {
        storyProgress.style.width = `${Math.max(12, progress * 100)}%`;
      }
      const idx = Math.min(
        storyChapters.length - 1,
        Math.floor(progress * storyChapters.length)
      );
      renderChapter(idx);
    },
    { passive: true }
  );
}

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
    img: "images/realestate.jpg",
    sites: [{ name: "PropTech Real Estate", desc: "Property listings & buyer lead capture.", img: "images/realestate.jpg", url: "https://real-estate-web-demo-nine.vercel.app" }],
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
      if (!reduce) offset += SPEED * u * dt;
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
    reelWrap.setPointerCapture(e.pointerId);
    reelWrap.classList.add("dragging");
  });
  reelWrap.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    const tt = performance.now();
    const dtt = Math.max(1, tt - drag.t);
    offset -= dx;
    vel = (-dx / dtt) * 1000;
    drag.x = e.clientX;
    drag.t = tt;
    drag.moved += Math.abs(dx);
    if (drag.moved > 8) wasDragged = true;
  });
  const endDrag = () => {
    if (!drag) return;
    reelWrap.classList.remove("dragging");
    drag = null;
  };
  reelWrap.addEventListener("pointerup", endDrag);
  reelWrap.addEventListener("pointercancel", endDrag);
}

/* 6. All-Work Category Filter */
const filterBtns = document.querySelectorAll(".filter-btn");
const workCards = document.querySelectorAll(".work-card");

filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    const cat = btn.dataset.filter;
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    workCards.forEach((card) => {
      const match = cat === "all" || card.dataset.category === cat;
      card.style.display = match ? "flex" : "none";
    });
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
      `Business Name: ${name}\nIndustry: ${industry}\nContact (WhatsApp/Email): ${contact}\nAfter-Build Care: ${care}\n\nProject Goal:\n${goal}`
    );
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=danishajmal@gmail.com&su=${subject}&body=${body}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");

    formStatus.textContent = `Gmail compose opened for ${name}. Just press Send and I will reply within 24 hours.`;
    contactForm.reset();
  });
}
