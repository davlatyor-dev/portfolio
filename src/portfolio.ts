import { initSharedChrome, isValidEmail, showToast } from "./shared";

interface ProjectItem {
  id: string;
  title: string;
  category: "shop" | "business" | "ui";
  categoryLabel: string;
  year: string;
  role: string;
  stack: string;
  outcome: string;
  description: string;
  image?: string;
  liveUrl?: string;
  liveLabel?: string;
  svgKey?: "finance" | "travel";
}

const PROJECTS: ProjectItem[] = [
  {
    id: "nora-shop",
    title: "NORA — Minimalist uy jihozlari do‘koni",
    category: "shop",
    categoryLabel: "Onlayn do‘kon",
    year: "2026",
    role: "Dizayn va Frontend dasturlash",
    stack: "TypeScript, CSS Grid, LocalStorage, Motion",
    outcome: "To‘liq ishlaydigan savat va buyurtma oqimi",
    description:
      "Keramika, yoritish va mebel mahsulotlari uchun yaratilgan zamonaviy onlayn do‘kon. Foydalanuvchilar toifalar bo‘yicha filtrlashi, qidirishi, rang va o‘lcham tanlashi, savatni boshqarishi hamda yetkazib berish orqali buyurtma rasmiylashtirishi mumkin.",
    image: "./src/assets/images/hero_nora_store_1798303190444.jpg",
    liveUrl: "./shop.html",
    liveLabel: "Do‘konni ochish",
  },
  {
    id: "kvant-business",
    title: "KVANT — Raqamli agentlik va biznes sahifa",
    category: "business",
    categoryLabel: "Biznes sahifa",
    year: "2026",
    role: "UI tizim va konversiya tuzilmasi",
    stack: "Semantic HTML, TypeScript, Responsive Layout",
    outcome: "Audit arizalarini yig‘uvchi tayyor funnel",
    description:
      "B2B kompaniya va xizmat ko‘rsatish bizneslari uchun ishlab chiqilgan korporativ veb-sahifa. Unda assimetrik xizmatlar bo‘limi, aniq raqamlar bilan isbotlangan natijalar (case study), mijozlar fikrlari va tekshiriladigan ariza shakli mavjud.",
    image: "./src/assets/images/hero_kvant_agency_1798303189691.jpg",
    liveUrl: "./business.html",
    liveLabel: "Biznes sahifani ochish",
  },
  {
    id: "moliya-ui",
    title: "Moliya — Shaxsiy budjet interfeysi",
    category: "ui",
    categoryLabel: "Interfeys tizimi",
    year: "2025",
    role: "UI/UX va komponentlar arxitekturasi",
    stack: "Figma, TypeScript, CSS Variables",
    outcome: "14 ta qayta ishlatiluvchi UI komponent",
    description:
      "Kichik tadbirkorlar va frilanserlar uchun daromad-xarajatlarni kuzatish tizimi dizayni. Asosiy e’tibor jadvallardagi raqamlarning aniq tekislanishi, tezkor filtrlar va mobil ekranlarda qulay boshqaruvga qaratilgan.",
    svgKey: "finance",
  },
  {
    id: "safar-ui",
    title: "Safar — Mehmonxona bron qilish oqimi",
    category: "ui",
    categoryLabel: "Interfeys tizimi",
    year: "2025",
    role: "Prototip va adaptiv sahifalash",
    stack: "HTML5, CSS Grid, Accessibility",
    outcome: "Bron bosqichlari 5 tadan 3 taga qisqardi",
    description:
      "O‘zbekiston bo‘ylab sayyohlar uchun mehmonxona va turlarni bron qilish sahifasi konsepsiyasi. Foydalanuvchi yo‘li soddalashtirilgan, narxlar shaffof ko‘rsatilgan va klaviatura orqali to‘liq boshqarish ta’minlangan.",
    svgKey: "travel",
  },
];

