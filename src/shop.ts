import {
  formatUzs,
  initImageFallbacks,
  initSharedChrome,
  isValidPhone,
  showToast,
} from "./shared";
import { exportStandaloneShopHtml, type ExportableProduct } from "./shop-export";

type ProductCategory = "ceramics" | "lighting" | "furniture" | "other";

interface Product extends ExportableProduct {
  category: ProductCategory;
}

interface CartItem {
  productId: string;
  variant: string;
  qty: number;
}

const PRODUCTS_STORAGE_KEY = "nora_shop_products_v1";
const CART_STORAGE_KEY = "nora_shop_cart_v1";
const FREE_SHIPPING_THRESHOLD = 800000;
const SHIPPING_FEE = 35000;
const HERO_IMAGE_SRC = "./src/assets/images/hero_nora_store_1798303190444.jpg";

const CATEGORY_LABELS: Record<ProductCategory, string> = {
  ceramics: "Keramika",
  lighting: "Yoritish",
  furniture: "Mebel",
  other: "Boshqa",
};

const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "tosh-vaza",
    name: "Tosh vaza — Alabaster",
    category: "ceramics",
    categoryLabel: "Keramika",
    price: 290000,
    material: "Qo‘lda ishlangan mat sopol",
    dimensions: "Balandligi 26 sm · Diametri 16 sm",
    stockNote: "Omborda mavjud",
    description:
      "Tabiiy qum va oq loydan qo‘lda shakllantirilgan mat vaza. Quruq shoxlar, yangi gullar yoki alohida interyer buyumi sifatida stol ustiga mos keladi.",
    variants: ["Tabiiy oq", "Issiq qum", "Kulrang tosh"],
    image: "./src/assets/images/product_ceramic_vase_1798303190075.jpg",
  },
  {
    id: "bronza-lampa",
    name: "Bronza stol lampasi",
    category: "lighting",
    categoryLabel: "Yoritish",
    price: 680000,
    material: "Jilolangan bronza va zig‘ir mato",
    dimensions: "Balandligi 44 sm · Abajur 28 sm",
    stockNote: "Omborda mavjud",
    description:
      "Silindrsimon bronza asos va iliq yorug‘lik tarqatuvchi buklama zig‘ir abajur. Yotoqxona va ish stoli uchun yumshoq kechki muhit yaratadi.",
    variants: ["Iliq bronza", "Qora metall"],
    image: "./src/assets/images/product_table_lamp_1798303190155.jpg",
  },
  {
    id: "eman-stul",
    name: "Eman yog‘och stul",
    category: "furniture",
    categoryLabel: "Mebel",
    price: 1250000,
    material: "Tabiiy eman va to‘qilgan o‘rindiq",
    dimensions: "78 × 52 × 54 sm · O‘rindiq 45 sm",
    stockNote: "Cheklangan partiya",
    description:
      "Mustahkam eman yog‘ochidan yasalgan egri suyanchiqli zamonaviy stul. Nafas oluvchi tabiiy o‘rindiq uzoq o‘tirishda ham qulaylik beradi.",
    variants: ["Ochiq eman", "Tutunli yong‘oq"],
    image: "./src/assets/images/product_oak_chair_1798303189628.jpg",
  },
  {
    id: "choynak-toplam",
    name: "Mat choynak to‘plami",
    category: "ceramics",
    categoryLabel: "Keramika",
    price: 340000,
    material: "Yuqori haroratli chinni-sopol",
    dimensions: "Choynak 650 ml · 2 ta piyola",
    stockNote: "Omborda mavjud",
    description:
      "Kundalik choy marosimlari uchun ixcham choynak va ikkita piyola to‘plami. Ichki yuzasi silliq sirlangan, tashqi qismi esa tabiiy mat fakturaga ega.",
    variants: ["Sutli oq", "Zaytun yashil"],
    svgArt: "teapot",
  },
  {
    id: "devor-chiroq",
    name: "Qatlamli devor chirog‘i",
    category: "lighting",
    categoryLabel: "Yoritish",
    price: 490000,
    material: "Alyuminiy va xira shisha",
    dimensions: "Diametri 24 sm · Chuqurligi 11 sm",
    stockNote: "Omborda mavjud",
    description:
      "Devor bo‘ylab yumshoq nur tarqatuvchi ixcham brashka chiroq. Koridor, mehmonxona yoki o‘qish burchagi uchun minimalistik yechim.",
    variants: ["Issiq oq", "Mat grafit"],
    svgArt: "sconce",
  },
  {
    id: "travertin-stol",
    name: "Travertin yon stoli",
    category: "furniture",
    categoryLabel: "Mebel",
    price: 960000,
    material: "Tabiiy travertin toshi",
    dimensions: "Balandligi 48 sm · Ustki qismi 40 sm",
    stockNote: "Buyurtma asosida",
    description:
      "Divan yoki kreslo yonida chashka, kitob va chiroq qo‘yish uchun mustahkam travertin stol. Har bir toshning tabiiy naqshi takrorlanmasdir.",
    variants: ["Och travertin", "Qumrang tosh"],
    svgArt: "table",
  },
];

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function sanitizeImageUrl(url?: string): string {
  if (!url) return "";
  const trimmed = url.trim();
  if (
    trimmed.startsWith("data:image/") ||
    trimmed.startsWith("./") ||
    trimmed.startsWith("/") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("http://")
  ) {
    return trimmed;
  }
  return "";
}

function isValidCategory(value: unknown): value is ProductCategory {
  return (
    value === "ceramics" ||
    value === "lighting" ||
    value === "furniture" ||
    value === "other"
  );
}

