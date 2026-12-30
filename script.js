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

  const keyLight = new THREE.DirectionalLight(0xfff4d6, 3.2);
  keyLight.position.set(4, 6, 5);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xd4af37, 2.4);
  rimLight.position.set(-5, 2, -3);
  scene.add(rimLight);

  const fillLight = new THREE.AmbientLight(0xdbeafe, 0.9);
  scene.add(fillLight);

  const group = new THREE.Group();
  scene.add(group);

  const loader = new GLTFLoader();
  const GLB_URL = "https://cdn.jsdelivr.net/gh/drcmda/the-substance@master/public/diamond.glb";

  loader.load(GLB_URL, (gltf) => {
    const base = gltf.scene;
    const goldMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      metalness: 0.92,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.08,
    });
    const silverMat = new THREE.MeshPhysicalMaterial({
      color: 0xe8ecf0,
      metalness: 0.95,
      roughness: 0.1,
      clearcoat: 1,
    });
    const sapphireMat = new THREE.MeshPhysicalMaterial({
      color: 0x3b82f6,
      metalness: 0.25,
      roughness: 0.08,
      transmission: 0.72,
      ior: 2.4,
      thickness: 1.4,
    });

    const configs = [
      { pos: [0, 0.45, 0], scale: 1.45, mat: goldMat, rot: [0.3, 0.4, 0.1] },
      { pos: [-2.3, 0.9, -1.1], scale: 0.95, mat: silverMat, rot: [-0.2, 0.8, 0.3] },
      { pos: [2.4, 0.65, -0.9], scale: 1.05, mat: sapphireMat, rot: [0.4, -0.5, -0.2] },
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

/* 5. All-Work Category Filter */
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

/* 7. Non-Technical Project Inquiry Form */
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
if (contactForm && formStatus) {
  contactForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("biz-name")?.value || "your business";
    formStatus.textContent = `Thank you! Your inquiry for ${name} is ready. I will reply within 24 hours with a clear plan and timeline.`;
    contactForm.reset();
  });
}