function getSvgArt(key?: "finance" | "travel"): string {
  if (key === "finance") {
    return `
      <div class="visual-cover visual-cover-cobalt">
        <svg viewBox="0 0 360 210" width="100%" height="100%" aria-hidden="true">
          <rect x="20" y="18" width="320" height="174" rx="12" fill="#ffffff" stroke="#c7d2fe"/>
          <rect x="42" y="42" width="90" height="10" rx="5" fill="#1e3a8a"/>
          <rect x="42" y="60" width="140" height="7" rx="3.5" fill="#cbd5e1"/>
          <rect x="248" y="42" width="70" height="24" rx="6" fill="#eff6ff" stroke="#bfdbfe"/>
          <line x1="42" y1="90" x2="318" y2="90" stroke="#e2e8f0"/>
          <rect x="42" y="144" width="28" height="28" rx="4" fill="#dbeafe"/>
          <rect x="82" y="128" width="28" height="44" rx="4" fill="#93c5fd"/>
          <rect x="122" y="114" width="28" height="58" rx="4" fill="#3b82f6"/>
          <rect x="162" y="132" width="28" height="40" rx="4" fill="#bfdbfe"/>
          <rect x="202" y="104" width="28" height="68" rx="4" fill="#1d4ed8"/>
          <rect x="242" y="120" width="28" height="52" rx="4" fill="#60a5fa"/>
          <rect x="282" y="96" width="28" height="76" rx="4" fill="#1e3a8a"/>
        </svg>
      </div>`;
  }
  return `
    <div class="visual-cover visual-cover-sand">
      <svg viewBox="0 0 360 210" width="100%" height="100%" aria-hidden="true">
        <rect x="24" y="20" width="312" height="170" rx="12" fill="#faf9f6" stroke="#d6d3cb"/>
        <rect x="42" y="38" width="128" height="134" rx="8" fill="#e7e3d8"/>
        <path d="M58 148 L96 98 L126 130 L144 112 L156 148 Z" fill="#5e5b54" opacity="0.4"/>
        <circle cx="76" cy="70" r="12" fill="#d4cfc3"/>
        <rect x="190" y="42" width="110" height="11" rx="5" fill="#1c1917"/>
        <rect x="190" y="62" width="128" height="7" rx="3.5" fill="#a8a29e"/>
        <rect x="190" y="76" width="96" height="7" rx="3.5" fill="#d6d3d1"/>
        <line x1="190" y1="100" x2="318" y2="100" stroke="#e7e5e4"/>
        <rect x="190" y="114" width="58" height="14" rx="4" fill="#d6d3cb"/>
        <rect x="190" y="140" width="128" height="30" rx="6" fill="#262b23"/>
      </svg>
    </div>`;
}

function initProjectFilters(): void {
  const tabs = Array.from(
    document.querySelectorAll<HTMLButtonElement>("[data-filter-btn]")
  );
  const cards = Array.from(
    document.querySelectorAll<HTMLElement>("[data-project-card]")
  );
  if (!tabs.length || !cards.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const value = tab.dataset.filterBtn ?? "all";
      tabs.forEach((btn) =>
        btn.setAttribute("aria-pressed", String(btn === tab))
      );
      cards.forEach((card) => {
        const cat = card.dataset.category;
        const show = value === "all" || cat === value;
        card.classList.toggle("is-hidden", !show);
      });
    });
  });
}