function loadProducts(): Product[] {
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) return DEFAULT_PRODUCTS.map((p) => ({ ...p, variants: [...p.variants] }));
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || !parsed.length) {
      return DEFAULT_PRODUCTS.map((p) => ({ ...p, variants: [...p.variants] }));
    }
    const valid = parsed
      .filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          typeof item.price === "number" &&
          item.price > 0
      )
      .map((item): Product => {
        const category: ProductCategory = isValidCategory(item.category)
          ? item.category
          : "other";
        const variants =
          Array.isArray(item.variants) && item.variants.length
            ? item.variants.map((v: unknown) => String(v))
            : ["Standart"];
        const safeImage = sanitizeImageUrl(
          typeof item.image === "string" ? item.image : undefined
        );
        return {
          id: item.id,
          name: item.name,
          category,
          categoryLabel:
            typeof item.categoryLabel === "string" && item.categoryLabel
              ? item.categoryLabel
              : CATEGORY_LABELS[category],
          price: Math.round(item.price),
          material:
            typeof item.material === "string" && item.material
              ? item.material
              : "Sifatli mahsulot",
          dimensions:
            typeof item.dimensions === "string" && item.dimensions
              ? item.dimensions
              : "Standart o‘lcham",
          stockNote:
            typeof item.stockNote === "string" && item.stockNote
              ? item.stockNote
              : "Omborda mavjud",
          description:
            typeof item.description === "string" ? item.description : item.name,
          variants,
          image: safeImage || undefined,
          svgArt:
            item.svgArt === "teapot" ||
            item.svgArt === "sconce" ||
            item.svgArt === "table"
              ? item.svgArt
              : undefined,
        };
      });
    return valid.length
      ? valid
      : DEFAULT_PRODUCTS.map((p) => ({ ...p, variants: [...p.variants] }));
  } catch {
    return DEFAULT_PRODUCTS.map((p) => ({ ...p, variants: [...p.variants] }));
  }
}

function saveProducts(): boolean {
  try {
    localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(state.products));
    return true;
  } catch {
    showToast("Xotira to‘ldi. Kichikroq rasm yuklang yoki eski mahsulotlarni o‘chiring.");
    return false;
  }
}

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item) =>
        item &&
        typeof item.productId === "string" &&
        typeof item.variant === "string" &&
        typeof item.qty === "number" &&
        item.qty > 0
    );
  } catch {
    return [];
  }
}

function saveCart(): void {
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(state.cart));
  } catch {
    // Ignore storage quota issues
  }
}

function renderProductVisual(product: Product): string {
  const safeImg = sanitizeImageUrl(product.image);
  if (safeImg) {
    return `<img src="${escapeHtml(safeImg)}" alt="${escapeHtml(product.name)}" referrerPolicy="no-referrer">`;
  }
  const label = escapeHtml(product.name);
  if (product.svgArt === "teapot") {
    return `
      <svg class="product-art-svg" viewBox="0 0 400 300" aria-label="${label}" role="img">
        <rect width="400" height="300" fill="#eeeae1"/>
        <ellipse cx="200" cy="236" rx="135" ry="18" fill="#dfd9cc"/>
        <rect x="78" y="218" width="244" height="18" rx="4" fill="#d5cebf"/>
        <ellipse cx="176" cy="176" rx="52" ry="42" fill="#f7f5f0" stroke="#c8c2b6" stroke-width="2"/>
        <path d="M124 166 C98 158, 92 186, 118 190" fill="none" stroke="#c8c2b6" stroke-width="10" stroke-linecap="round"/>
        <path d="M224 162 L248 144" fill="none" stroke="#f7f5f0" stroke-width="11" stroke-linecap="round"/>
        <path d="M224 162 L248 144" fill="none" stroke="#c8c2b6" stroke-width="2" stroke-linecap="round"/>
        <rect x="148" y="128" width="56" height="12" rx="6" fill="#ebe7de" stroke="#c8c2b6" stroke-width="1.5"/>
        <circle cx="176" cy="122" r="7" fill="#5b6154"/>
        <rect x="256" y="182" width="44" height="36" rx="10" fill="#f7f5f0" stroke="#c8c2b6" stroke-width="2"/>
        <ellipse cx="278" cy="182" rx="22" ry="5" fill="#e5e0d4"/>
      </svg>`;
  }
  if (product.svgArt === "sconce") {
    return `
      <svg class="product-art-svg" viewBox="0 0 400 300" aria-label="${label}" role="img">
        <rect width="400" height="300" fill="#ece8df"/>
        <circle cx="200" cy="146" r="102" fill="#f6efe0" opacity="0.72"/>
        <circle cx="200" cy="146" r="72" fill="#e7e1d4" stroke="#cbc4b5" stroke-width="2"/>
        <circle cx="200" cy="146" r="46" fill="#fbf9f3" stroke="#d5cfc2" stroke-width="2"/>
        <circle cx="200" cy="146" r="18" fill="#8b7a5e" opacity="0.88"/>
        <rect x="197" y="218" width="6" height="40" fill="#b7b0a2"/>
      </svg>`;
  }
  if (product.svgArt === "table") {
    return `
      <svg class="product-art-svg" viewBox="0 0 400 300" aria-label="${label}" role="img">
        <rect width="400" height="300" fill="#ebe7de"/>
        <ellipse cx="200" cy="242" rx="112" ry="16" fill="#d9d2c4"/>
        <rect x="164" y="120" width="72" height="122" rx="3" fill="#cfc7b7" stroke="#bab19f" stroke-width="1.5"/>
        <line x1="178" y1="120" x2="178" y2="242" stroke="#dcd5c7" stroke-width="1.5"/>
        <line x1="214" y1="120" x2="214" y2="242" stroke="#c0b7a5" stroke-width="1.5"/>
        <ellipse cx="200" cy="116" rx="96" ry="20" fill="#dfd8ca" stroke="#bab19f" stroke-width="1.5"/>
        <ellipse cx="200" cy="112" rx="96" ry="18" fill="#e8e2d6"/>
      </svg>`;
  }
  return `
    <svg class="product-art-svg" viewBox="0 0 400 300" aria-label="${label}" role="img">
      <rect width="400" height="300" fill="#efece5"/>
      <rect x="90" y="64" width="220" height="172" rx="12" fill="#e5e0d5" stroke="#cfc8b9" stroke-width="2"/>
      <circle cx="200" cy="136" r="28" fill="#d4cdbe"/>
      <rect x="136" y="182" width="128" height="12" rx="6" fill="#cbc3b3"/>
    </svg>`;
}

const state = {
  category: "all",
  search: "",
  sort: "featured",
  products: [] as Product[],
  cart: [] as CartItem[],
  checkoutStep: "cart" as "cart" | "form" | "done",
  lastOrderNumber: "",
  lastOrderItems: [] as Array<{ name: string; variant: string; qty: number; lineTotal: number }>,
  lastOrderCustomer: "",
  lastOrderPhone: "",
  lastOrderTotal: 0,
  managerTab: "form" as "form" | "list" | "export",
  editingId: null as string | null,
  pendingDeleteId: null as string | null,
  confirmReset: false,
  draftImageData: "",
  keepExistingSvgArt: undefined as Product["svgArt"],
};

function getCartCount(): number {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

function getCartSubtotal(): number {
  return state.cart.reduce((sum, item) => {
    const product = state.products.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

function addToCart(productId: string, variant: string): void {
  const existing = state.cart.find(
    (item) => item.productId === productId && item.variant === variant
  );
  if (existing) {
    existing.qty += 1;
  } else {
    state.cart.push({ productId, variant, qty: 1 });
  }
  state.checkoutStep = "cart";
  saveCart();
  updateCartBadge();
  renderCartDrawer();
  const product = state.products.find((p) => p.id === productId);
  showToast(product ? `Savatga qo‘shildi: ${product.name}` : "Savatga qo‘shildi");
}

function updateCartQty(index: number, delta: number): void {
  const item = state.cart[index];
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    state.cart.splice(index, 1);
  }
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function removeCartItem(index: number): void {
  state.cart.splice(index, 1);
  saveCart();
  updateCartBadge();
  renderCartDrawer();
}

function updateCartBadge(): void {
  const count = getCartCount();
  const label = count > 0 ? `Savat (${count})` : "Savat (0)";
  document.querySelectorAll<HTMLElement>("[data-cart-count]").forEach((el) => {
    el.textContent = label;
  });
}

function renderCatalog(): void {
  const grid = document.getElementById("product-grid");
  const summary = document.getElementById("shop-manage-summary");
  if (summary) {
    summary.textContent = `Katalogda ${state.products.length} ta mahsulot`;
  }
  if (!grid) return;

  const query = state.search.trim().toLowerCase();
  let items = state.products.filter((p) => {
    const catMatch = state.category === "all" || p.category === state.category;
    const textMatch =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.material.toLowerCase().includes(query) ||
      p.categoryLabel.toLowerCase().includes(query);
    return catMatch && textMatch;
  });

  if (state.sort === "price-asc") {
    items = [...items].sort((a, b) => a.price - b.price);
  } else if (state.sort === "price-desc") {
    items = [...items].sort((a, b) => b.price - a.price);
  }

  if (!items.length) {
    grid.innerHTML = `
      <div class="product-empty">
        <h3>Hech qanday mahsulot topilmadi</h3>
        <p>Qidiruv so‘zini o‘zgartirib ko‘ring yoki filtrlarni tozalang.</p>
        <button type="button" class="btn btn-secondary btn-sm" id="reset-catalog-filters">Filtrlarni tozalash</button>
      </div>
    `;
    document
      .getElementById("reset-catalog-filters")
      ?.addEventListener("click", () => {
        state.category = "all";
        state.search = "";
        const searchEl = document.getElementById("shop-search-input") as HTMLInputElement | null;
        if (searchEl) searchEl.value = "";
        document.querySelectorAll<HTMLButtonElement>("[data-shop-cat]").forEach((b) => {
          b.setAttribute("aria-pressed", String(b.dataset.shopCat === "all"));
        });
        renderCatalog();
      });
    return;
  }

  grid.innerHTML = items
    .map(
      (product) => `
      <article class="product-card">
        <button
          type="button"
          class="product-media-btn media-frame"
          data-open-pdp="${escapeHtml(product.id)}"
          data-fallback-label="${escapeHtml(product.name)}"
          aria-label="${escapeHtml(product.name)} tafsilotlarini ochish"
        >
          ${renderProductVisual(product)}
        </button>
        <div class="product-info">
          <div class="product-cat">${escapeHtml(product.categoryLabel)}</div>
          <div class="product-row">
            <h3 class="product-name">
              <button type="button" class="product-name-btn" data-open-pdp="${escapeHtml(product.id)}">${escapeHtml(product.name)}</button>
            </h3>
            <span class="product-price tnum">${formatUzs(product.price)}</span>
          </div>
          <div class="product-meta">${escapeHtml(product.material)} · ${escapeHtml(product.stockNote)}</div>
          <div class="product-actions">
            <button
              type="button"
              class="btn btn-primary btn-sm"
              data-quick-add="${escapeHtml(product.id)}"
            >Savatga qo‘shish</button>
            <button
              type="button"
              class="text-link"
              data-open-pdp="${escapeHtml(product.id)}"
            >Tafsilotlar</button>
          </div>
        </div>
      </article>`
    )
    .join("");

  initImageFallbacks();

  grid.querySelectorAll<HTMLButtonElement>("[data-quick-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.quickAdd;
      const product = state.products.find((p) => p.id === id);
      if (product) addToCart(product.id, product.variants[0] ?? "Standart");
    });
  });

  grid.querySelectorAll<HTMLElement>("[data-open-pdp]").forEach((el) => {
    el.addEventListener("click", () => {
      const id = el.dataset.openPdp;
      if (id) openPdpModal(id, el);
    });
  });
}

let pdpLastTrigger: HTMLElement | null = null;
function openPdpModal(productId: string, trigger: HTMLElement): void {
  const product = state.products.find((p) => p.id === productId);
  const backdrop = document.getElementById("pdp-backdrop");
  const body = document.getElementById("pdp-content");
  const closeBtn = document.getElementById("pdp-close");
  if (!product || !backdrop || !body || !closeBtn) return;

  pdpLastTrigger = trigger;
  const variants = product.variants.length ? product.variants : ["Standart"];
  let selectedVariant = variants[0];

  body.innerHTML = `
    <div class="pdp-image media-frame" data-fallback-label="${escapeHtml(product.name)}">
      ${renderProductVisual(product)}
    </div>
    <div>
      <div class="meta-line">
        <span>${escapeHtml(product.categoryLabel)}</span>
        <span class="meta-sep" aria-hidden="true">·</span>
        <span>${escapeHtml(product.stockNote)}</span>
      </div>
      <h2 id="pdp-title" class="pdp-title">${escapeHtml(product.name)}</h2>
      <div class="pdp-price tnum">${formatUzs(product.price)}</div>
      <p class="pdp-desc">${escapeHtml(product.description)}</p>

      <div class="pdp-variants">
        <div class="pdp-variants-label">Rang / ko‘rinish</div>
        <div class="pdp-variant-row" role="group" aria-label="Rang tanlash">
          ${variants
            .map(
              (variant, idx) =>
                `<button type="button" class="variant-btn" data-variant="${escapeHtml(variant)}" aria-pressed="${idx === 0}">${escapeHtml(variant)}</button>`
            )
            .join("")}
        </div>
      </div>

      <div class="pdp-specs">
        <div><strong>Material:</strong> ${escapeHtml(product.material)}</div>
        <div><strong>O‘lchamlar:</strong> ${escapeHtml(product.dimensions)}</div>
        <div><strong>Yetkazib berish:</strong> O‘zbekiston bo‘ylab kelishilgan holda</div>
      </div>

      <div class="pdp-buy-row">
        <button type="button" class="btn btn-primary" id="pdp-add-btn">Savatga qo‘shish</button>
        <button type="button" class="btn btn-secondary" id="pdp-edit-btn">Tahrirlash</button>
      </div>
    </div>
  `;

  body.querySelectorAll<HTMLButtonElement>("[data-variant]").forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedVariant = btn.dataset.variant ?? variants[0];
      body.querySelectorAll<HTMLButtonElement>("[data-variant]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
    });
  });

  body.querySelector("#pdp-add-btn")?.addEventListener("click", () => {
    addToCart(product.id, selectedVariant);
    closePdpModal();
    openCartDrawer();
  });

  body.querySelector("#pdp-edit-btn")?.addEventListener("click", () => {
    closePdpModal();
    openManagerModal("form", product.id);
  });

  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeBtn.focus();
}