function initProjectLightbox(): void {
  const backdrop = document.getElementById("lightbox-backdrop");
  const content = document.getElementById("lightbox-content");
  const closeBtn = document.getElementById("lightbox-close");
  if (!backdrop || !content || !closeBtn) return;

  let lastTrigger: HTMLElement | null = null;

  const close = () => {
    backdrop.classList.remove("is-open");
    backdrop.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    lastTrigger?.focus();
  };

  const open = (projectId: string, trigger: HTMLElement) => {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;
    lastTrigger = trigger;

    const mediaHtml = project.image
      ? `<img src="${project.image}" alt="${project.title}" referrerPolicy="no-referrer">`
      : getSvgArt(project.svgKey);

    const liveBtnHtml = project.liveUrl
      ? `<a href="${project.liveUrl}" class="btn btn-primary">${project.liveLabel ?? "Saytni ko‘rish"}</a>`
      : "";

    content.innerHTML = `
      <div class="lightbox-media media-frame" data-fallback-label="${project.title}">
        ${mediaHtml}
      </div>
      <div class="meta-line">
        <span>${project.categoryLabel}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span class="tnum">${project.year}</span>
      </div>
      <h2 id="lightbox-title" class="lightbox-title">${project.title}</h2>
      <div class="lightbox-grid">
        <div>
          <p class="lightbox-desc">${project.description}</p>
          <div class="lightbox-actions">
            ${liveBtnHtml}
            <button type="button" class="btn btn-secondary" id="lightbox-dismiss-btn">Yopish</button>
          </div>
        </div>
        <div class="lightbox-specs">
          <div class="lightbox-spec-row">
            <span>Vazifa</span>
            <strong>${project.role}</strong>
          </div>
          <div class="lightbox-spec-row">
            <span>Texnologiyalar</span>
            <strong>${project.stack}</strong>
          </div>
          <div class="lightbox-spec-row">
            <span>Natija</span>
            <strong>${project.outcome}</strong>
          </div>
        </div>
      </div>
    `;

    backdrop.classList.add("is-open");
    backdrop.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    closeBtn.focus();

    content
      .querySelector("#lightbox-dismiss-btn")
      ?.addEventListener("click", close);
  };

  document
    .querySelectorAll<HTMLElement>("[data-open-project]")
    .forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.dataset.openProject;
        if (id) open(id, el);
      });
    });

  closeBtn.addEventListener("click", close);
  backdrop.addEventListener("click", (event) => {
    if (event.target === backdrop) close();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && backdrop.classList.contains("is-open")) {
      close();
    }
  });
}

function initContactForm(): void {
  const form = document.getElementById("pf-contact-form") as HTMLFormElement | null;
  const wrap = document.getElementById("pf-form-wrap");
  if (!form || !wrap) return;

  const setErr = (id: string, msg: string) => {
    const err = document.getElementById(`${id}-error`);
    const input = document.getElementById(id);
    if (err) err.textContent = msg;
    if (input) input.setAttribute("aria-invalid", String(Boolean(msg)));
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameInput = document.getElementById("pf-name") as HTMLInputElement;
    const emailInput = document.getElementById("pf-email") as HTMLInputElement;
    const msgInput = document.getElementById("pf-message") as HTMLTextAreaElement;

    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const msg = msgInput.value.trim();

    let valid = true;
    if (name.length < 2) {
      setErr("pf-name", "Ismingizni kiriting.");
      valid = false;
    } else {
      setErr("pf-name", "");
    }

    if (!isValidEmail(email)) {
      setErr("pf-email", "To‘g‘ri elektron pochta manzilini kiriting.");
      valid = false;
    } else {
      setErr("pf-email", "");
    }

    if (msg.length < 10) {
      setErr("pf-message", "Xabar kamida 10 ta belgidan iborat bo‘lsin.");
      valid = false;
    } else {
      setErr("pf-message", "");
    }

    if (!valid) return;

    wrap.innerHTML = `
      <div class="form-confirmation" role="status">
        <h3>Xabaringiz yuborildi</h3>
        <p>Rahmat, <strong>${escapeHtml(name)}</strong>. Xabaringiz muvaffaqiyatli qabul qilindi. <strong>${escapeHtml(email)}</strong> manziliga 1 ish kuni ichida javob yozaman.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="pf-reset-form" style="margin-top: 20px;">Yana xabar yuborish</button>
      </div>
    `;
    showToast("Xabar yuborildi");

    document.getElementById("pf-reset-form")?.addEventListener("click", () => {
      window.location.hash = "aloqa";
      window.location.reload();
    });
  });
}

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener("DOMContentLoaded", () => {
  initSharedChrome();
  initProjectFilters();
  initProjectLightbox();
  initContactForm();
});