function closePdpModal(): void {
  const backdrop = document.getElementById("pdp-backdrop");
  if (!backdrop) return;
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
  pdpLastTrigger?.focus();
}

function openCartDrawer(): void {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  const closeBtn = document.getElementById("cart-close");
  if (!drawer || !backdrop) return;
  renderCartDrawer();
  drawer.classList.add("is-open");
  backdrop.classList.add("is-open");
  drawer.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function closeCartDrawer(): void {
  const drawer = document.getElementById("cart-drawer");
  const backdrop = document.getElementById("cart-backdrop");
  if (!drawer || !backdrop) return;
  drawer.classList.remove("is-open");
  backdrop.classList.remove("is-open");
  drawer.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function renderCartDrawer(): void {
  const deliveryNote = document.getElementById("cart-delivery-note");
  const scrollArea = document.getElementById("cart-scroll");
  const footerArea = document.getElementById("cart-footer");
  if (!deliveryNote || !scrollArea || !footerArea) return;

  const subtotal = getCartSubtotal();
  const shipping = subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : SHIPPING_FEE;
  const total = subtotal + shipping;
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal);
  const progressPct = Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100));

  if (state.checkoutStep === "done") {
    deliveryNote.innerHTML = `<span>Buyurtmangiz muvaffaqiyatli tasdiqlandi</span>`;
    scrollArea.innerHTML = `
      <div class="order-receipt" role="status">
        <h3>Buyurtma #${escapeHtml(state.lastOrderNumber)} qabul qilindi</h3>
        <p>Rahmat, <strong>${escapeHtml(state.lastOrderCustomer)}</strong>. Operatorimiz <strong>${escapeHtml(state.lastOrderPhone)}</strong> raqamiga yetkazib berish vaqtini tasdiqlash uchun bog‘lanadi.</p>
        <div class="order-receipt-list">
          ${state.lastOrderItems
            .map(
              (item) => `
              <div style="display:flex;justify-content:space-between;gap:12px;">
                <span>${escapeHtml(item.name)} (${escapeHtml(item.variant)}) × ${item.qty}</span>
                <strong class="tnum">${formatUzs(item.lineTotal)}</strong>
              </div>`
            )
            .join("")}
          <div style="display:flex;justify-content:space-between;gap:12px;padding-top:8px;margin-top:4px;border-top:1px solid var(--border);font-weight:700;">
            <span>Jami (yetkazilganda to‘lash)</span>
            <span class="tnum">${formatUzs(state.lastOrderTotal)}</span>
          </div>
        </div>
      </div>
    `;
    footerArea.innerHTML = `
      <button type="button" class="btn btn-primary" id="cart-done-continue" style="width:100%;">Xaridni davom ettirish</button>
    `;
    footerArea
      .querySelector("#cart-done-continue")
      ?.addEventListener("click", () => {
        state.checkoutStep = "cart";
        closeCartDrawer();
      });
    return;
  }

  deliveryNote.innerHTML =
    subtotal === 0
      ? `<span>${formatUzs(FREE_SHIPPING_THRESHOLD)} dan yuqori buyurtmalarga yetkazib berish bepul.</span><div class="delivery-bar-track"><div class="delivery-bar-fill" style="width:0%"></div></div>`
      : remaining === 0
      ? `<span>Tabriklaymiz — buyurtmangizga <strong>bepul yetkazib berish</strong> qo‘llanildi.</span><div class="delivery-bar-track"><div class="delivery-bar-fill" style="width:100%"></div></div>`
      : `<span>Bepul yetkazib berish uchun yana <strong class="tnum">${formatUzs(remaining)}</strong> qoldi.</span><div class="delivery-bar-track"><div class="delivery-bar-fill" style="width:${progressPct}%"></div></div>`;

  if (!state.cart.length) {
    scrollArea.innerHTML = `
      <div class="cart-empty">
        <strong style="color:var(--ink);font-size:16px;">Savatingiz hozircha bo‘sh</strong>
        <p>Katalogdan kerakli mahsulotlarni tanlab, savatga qo‘shing.</p>
      </div>
    `;
    footerArea.innerHTML = `
      <button type="button" class="btn btn-secondary" id="cart-browse-btn" style="width:100%;">Katalogni ko‘rish</button>
    `;
    footerArea
      .querySelector("#cart-browse-btn")
      ?.addEventListener("click", () => closeCartDrawer());
    return;
  }

  if (state.checkoutStep === "form") {
    scrollArea.innerHTML = `
      <p style="font-size:14px;color:var(--ink-muted);margin-bottom:16px;">
        To‘lov usuli: <strong style="color:var(--ink);">yetkazib berilganda naqd yoki karta orqali</strong>.
      </p>
      <form id="nora-checkout-form" class="checkout-form" novalidate>
        <div class="field">
          <label for="chk-name">Ism va familiya</label>
          <input id="chk-name" type="text" placeholder="Masalan: Dilnoza Rahimova" required>
          <span id="chk-name-error" class="field-error" aria-live="polite"></span>
        </div>
        <div class="field">
          <label for="chk-phone">Telefon raqam</label>
          <input id="chk-phone" type="tel" placeholder="+998 90 123 45 67" required>
          <span id="chk-phone-error" class="field-error" aria-live="polite"></span>
        </div>
        <div class="field">
          <label for="chk-address">Yetkazib berish manzili</label>
          <textarea id="chk-address" placeholder="Shahar, tuman, ko‘cha va uy raqami" style="min-height:84px;" required></textarea>
          <span id="chk-address-error" class="field-error" aria-live="polite"></span>
        </div>
      </form>
    `;
    footerArea.innerHTML = `
      <div class="cart-sum-total" style="margin-top:0;padding-top:0;border-top:0;">
        <span>To‘lov summasi</span>
        <span class="tnum">${formatUzs(total)}</span>
      </div>
      <div style="display:flex;gap:10px;">
        <button type="button" class="btn btn-secondary" id="chk-back-btn">Ortga</button>
        <button type="submit" form="nora-checkout-form" class="btn btn-primary" style="flex:1;">Buyurtmani tasdiqlash</button>
      </div>
    `;

    footerArea.querySelector("#chk-back-btn")?.addEventListener("click", () => {
      state.checkoutStep = "cart";
      renderCartDrawer();
    });

    const chkForm = scrollArea.querySelector("#nora-checkout-form") as HTMLFormElement | null;
    chkForm?.addEventListener("submit", (event) => {
      event.preventDefault();
      const nameVal = (document.getElementById("chk-name") as HTMLInputElement).value.trim();
      const phoneVal = (document.getElementById("chk-phone") as HTMLInputElement).value.trim();
      const addrVal = (document.getElementById("chk-address") as HTMLTextAreaElement).value.trim();

      const setErr = (id: string, msg: string) => {
        const err = document.getElementById(`${id}-error`);
        const input = document.getElementById(id);
        if (err) err.textContent = msg;
        if (input) input.setAttribute("aria-invalid", String(Boolean(msg)));
      };

      let ok = true;
      if (nameVal.length < 2) {
        setErr("chk-name", "Ismingizni kiriting.");
        ok = false;
      } else setErr("chk-name", "");

      if (!isValidPhone(phoneVal)) {
        setErr("chk-phone", "Kamida 9 raqamdan iborat telefon raqam kiriting.");
        ok = false;
      } else setErr("chk-phone", "");

      if (addrVal.length < 6) {
        setErr("chk-address", "Yetkazib berish manzilini to‘liqroq yozing.");
        ok = false;
      } else setErr("chk-address", "");

      if (!ok) return;

      const receiptItems = state.cart
        .map((item) => {
          const p = state.products.find((prod) => prod.id === item.productId);
          if (!p) return null;
          return {
            name: p.name,
            variant: item.variant,
            qty: item.qty,
            lineTotal: p.price * item.qty,
          };
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x));

      state.lastOrderNumber = `NORA-${Math.floor(1000 + Math.random() * 8999)}`;
      state.lastOrderItems = receiptItems;
      state.lastOrderCustomer = nameVal;
      state.lastOrderPhone = phoneVal;
      state.lastOrderTotal = total;
      state.cart = [];
      state.checkoutStep = "done";
      saveCart();
      updateCartBadge();
      renderCartDrawer();
      showToast(`Buyurtma #${state.lastOrderNumber} qabul qilindi`);
    });
    return;
  }

  scrollArea.innerHTML = state.cart
    .map((item, idx) => {
      const product = state.products.find((p) => p.id === item.productId);
      if (!product) return "";
      return `
        <div class="cart-item">
          <div class="cart-item-thumb media-frame" data-fallback-label="${escapeHtml(product.name)}">
            ${renderProductVisual(product)}
          </div>
          <div>
            <div class="cart-item-title">${escapeHtml(product.name)}</div>
            <div class="cart-item-variant">${escapeHtml(item.variant)} · <span class="tnum">${formatUzs(product.price)}</span></div>
            <div class="cart-item-controls">
              <div class="qty-stepper" aria-label="${escapeHtml(product.name)} soni">
                <button type="button" data-qty-minus="${idx}" aria-label="Kamaytirish">−</button>
                <span class="tnum">${item.qty}</span>
                <button type="button" data-qty-plus="${idx}" aria-label="Oshirish">+</button>
              </div>
              <button type="button" class="cart-remove-btn" data-remove-idx="${idx}">O‘chirish</button>
            </div>
          </div>
        </div>`;
    })
    .join("");

  scrollArea.querySelectorAll<HTMLButtonElement>("[data-qty-minus]").forEach((btn) => {
    btn.addEventListener("click", () => updateCartQty(Number(btn.dataset.qtyMinus), -1));
  });
  scrollArea.querySelectorAll<HTMLButtonElement>("[data-qty-plus]").forEach((btn) => {
    btn.addEventListener("click", () => updateCartQty(Number(btn.dataset.qtyPlus), 1));
  });
  scrollArea.querySelectorAll<HTMLButtonElement>("[data-remove-idx]").forEach((btn) => {
    btn.addEventListener("click", () => removeCartItem(Number(btn.dataset.removeIdx)));
  });

  footerArea.innerHTML = `
    <div class="cart-sum-row">
      <span>Mahsulotlar</span>
      <span class="tnum">${formatUzs(subtotal)}</span>
    </div>
    <div class="cart-sum-row">
      <span>Yetkazib berish</span>
      <span class="tnum">${shipping === 0 ? "Bepul" : formatUzs(shipping)}</span>
    </div>
    <div class="cart-sum-total">
      <span>Jami</span>
      <span class="tnum">${formatUzs(total)}</span>
    </div>
    <button type="button" class="btn btn-primary" id="cart-proceed-btn" style="width:100%;">Buyurtma rasmiylashtirish</button>
  `;

  footerArea.querySelector("#cart-proceed-btn")?.addEventListener("click", () => {
    state.checkoutStep = "form";
    renderCartDrawer();
  });
}

/* =========================================================
   PRODUCT MANAGER (IMAGE UPLOAD, ADD, EDIT, DELETE, EXPORT)
   ========================================================= */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Rasmni o‘qib bo‘lmadi."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Noto‘g‘ri rasm formati."));
      img.onload = () => {
        const maxWidth = 960;
        const scale = img.naturalWidth > maxWidth ? maxWidth / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas ishlamadi."));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function setManagerPreview(src: string): void {
  const preview = document.getElementById("mgr-upload-preview");
  if (!preview) return;
  const safe = sanitizeImageUrl(src);
  if (safe) {
    preview.innerHTML = `<img src="${escapeHtml(safe)}" alt="Tanlangan mahsulot rasmi" referrerPolicy="no-referrer">`;
  } else {
    preview.textContent = "Rasm tanlanmagan";
  }
}

function resetManagerForm(): void {
  state.editingId = null;
  state.draftImageData = "";
  state.keepExistingSvgArt = undefined;
  const form = document.getElementById("mgr-form") as HTMLFormElement | null;
  form?.reset();
  const stockEl = document.getElementById("mgr-stock") as HTMLInputElement | null;
  if (stockEl) stockEl.value = "Omborda mavjud";
  const saveBtn = document.getElementById("mgr-save-btn");
  if (saveBtn) saveBtn.textContent = "Mahsulotni qo‘shish";
  const cancelBtn = document.getElementById("mgr-cancel-edit");
  if (cancelBtn) cancelBtn.style.display = "none";
  const errName = document.getElementById("mgr-name-error");
  const errPrice = document.getElementById("mgr-price-error");
  if (errName) errName.textContent = "";
  if (errPrice) errPrice.textContent = "";
  setManagerPreview("");
}

function populateFormForEdit(product: Product): void {
  state.editingId = product.id;
  state.draftImageData = product.image ?? "";
  state.keepExistingSvgArt = product.svgArt;

  (document.getElementById("mgr-name") as HTMLInputElement).value = product.name;
  (document.getElementById("mgr-category") as HTMLSelectElement).value = product.category;
  (document.getElementById("mgr-price") as HTMLInputElement).value = String(product.price);
  (document.getElementById("mgr-stock") as HTMLInputElement).value = product.stockNote;
  (document.getElementById("mgr-material") as HTMLInputElement).value = product.material;
  (document.getElementById("mgr-dimensions") as HTMLInputElement).value = product.dimensions;
  (document.getElementById("mgr-variants") as HTMLInputElement).value = product.variants.join(", ");
  (document.getElementById("mgr-desc") as HTMLTextAreaElement).value = product.description;
  (document.getElementById("mgr-img-url") as HTMLInputElement).value =
    product.image && !product.image.startsWith("data:") ? product.image : "";

  const saveBtn = document.getElementById("mgr-save-btn");
  if (saveBtn) saveBtn.textContent = "O‘zgarishlarni saqlash";
  const cancelBtn = document.getElementById("mgr-cancel-edit");
  if (cancelBtn) cancelBtn.style.display = "inline-flex";

  setManagerPreview(product.image ?? "");
  switchManagerTab("form");
}

function switchManagerTab(tab: "form" | "list" | "export"): void {
  state.managerTab = tab;
  state.pendingDeleteId = null;
  state.confirmReset = false;

  document.querySelectorAll<HTMLButtonElement>("[data-mgr-tab]").forEach((btn) => {
    btn.setAttribute("aria-pressed", String(btn.dataset.mgrTab === tab));
  });

  const formPane = document.getElementById("mgr-form-pane");
  const listPane = document.getElementById("mgr-list-pane");
  const exportPane = document.getElementById("mgr-export-pane");
  if (formPane) formPane.style.display = tab === "form" ? "block" : "none";
  if (listPane) listPane.style.display = tab === "list" ? "block" : "none";
  if (exportPane) exportPane.style.display = tab === "export" ? "block" : "none";

  if (tab === "list") {
    renderManagerList();
  }
}

function renderManagerList(): void {
  const pane = document.getElementById("mgr-list-pane");
  if (!pane) return;

  pane.innerHTML = `
    <div class="manager-list">
      ${state.products
        .map((product) => {
          const confirming = state.pendingDeleteId === product.id;
          return `
            <div class="manager-row">
              <div class="manager-row-thumb media-frame" data-fallback-label="${escapeHtml(product.name)}">
                ${renderProductVisual(product)}
              </div>
              <div>
                <div class="manager-row-title">${escapeHtml(product.name)}</div>
                <div class="manager-row-meta tnum">${escapeHtml(product.categoryLabel)} · ${formatUzs(product.price)}</div>
              </div>
              <div class="manager-row-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-mgr-edit="${escapeHtml(product.id)}">Tahrirlash</button>
                ${
                  confirming
                    ? `<button type="button" class="btn btn-primary btn-sm" data-mgr-confirm-del="${escapeHtml(product.id)}">Ha, o‘chirish</button>
                       <button type="button" class="btn btn-ghost btn-sm" data-mgr-cancel-del>Yo‘q</button>`
                    : `<button type="button" class="btn-danger-text" data-mgr-ask-del="${escapeHtml(product.id)}">O‘chirish</button>`
                }
              </div>
            </div>`;
        })
        .join("")}
    </div>
    <div class="manager-foot-bar">
      <span class="tnum" style="font-size:13.5px;color:var(--ink-muted);">Jami ${state.products.length} ta mahsulot</span>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        ${
          state.confirmReset
            ? `<span style="font-size:13px;color:var(--ink-muted);">Standart holatga qaytarilsinmi?</span>
               <button type="button" class="btn btn-primary btn-sm" id="mgr-confirm-reset">Tasdiqlash</button>
               <button type="button" class="btn btn-ghost btn-sm" id="mgr-cancel-reset">Bekor</button>`
            : `<button type="button" class="btn btn-secondary btn-sm" id="mgr-ask-reset">Standart mahsulotlarni tiklash</button>`
        }
      </div>
    </div>
  `;

  pane.querySelectorAll<HTMLButtonElement>("[data-mgr-edit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = state.products.find((p) => p.id === btn.dataset.mgrEdit);
      if (target) populateFormForEdit(target);
    });
  });

  pane.querySelectorAll<HTMLButtonElement>("[data-mgr-ask-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pendingDeleteId = btn.dataset.mgrAskDel ?? null;
      renderManagerList();
    });
  });

  pane.querySelectorAll<HTMLButtonElement>("[data-mgr-cancel-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pendingDeleteId = null;
      renderManagerList();
    });
  });

  pane.querySelectorAll<HTMLButtonElement>("[data-mgr-confirm-del]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.mgrConfirmDel;
      if (!id) return;
      state.products = state.products.filter((p) => p.id !== id);
      state.cart = state.cart.filter((c) => c.productId !== id);
      state.pendingDeleteId = null;
      saveProducts();
      saveCart();
      updateCartBadge();
      renderCatalog();
      renderManagerList();
      showToast("Mahsulot o‘chirildi");
    });
  });

  pane.querySelector("#mgr-ask-reset")?.addEventListener("click", () => {
    state.confirmReset = true;
    renderManagerList();
  });

  pane.querySelector("#mgr-cancel-reset")?.addEventListener("click", () => {
    state.confirmReset = false;
    renderManagerList();
  });

  pane.querySelector("#mgr-confirm-reset")?.addEventListener("click", () => {
    state.products = DEFAULT_PRODUCTS.map((p) => ({ ...p, variants: [...p.variants] }));
    state.confirmReset = false;
    saveProducts();
    renderCatalog();
    renderManagerList();
    showToast("Standart mahsulotlar tiklandi");
  });
}

function openManagerModal(tab: "form" | "list" | "export" = "form", editId?: string): void {
  const backdrop = document.getElementById("mgr-backdrop");
  const closeBtn = document.getElementById("mgr-close");
  if (!backdrop) return;

  if (editId) {
    const product = state.products.find((p) => p.id === editId);
    if (product) {
      populateFormForEdit(product);
    }
  } else {
    if (tab === "form" && !state.editingId) {
      resetManagerForm();
    }
    switchManagerTab(tab);
  }

  backdrop.classList.add("is-open");
  backdrop.setAttribute("aria-hidden", "false");
  document.body.style.overflow = "hidden";
  closeBtn?.focus();
}

function closeManagerModal(): void {
  const backdrop = document.getElementById("mgr-backdrop");
  if (!backdrop) return;
  backdrop.classList.remove("is-open");
  backdrop.setAttribute("aria-hidden", "true");
  document.body.style.overflow = "";
}

function initManagerHandlers(): void {
  document.querySelectorAll<HTMLElement>("[data-open-manager]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const requestedTab = btn.dataset.openManager;
      const tab: "form" | "list" | "export" =
        requestedTab === "list" || requestedTab === "export" ? requestedTab : "form";
      openManagerModal(tab);
    });
  });

  document.getElementById("mgr-close")?.addEventListener("click", closeManagerModal);
  document.getElementById("mgr-backdrop")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closeManagerModal();
  });

  document.querySelectorAll<HTMLButtonElement>("[data-mgr-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = btn.dataset.mgrTab;
      if (t === "form" || t === "list" || t === "export") {
        switchManagerTab(t);
      }
    });
  });

  document.getElementById("mgr-cancel-edit")?.addEventListener("click", () => {
    resetManagerForm();
  });

  const fileInput = document.getElementById("mgr-file-input") as HTMLInputElement | null;
  fileInput?.addEventListener("change", async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      showToast("Faqat rasm faylini tanlang (JPG, PNG, WebP).");
      return;
    }
    try {
      const dataUrl = await compressImageFile(file);
      state.draftImageData = dataUrl;
      state.keepExistingSvgArt = undefined;
      const urlInput = document.getElementById("mgr-img-url") as HTMLInputElement | null;
      if (urlInput) urlInput.value = "";
      setManagerPreview(dataUrl);
      showToast("Rasm yuklandi");
    } catch {
      showToast("Rasmni yuklab bo‘lmadi. Boshqa fayl tanlang.");
    }
  });

  const urlInput = document.getElementById("mgr-img-url") as HTMLInputElement | null;
  urlInput?.addEventListener("input", () => {
    const val = urlInput.value.trim();
    if (val) {
      const safe = sanitizeImageUrl(val);
      if (safe) {
        state.draftImageData = safe;
        state.keepExistingSvgArt = undefined;
        setManagerPreview(safe);
      }
    }
  });

  document.getElementById("mgr-clear-img")?.addEventListener("click", () => {
    state.draftImageData = "";
    if (fileInput) fileInput.value = "";
    if (urlInput) urlInput.value = "";
    setManagerPreview("");
  });

  const form = document.getElementById("mgr-form") as HTMLFormElement | null;
  form?.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameEl = document.getElementById("mgr-name") as HTMLInputElement;
    const catEl = document.getElementById("mgr-category") as HTMLSelectElement;
    const priceEl = document.getElementById("mgr-price") as HTMLInputElement;
    const stockEl = document.getElementById("mgr-stock") as HTMLInputElement;
    const matEl = document.getElementById("mgr-material") as HTMLInputElement;
    const dimEl = document.getElementById("mgr-dimensions") as HTMLInputElement;
    const varsEl = document.getElementById("mgr-variants") as HTMLInputElement;
    const descEl = document.getElementById("mgr-desc") as HTMLTextAreaElement;

    const name = nameEl.value.trim();
    const price = Number(priceEl.value);
    const cat: ProductCategory = isValidCategory(catEl.value) ? catEl.value : "other";

    let valid = true;
    const nameErr = document.getElementById("mgr-name-error");
    const priceErr = document.getElementById("mgr-price-error");

    if (name.length < 2) {
      if (nameErr) nameErr.textContent = "Mahsulot nomini kiriting.";
      nameEl.setAttribute("aria-invalid", "true");
      valid = false;
    } else {
      if (nameErr) nameErr.textContent = "";
      nameEl.setAttribute("aria-invalid", "false");
    }

    if (!Number.isFinite(price) || price < 1000) {
      if (priceErr) priceErr.textContent = "Kamida 1 000 so‘m narx kiriting.";
      priceEl.setAttribute("aria-invalid", "true");
      valid = false;
    } else {
      if (priceErr) priceErr.textContent = "";
      priceEl.setAttribute("aria-invalid", "false");
    }

    if (!valid) return;

    const parsedVariants = varsEl.value
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const safeImg = sanitizeImageUrl(state.draftImageData || urlInput?.value.trim());

    const product: Product = {
      id: state.editingId ?? `nora-${Date.now()}`,
      name,
      category: cat,
      categoryLabel: CATEGORY_LABELS[cat],
      price: Math.round(price),
      material: matEl.value.trim() || "Sifatli mahsulot",
      dimensions: dimEl.value.trim() || "Standart o‘lcham",
      stockNote: stockEl.value.trim() || "Omborda mavjud",
      description: descEl.value.trim() || `${name} — sifatli va qulay tanlov.`,
      variants: parsedVariants.length ? parsedVariants : ["Standart"],
      image: safeImg || undefined,
      svgArt: safeImg ? undefined : state.keepExistingSvgArt,
    };

    const wasEditing = Boolean(state.editingId);
    if (wasEditing) {
      state.products = state.products.map((p) => (p.id === product.id ? product : p));
    } else {
      state.products.unshift(product);
    }

    if (!saveProducts()) return;

    resetManagerForm();
    renderCatalog();
    switchManagerTab("list");
    showToast(wasEditing ? "Mahsulot yangilandi" : "Yangi mahsulot qo‘shildi");
  });

  document.getElementById("mgr-export-btn")?.addEventListener("click", async () => {
    const btn = document.getElementById("mgr-export-btn") as HTMLButtonElement | null;
    if (btn) {
      btn.disabled = true;
      btn.textContent = "Tayyorlanmoqda...";
    }
    try {
      await exportStandaloneShopHtml(state.products, HERO_IMAGE_SRC);
      showToast("Alohida index.html yuklab olindi");
    } catch {
      showToast("Yuklab olishda xatolik yuz berdi.");
    } finally {
      if (btn) {
        btn.disabled = false;
        btn.textContent = "Alohida saytni yuklab olish (index.html)";
      }
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  state.products = loadProducts();
  state.cart = loadCart();

  initSharedChrome();
  updateCartBadge();
  renderCatalog();
  initManagerHandlers();

  // Category filter tabs
  document.querySelectorAll<HTMLButtonElement>("[data-shop-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.category = btn.dataset.shopCat ?? "all";
      document.querySelectorAll<HTMLButtonElement>("[data-shop-cat]").forEach((other) => {
        other.setAttribute("aria-pressed", String(other === btn));
      });
      renderCatalog();
    });
  });

  // Search input
  const searchInput = document.getElementById("shop-search-input") as HTMLInputElement | null;
  searchInput?.addEventListener("input", () => {
    state.search = searchInput.value;
    renderCatalog();
  });

  // Sort selector
  const sortSelect = document.getElementById("shop-sort-select") as HTMLSelectElement | null;
  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value;
    renderCatalog();
  });

  // Cart triggers
  document.querySelectorAll<HTMLElement>("[data-open-cart]").forEach((el) => {
    el.addEventListener("click", openCartDrawer);
  });
  document.getElementById("cart-close")?.addEventListener("click", closeCartDrawer);
  document.getElementById("cart-backdrop")?.addEventListener("click", closeCartDrawer);

  // PDP modal close
  document.getElementById("pdp-close")?.addEventListener("click", closePdpModal);
  document.getElementById("pdp-backdrop")?.addEventListener("click", (event) => {
    if (event.target === event.currentTarget) closePdpModal();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      if (document.getElementById("mgr-backdrop")?.classList.contains("is-open")) {
        closeManagerModal();
      } else if (document.getElementById("pdp-backdrop")?.classList.contains("is-open")) {
        closePdpModal();
      } else if (document.getElementById("cart-drawer")?.classList.contains("is-open")) {
        closeCartDrawer();
      }
    }
  });
});
