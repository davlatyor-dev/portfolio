export interface ExportableProduct {
  id: string;
  name: string;
  category: "ceramics" | "lighting" | "furniture" | "other";
  categoryLabel: string;
  price: number;
  material: string;
  dimensions: string;
  stockNote: string;
  description: string;
  variants: string[];
  image?: string;
  svgArt?: "teapot" | "sconce" | "table";
}

async function imageSrcToDataUrl(src: string): Promise<string> {
  if (!src || src.startsWith("data:") || src.startsWith("http://") || src.startsWith("https://")) {
    return src;
  }
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const maxW = 960;
        const scale = img.naturalWidth > maxW ? maxW / img.naturalWidth : 1;
        const w = Math.max(1, Math.round(img.naturalWidth * scale));
        const h = Math.max(1, Math.round(img.naturalHeight * scale));
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(src);
          return;
        }
        ctx.fillStyle = "#f0eee9";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL("image/jpeg", 0.82));
      } catch {
        resolve(src);
      }
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

function escapeScriptJson(value: unknown): string {
  return JSON.stringify(value)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}

export async function exportStandaloneShopHtml(
  products: ExportableProduct[],
  heroImageSrc: string
): Promise<void> {
  const heroDataUrl = await imageSrcToDataUrl(heroImageSrc);
  const embeddedProducts: ExportableProduct[] = await Promise.all(
    products.map(async (item) => ({
      ...item,
      image: item.image ? await imageSrcToDataUrl(item.image) : undefined,
    }))
  );

  const productsJson = escapeScriptJson(embeddedProducts);
  const heroJson = escapeScriptJson(heroDataUrl);

  const html = `<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="NORA — minimalist uy jihozlari, keramika, yoritish va mebel onlayn do‘koni.">
  <meta name="theme-color" content="#FAF9F6">
  <title>NORA — Onlayn Do‘kon</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
  <style>
    *,*::before,*::after{box-sizing:border-box}
    :root{
      --bg:#faf9f6;--bg-elevated:#fff;--surface:#f0eee9;--ink:#1a1917;--ink-muted:#5e5b54;
      --border:rgba(26,25,23,.11);--border-strong:rgba(26,25,23,.24);
      --accent:#262b23;--accent-hover:#384034;--accent-ink:#faf9f6;
      --font-sans:"Plus Jakarta Sans",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
      --font-serif:"Playfair Display",Georgia,serif;
      --radius-sm:6px;--radius-md:10px;--radius-lg:16px;--header-h:72px;
    }
    html{font-family:var(--font-sans);scroll-behavior:smooth;overflow-x:clip}
    body{margin:0;background:var(--bg);color:var(--ink);font-size:16px;line-height:1.6}
    h1,h2,h3,h4,p,ul,li{margin:0;padding:0}
    ul{list-style:none}
    a{color:inherit;text-decoration:none}
    button,input,textarea,select{font:inherit;color:inherit;background:none;border:0}
    button{cursor:pointer}
    img{display:block;max-width:100%}
    .tnum{font-variant-numeric:tabular-nums lining-nums}
    .sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}
    .container{width:100%;max-width:1240px;margin:0 auto;padding-inline:clamp(20px,4vw,48px)}
    .site-header{position:sticky;top:0;z-index:100;height:var(--header-h);background:rgba(250,249,246,.92);backdrop-filter:blur(12px);border-bottom:1px solid var(--border)}
    .header-inner{height:100%;display:flex;align-items:center;justify-content:space-between;gap:24px}
    .brand{font-family:var(--font-serif);font-size:22px;font-weight:600;letter-spacing:.04em;white-space:nowrap}
    .nav{display:flex;align-items:center;gap:24px}
    .nav a{font-size:14px;font-weight:500;color:var(--ink-muted);white-space:nowrap}
    .nav a:hover{color:var(--ink)}
    .btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;min-height:40px;padding:9px 18px;font-size:14px;font-weight:600;border-radius:var(--radius-sm);white-space:nowrap;transition:background .16s ease,border-color .16s ease}
    .btn-primary{background:var(--accent);color:var(--accent-ink);border:1px solid transparent}
    .btn-primary:hover{background:var(--accent-hover)}
    .btn-secondary{background:transparent;color:var(--ink);border:1px solid var(--border-strong)}
    .btn-secondary:hover{background:var(--surface)}
    .btn-sm{min-height:38px;padding:8px 14px;font-size:13px}
    .icon-btn{display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;border-radius:var(--radius-sm);border:1px solid var(--border);background:var(--bg-elevated)}
    .text-link{font-size:14px;font-weight:600;border-bottom:1px solid var(--border-strong);padding-bottom:2px;white-space:nowrap}
    .hero{padding-block:clamp(28px,4vw,48px)}
    .hero-frame{display:grid;grid-template-columns:minmax(0,.88fr) minmax(0,1.12fr);background:var(--surface);border:1px solid var(--border);border-radius:var(--radius-lg);overflow:hidden;align-items:stretch}
    .hero-copy{padding:clamp(32px,5vw,64px);display:flex;flex-direction:column;justify-content:center}
    .kicker{font-size:13px;font-weight:600;color:var(--ink-muted);margin-bottom:12px}
    .hero h1{font-family:var(--font-serif);font-size:clamp(2.1rem,3.8vw,3.4rem);font-weight:500;line-height:1.08;text-wrap:balance}
    .hero p.lead{font-size:16px;color:var(--ink-muted);max-width:42ch;margin-top:16px}
    .hero-cta{margin-top:26px;display:flex;align-items:center;gap:18px;flex-wrap:wrap}
    .hero-media{min-height:340px;background:#e5e1d8}
    .hero-media img{width:100%;height:100%;object-fit:cover}
    .section{padding-block:40px 80px}
    .manage-bar{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-bottom:18px}
    .toolbar{display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap;margin-bottom:28px;padding-bottom:18px;border-bottom:1px solid var(--border)}
    .filter-bar{display:inline-flex;gap:4px;padding:4px;background:var(--surface);border-radius:var(--radius-md);border:1px solid var(--border);overflow-x:auto;max-width:100%}
    .filter-tab{min-height:36px;padding:7px 14px;font-size:13px;font-weight:600;color:var(--ink-muted);border-radius:var(--radius-sm);white-space:nowrap}
    .filter-tab[aria-pressed="true"]{background:var(--bg-elevated);color:var(--ink);box-shadow:0 1px 2px rgba(0,0,0,.08)}
    .controls-right{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
    .input,.select,.textarea{min-height:40px;padding:8px 12px;background:var(--bg-elevated);border:1px solid var(--border-strong);border-radius:var(--radius-sm);font-size:14px;width:100%}
    .textarea{min-height:92px;resize:vertical}
    .grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px}
    .card{display:flex;flex-direction:column}
    .card-media{display:block;width:100%;aspect-ratio:4/3;background:var(--surface);border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--border)}
    .card-media img,.card-media svg{width:100%;height:100%;object-fit:cover;display:block}
    .card-info{padding-top:14px;display:flex;flex-direction:column;flex:1}
    .card-cat{font-size:12px;font-weight:600;color:var(--ink-muted)}
    .card-row{display:flex;justify-content:space-between;align-items:baseline;gap:10px;margin-top:4px}
    .card-name{font-size:16.5px;font-weight:600}
    .card-price{font-size:15px;font-weight:600;white-space:nowrap}
    .card-meta{font-size:13px;color:var(--ink-muted);margin-top:4px}
    .card-actions{margin-top:14px;display:flex;align-items:center;justify-content:space-between;gap:10px}
    .terms{background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border);padding-block:64px}
    .terms-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px}
    .terms h2{font-family:var(--font-serif);font-size:clamp(1.8rem,3vw,2.4rem);font-weight:500;line-height:1.15}
    .term-row{display:grid;grid-template-columns:150px 1fr;gap:12px;padding-block:16px;border-top:1px solid var(--border);font-size:14.5px;color:var(--ink-muted)}
    .term-row:last-child{border-bottom:1px solid var(--border)}
    .term-row strong{color:var(--ink)}
    .footer{padding-block:44px 32px;background:#f3f1ec;font-size:14px;color:var(--ink-muted)}
    .footer-inner{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;padding-top:20px;border-top:1px solid var(--border)}
    .backdrop{position:fixed;inset:0;z-index:200;background:rgba(26,25,23,.5);display:none;align-items:center;justify-content:center;padding:20px}
    .backdrop.is-open{display:flex}
    .modal{width:100%;max-width:860px;max-height:90vh;overflow-y:auto;background:var(--bg-elevated);border-radius:var(--radius-lg);border:1px solid var(--border);padding:24px 28px}
    .modal-head{display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:18px}
    .modal-head h2{font-family:var(--font-serif);font-size:24px;font-weight:500}
    .pdp-grid{display:grid;grid-template-columns:1.05fr .95fr;gap:28px}
    .pdp-img{aspect-ratio:4/3;border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--border);background:var(--surface)}
    .pdp-img img,.pdp-img svg{width:100%;height:100%;object-fit:cover}
    .variant-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
    .variant-btn{min-height:36px;padding:6px 14px;border:1px solid var(--border-strong);border-radius:var(--radius-sm);font-size:13.5px}
    .variant-btn[aria-pressed="true"]{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}
    .drawer-backdrop{position:fixed;inset:0;z-index:220;background:rgba(26,25,23,.48);display:none}
    .drawer-backdrop.is-open{display:block}
    .drawer{position:fixed;top:0;right:0;bottom:0;width:min(92vw,420px);z-index:230;background:var(--bg-elevated);border-left:1px solid var(--border);display:flex;flex-direction:column;transform:translateX(100%);transition:transform .24s ease}
    .drawer.is-open{transform:translateX(0)}
    .drawer-head,.drawer-foot{padding:18px 22px;border-bottom:1px solid var(--border)}
    .drawer-foot{border-bottom:0;border-top:1px solid var(--border);background:var(--bg)}
    .drawer-body{flex:1;overflow-y:auto;padding:18px 22px}
    .cart-item{display:grid;grid-template-columns:72px 1fr;gap:12px;padding-block:14px;border-bottom:1px solid var(--border)}
    .cart-thumb{width:72px;height:56px;border-radius:var(--radius-sm);overflow:hidden;background:var(--surface)}
    .cart-thumb img,.cart-thumb svg{width:100%;height:100%;object-fit:cover}
    .stepper{display:inline-flex;align-items:center;border:1px solid var(--border-strong);border-radius:var(--radius-sm)}
    .stepper button{width:28px;height:28px}
    .stepper span{min-width:24px;text-align:center;font-size:13px;font-weight:600}
    .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px}
    .field{display:flex;flex-direction:column;gap:5px}
    .field label{font-size:13px;font-weight:600}
    .field-full{grid-column:1/-1}
    .err{font-size:12px;color:#b91c1c;min-height:16px}
    .upload-box{display:grid;grid-template-columns:140px 1fr;gap:14px;padding:14px;background:var(--surface);border:1px dashed var(--border-strong);border-radius:var(--radius-md);align-items:center}
    .upload-prev{width:140px;aspect-ratio:4/3;background:#fff;border:1px solid var(--border);border-radius:var(--radius-sm);overflow:hidden;display:flex;align-items:center;justify-content:center;font-size:12px;color:var(--ink-muted);text-align:center;padding:6px}
    .upload-prev img{width:100%;height:100%;object-fit:cover}
    .mgr-row{display:grid;grid-template-columns:68px 1fr auto;gap:12px;align-items:center;padding-block:12px;border-top:1px solid var(--border)}
    .mgr-row:last-child{border-bottom:1px solid var(--border)}
    .toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:300;background:var(--ink);color:var(--bg);padding:10px 18px;border-radius:var(--radius-sm);font-size:14px;display:none}
    .toast.is-open{display:block}
    @media(max-width:960px){.hero-frame,.terms-grid,.pdp-grid{grid-template-columns:1fr}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.nav{display:none}}
    @media(max-width:640px){.grid,.form-grid,.upload-box{grid-template-columns:1fr}.term-row{grid-template-columns:1fr}}
  </style>
</head>
<body>
  <header class="site-header">
    <div class="container header-inner">
      <a href="#top" class="brand">NORA</a>
      <nav class="nav" aria-label="Asosiy menyu">
        <a href="#katalog">Katalog</a>
        <a href="#haqida">Yetkazib berish</a>
        <a href="#aloqa">Aloqa</a>
      </nav>
      <button type="button" class="btn btn-primary btn-sm tnum" id="open-cart-btn">Savat (0)</button>
    </div>
  </header>

  <main id="top">
    <section class="hero">
      <div class="container">
        <div class="hero-frame">
          <div class="hero-copy">
            <p class="kicker">Onlayn do‘kon · Xorazm va O‘zbekiston bo‘ylab</p>
            <h1>Uy uchun sokin shakl va tabiiy materiallar.</h1>
            <p class="lead">Sifatli uy jihozlari va kundalik buyumlar to‘plami. Mahsulotlarni tanlang, savatga qo‘shing va qulay tarzda buyurtma bering.</p>
            <div class="hero-cta">
              <a href="#katalog" class="btn btn-primary">Katalogni ko‘rish</a>
              <a href="#haqida" class="text-link">Shartlar</a>
            </div>
          </div>
          <div class="hero-media">
            <img id="hero-img" alt="NORA uy jihozlari kolleksiyasi">
          </div>
        </div>
      </div>
    </section>

    <section id="katalog" class="section">
      <div class="container">
        <div class="manage-bar">
          <div id="catalog-count" class="tnum" style="font-size:14px;color:var(--ink-muted)"></div>
          <button type="button" class="btn btn-secondary btn-sm" id="open-mgr-btn">+ Mahsulot qo‘shish va boshqarish</button>
        </div>

        <div class="toolbar">
          <div class="filter-bar" id="cat-bar" role="group" aria-label="Toifalar">
            <button type="button" class="filter-tab" data-cat="all" aria-pressed="true">Barchasi</button>
            <button type="button" class="filter-tab" data-cat="ceramics" aria-pressed="false">Keramika</button>
            <button type="button" class="filter-tab" data-cat="lighting" aria-pressed="false">Yoritish</button>
            <button type="button" class="filter-tab" data-cat="furniture" aria-pressed="false">Mebel</button>
            <button type="button" class="filter-tab" data-cat="other" aria-pressed="false">Boshqa</button>
          </div>
          <div class="controls-right">
            <input id="search-input" class="input" type="search" placeholder="Mahsulot qidirish..." style="width:220px" aria-label="Mahsulot qidirish">
            <select id="sort-select" class="select" style="width:auto" aria-label="Saralash">
              <option value="featured">Tavsiya etilgan</option>
              <option value="price-asc">Narx: arzondan</option>
              <option value="price-desc">Narx: qimmatga</option>
            </select>
          </div>
        </div>

        <div id="grid" class="grid" aria-live="polite"></div>
      </div>
    </section>

    <section id="haqida" class="terms">
      <div class="container terms-grid">
        <div>
          <p class="kicker">NORA haqida</p>
          <h2>Oddiy, sifatli va qulay xarid.</h2>
          <p style="color:var(--ink-muted);margin-top:12px">Buyurtmangizni tezkor yetkazib beramiz va qabul qilib olganingizdan so‘ng to‘lov qilishingiz mumkin.</p>
        </div>
        <div>
          <div class="term-row"><strong>Yetkazib berish</strong><span>800 000 so‘mdan yuqori xaridlarga yetkazib berish bepul.</span></div>
          <div class="term-row"><strong>To‘lov</strong><span>Naqd pul yoki bank kartasi (Uzcard / Humo) orqali qabul qilinganda.</span></div>
          <div class="term-row"><strong>Qaytarish</strong><span>Ishlatilmagan mahsulotni 14 kun ichida almashtirish mumkin.</span></div>
        </div>
      </div>
    </section>
  </main>

  <footer id="aloqa" class="footer">
    <div class="container">
      <div class="brand" style="color:var(--ink);margin-bottom:8px">NORA</div>
      <div class="footer-inner">
        <span>© 2026 Davlatov Davlatyor · Xorazm viloyati, Qo‘shko‘pir tumani</span>
        <span><a href="tel:+998900902266" class="tnum">+998 90 090 22 66</a> · <a href="https://t.me/Ibn_umar01" target="_blank" rel="noopener noreferrer">@Ibn_umar01</a></span>
      </div>
    </div>
  </footer>

  <!-- PDP Modal -->
  <div id="pdp-backdrop" class="backdrop" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="pdp-title">
      <div class="modal-head">
        <span style="font-size:13px;color:var(--ink-muted)" id="pdp-cat"></span>
        <button type="button" class="icon-btn" id="pdp-close" aria-label="Yopish">✕</button>
      </div>
      <div id="pdp-body"></div>
    </div>
  </div>

  <!-- Manager Modal -->
  <div id="mgr-backdrop" class="backdrop" aria-hidden="true">
    <div class="modal" role="dialog" aria-modal="true" aria-labelledby="mgr-title">
      <div class="modal-head">
        <h2 id="mgr-title">Mahsulotlarni boshqarish</h2>
        <button type="button" class="icon-btn" id="mgr-close" aria-label="Yopish">✕</button>
      </div>
      <div class="filter-bar" style="margin-bottom:18px">
        <button type="button" class="filter-tab" data-mgr-tab="form" aria-pressed="true">Yangi / Tahrirlash</button>
        <button type="button" class="filter-tab" data-mgr-tab="list" aria-pressed="false">Ro‘yxat</button>
      </div>
      <div id="mgr-form-pane">
        <form id="mgr-form" class="form-grid" novalidate>
          <div class="field field-full">
            <label>Mahsulot rasmi</label>
            <div class="upload-box">
              <div class="upload-prev" id="mgr-prev">Rasm tanlanmagan</div>
              <div style="display:flex;flex-direction:column;gap:8px">
                <div style="display:flex;gap:8px;flex-wrap:wrap">
                  <label class="btn btn-secondary btn-sm" for="mgr-file" style="cursor:pointer">Rasm yuklash</label>
                  <input id="mgr-file" type="file" accept="image/*" class="sr-only">
                  <button type="button" class="btn btn-secondary btn-sm" id="mgr-clear-img">Tozalash</button>
                </div>
                <input id="mgr-img-url" class="input" type="url" placeholder="Yoki rasm havolasini (URL) kiriting">
              </div>
            </div>
          </div>
          <div class="field"><label for="mgr-name">Nomi</label><input id="mgr-name" class="input" required><span id="mgr-name-err" class="err"></span></div>
          <div class="field"><label for="mgr-cat">Toifa</label>
            <select id="mgr-cat" class="select">
              <option value="ceramics">Keramika</option>
              <option value="lighting">Yoritish</option>
              <option value="furniture">Mebel</option>
              <option value="other">Boshqa</option>
            </select>
          </div>
          <div class="field"><label for="mgr-price">Narxi (so‘m)</label><input id="mgr-price" class="input tnum" type="number" min="1000" step="1000" required><span id="mgr-price-err" class="err"></span></div>
          <div class="field"><label for="mgr-stock">Holati</label><input id="mgr-stock" class="input" value="Omborda mavjud"></div>
          <div class="field"><label for="mgr-mat">Material</label><input id="mgr-mat" class="input" placeholder="Masalan: Paxta, sopol, yog‘och"></div>
          <div class="field"><label for="mgr-dim">O‘lchamlar</label><input id="mgr-dim" class="input" placeholder="Masalan: 30 × 20 sm"></div>
          <div class="field field-full"><label for="mgr-vars">Rang / turlar (vergul bilan)</label><input id="mgr-vars" class="input" placeholder="Oq, Qora, Bej"></div>
          <div class="field field-full"><label for="mgr-desc">Tavsif</label><textarea id="mgr-desc" class="textarea" placeholder="Mahsulot haqida qisqacha ma’lumot..."></textarea></div>
          <div class="field field-full" style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="submit" class="btn btn-primary" id="mgr-save-btn">Mahsulotni saqlash</button>
            <button type="button" class="btn btn-secondary" id="mgr-cancel-edit" style="display:none">Bekor qilish</button>
          </div>
        </form>
      </div>
      <div id="mgr-list-pane" style="display:none"></div>
    </div>
  </div>

  <!-- Cart Drawer -->
  <div id="cart-backdrop" class="drawer-backdrop"></div>
  <aside id="cart-drawer" class="drawer" aria-hidden="true" aria-label="Xarid savati">
    <div class="drawer-head" style="display:flex;justify-content:space-between;align-items:center">
      <h2 style="font-family:var(--font-serif);font-size:22px;font-weight:500">Xarid savati</h2>
      <button type="button" class="icon-btn" id="cart-close" aria-label="Yopish">✕</button>
    </div>
    <div id="cart-body" class="drawer-body"></div>
    <div id="cart-foot" class="drawer-foot"></div>
  </aside>

  <div id="toast" class="toast" role="status" aria-live="polite"></div>

  <script>
    (function(){
      var INITIAL_PRODUCTS = ${productsJson};
      var HERO_SRC = ${heroJson};
      var PROD_KEY = "nora_standalone_products_v1";
      var CART_KEY = "nora_standalone_cart_v1";
      var FREE_SHIP = 800000;
      var SHIP_FEE = 35000;
      var CAT_LABELS = {ceramics:"Keramika",lighting:"Yoritish",furniture:"Mebel",other:"Boshqa"};

      document.getElementById("hero-img").src = HERO_SRC;

      function load(key, fallback){
        try { var r = localStorage.getItem(key); return r ? JSON.parse(r) : fallback; } catch(e){ return fallback; }
      }
      function save(key, val){
        try { localStorage.setItem(key, JSON.stringify(val)); return true; } catch(e){ return false; }
      }
      function fmt(n){ return String(n).replace(/\\B(?=(\\d{3})+(?!\\d))/g," ") + " so‘m"; }
      function esc(s){ var d = document.createElement("div"); d.textContent = String(s||""); return d.innerHTML; }
      function toast(m){ var t = document.getElementById("toast"); t.textContent = m; t.classList.add("is-open"); clearTimeout(toast._t); toast._t = setTimeout(function(){ t.classList.remove("is-open"); }, 2400); }

      var products = load(PROD_KEY, INITIAL_PRODUCTS);
      if(!Array.isArray(products) || !products.length) products = INITIAL_PRODUCTS.slice();
      var cart = load(CART_KEY, []);
      var state = { cat:"all", q:"", sort:"featured", step:"cart", order:null, editingId:null, imgData:"" };

      function svgFallback(art, name){
        if(art === "teapot"){
          return '<svg viewBox="0 0 400 300" aria-label="'+esc(name)+'"><rect width="400" height="300" fill="#eeeae1"/><ellipse cx="200" cy="236" rx="135" ry="18" fill="#dfd9cc"/><ellipse cx="176" cy="176" rx="52" ry="42" fill="#f7f5f0" stroke="#c8c2b6" stroke-width="2"/><path d="M124 166 C98 158,92 186,118 190" fill="none" stroke="#c8c2b6" stroke-width="10" stroke-linecap="round"/><rect x="148" y="128" width="56" height="12" rx="6" fill="#ebe7de" stroke="#c8c2b6" stroke-width="1.5"/><circle cx="176" cy="122" r="7" fill="#5b6154"/><rect x="256" y="182" width="44" height="36" rx="10" fill="#f7f5f0" stroke="#c8c2b6" stroke-width="2"/></svg>';
        }
        if(art === "sconce"){
          return '<svg viewBox="0 0 400 300" aria-label="'+esc(name)+'"><rect width="400" height="300" fill="#ece8df"/><circle cx="200" cy="146" r="102" fill="#f6efe0"/><circle cx="200" cy="146" r="72" fill="#e7e1d4" stroke="#cbc4b5" stroke-width="2"/><circle cx="200" cy="146" r="46" fill="#fbf9f3" stroke="#d5cfc2" stroke-width="2"/><circle cx="200" cy="146" r="18" fill="#8b7a5e"/></svg>';
        }
        return '<svg viewBox="0 0 400 300" aria-label="'+esc(name)+'"><rect width="400" height="300" fill="#ebe7de"/><ellipse cx="200" cy="242" rx="112" ry="16" fill="#d9d2c4"/><rect x="164" y="120" width="72" height="122" rx="3" fill="#cfc7b7"/><ellipse cx="200" cy="116" rx="96" ry="20" fill="#e8e2d6" stroke="#bab19f" stroke-width="1.5"/></svg>';
      }
      function visual(p){
        return p.image ? '<img src="'+esc(p.image)+'" alt="'+esc(p.name)+'">' : svgFallback(p.svgArt, p.name);
      }

      function updateBadge(){
        var c = cart.reduce(function(s,i){ return s + i.qty; }, 0);
        document.getElementById("open-cart-btn").textContent = "Savat ("+c+")";
      }
      function renderCatalog(){
        var q = state.q.trim().toLowerCase();
        var list = products.filter(function(p){
          return (state.cat === "all" || p.category === state.cat) && (!q || p.name.toLowerCase().indexOf(q)>=0 || (p.material||"").toLowerCase().indexOf(q)>=0);
        });
        if(state.sort === "price-asc") list = list.slice().sort(function(a,b){ return a.price-b.price; });
        if(state.sort === "price-desc") list = list.slice().sort(function(a,b){ return b.price-a.price; });
        document.getElementById("catalog-count").textContent = "Jami: " + products.length + " ta mahsulot";
        var grid = document.getElementById("grid");
        if(!list.length){
          grid.innerHTML = '<div style="grid-column:1/-1;text-align:center;padding:48px;background:var(--surface);border-radius:10px">Hech narsa topilmadi.</div>';
          return;
        }
        grid.innerHTML = list.map(function(p){
          return '<article class="card">'
            +'<button type="button" class="card-media" data-pdp="'+esc(p.id)+'">'+visual(p)+'</button>'
            +'<div class="card-info">'
            +'<div class="card-cat">'+esc(p.categoryLabel || CAT_LABELS[p.category] || "Boshqa")+'</div>'
            +'<div class="card-row"><h3 class="card-name">'+esc(p.name)+'</h3><span class="card-price tnum">'+fmt(p.price)+'</span></div>'
            +'<div class="card-meta">'+esc(p.material || "Sifatli mahsulot")+' · '+esc(p.stockNote || "Omborda mavjud")+'</div>'
            +'<div class="card-actions"><button type="button" class="btn btn-primary btn-sm" data-add="'+esc(p.id)+'">Savatga qo‘shish</button><button type="button" class="text-link" data-pdp="'+esc(p.id)+'">Tafsilotlar</button></div>'
            +'</div></article>';
        }).join("");
        grid.querySelectorAll("[data-add]").forEach(function(b){
          b.addEventListener("click", function(){
            var p = products.find(function(x){ return x.id === b.getAttribute("data-add"); });
            if(p) addToCart(p.id, (p.variants && p.variants[0]) || "Standart");
          });
        });
        grid.querySelectorAll("[data-pdp]").forEach(function(b){
          b.addEventListener("click", function(){ openPdp(b.getAttribute("data-pdp")); });
        });
      }
      function addToCart(id, variant){
        var found = cart.find(function(i){ return i.id === id && i.variant === variant; });
        if(found) found.qty += 1; else cart.push({id:id, variant:variant, qty:1});
        state.step = "cart";
        save(CART_KEY, cart); updateBadge(); toast("Savatga qo‘shildi");
      }
      function openPdp(id){
        var p = products.find(function(x){ return x.id === id; });
        if(!p) return;
        var vars = p.variants && p.variants.length ? p.variants : ["Standart"];
        var sel = vars[0];
        document.getElementById("pdp-cat").textContent = (p.categoryLabel || "Boshqa") + " · " + (p.stockNote || "Omborda mavjud");
        var body = document.getElementById("pdp-body");
        body.innerHTML = '<div class="pdp-grid"><div class="pdp-img">'+visual(p)+'</div><div>'
          +'<h2 id="pdp-title" style="font-family:var(--font-serif);font-size:28px;font-weight:500">'+esc(p.name)+'</h2>'
          +'<div class="tnum" style="font-size:20px;font-weight:700;margin-top:8px">'+fmt(p.price)+'</div>'
          +'<p style="font-size:15px;color:var(--ink-muted);margin-top:12px">'+esc(p.description || "")+'</p>'
          +'<div style="margin-top:16px"><strong style="font-size:13px">Variant</strong><div class="variant-row">'
          +vars.map(function(v,i){ return '<button type="button" class="variant-btn" data-var="'+esc(v)+'" aria-pressed="'+(i===0)+'">'+esc(v)+'</button>'; }).join("")
          +'</div></div>'
          +'<div style="margin-top:16px;font-size:13.5px;color:var(--ink-muted)"><div><strong>Material:</strong> '+esc(p.material||"—")+'</div><div><strong>O‘lcham:</strong> '+esc(p.dimensions||"—")+'</div></div>'
          +'<div style="margin-top:20px;display:flex;gap:10px"><button type="button" class="btn btn-primary" id="pdp-buy" style="flex:1">Savatga qo‘shish</button></div>'
          +'</div></div>';
        body.querySelectorAll("[data-var]").forEach(function(btn){
          btn.addEventListener("click", function(){
            sel = btn.getAttribute("data-var");
            body.querySelectorAll("[data-var]").forEach(function(o){ o.setAttribute("aria-pressed", String(o===btn)); });
          });
        });
        body.querySelector("#pdp-buy").addEventListener("click", function(){
          addToCart(p.id, sel); closePdp(); openCart();
        });
        document.getElementById("pdp-backdrop").classList.add("is-open");
      }
      function closePdp(){ document.getElementById("pdp-backdrop").classList.remove("is-open"); }
      function openCart(){ renderCart(); document.getElementById("cart-backdrop").classList.add("is-open"); document.getElementById("cart-drawer").classList.add("is-open"); }
      function closeCart(){ document.getElementById("cart-backdrop").classList.remove("is-open"); document.getElementById("cart-drawer").classList.remove("is-open"); }
      function renderCart(){
        var body = document.getElementById("cart-body");
        var foot = document.getElementById("cart-foot");
        var sub = cart.reduce(function(s,i){ var p = products.find(function(x){ return x.id===i.id; }); return s + (p ? p.price*i.qty : 0); }, 0);
        var ship = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP_FEE;
        var total = sub + ship;
        if(state.step === "done" && state.order){
          body.innerHTML = '<div style="padding:18px;background:var(--surface);border-radius:10px"><h3>Buyurtma #'+esc(state.order.num)+'</h3><p style="font-size:14px;color:var(--ink-muted);margin-top:6px">Rahmat, '+esc(state.order.name)+'. Tez orada '+esc(state.order.phone)+' raqamiga bog‘lanamiz.</p><div style="margin-top:12px;font-weight:700" class="tnum">Jami: '+fmt(state.order.total)+'</div></div>';
          foot.innerHTML = '<button type="button" class="btn btn-primary" style="width:100%" id="done-close">Yopish</button>';
          foot.querySelector("#done-close").addEventListener("click", function(){ state.step="cart"; closeCart(); });
          return;
        }
        if(!cart.length){
          body.innerHTML = '<p style="text-align:center;color:var(--ink-muted);padding:40px 0">Savatingiz hozircha bo‘sh.</p>';
          foot.innerHTML = ''; return;
        }
        if(state.step === "form"){
          body.innerHTML = '<form id="chk-form" style="display:flex;flex-direction:column;gap:12px"><div class="field"><label>Ism</label><input id="c-name" class="input" required></div><div class="field"><label>Telefon</label><input id="c-phone" class="input" placeholder="+998 90 123 45 67" required></div><div class="field"><label>Manzil</label><textarea id="c-addr" class="textarea" required></textarea></div></form>';
          foot.innerHTML = '<div style="display:flex;justify-content:space-between;font-weight:700;margin-bottom:12px"><span>Jami</span><span class="tnum">'+fmt(total)+'</span></div><div style="display:flex;gap:8px"><button type="button" class="btn btn-secondary" id="c-back">Ortga</button><button type="submit" form="chk-form" class="btn btn-primary" style="flex:1">Tasdiqlash</button></div>';
          foot.querySelector("#c-back").addEventListener("click", function(){ state.step="cart"; renderCart(); });
          body.querySelector("#chk-form").addEventListener("submit", function(e){
            e.preventDefault();
            var nm = document.getElementById("c-name").value.trim();
            var ph = document.getElementById("c-phone").value.trim();
            var ad = document.getElementById("c-addr").value.trim();
            if(nm.length<2 || ph.replace(/\\D/g,"").length<9 || ad.length<5){ toast("Ma’lumotlarni to‘liq kiriting"); return; }
            state.order = {num:"NORA-"+Math.floor(1000+Math.random()*8999), name:nm, phone:ph, total:total};
            cart = []; save(CART_KEY, cart); state.step="done"; updateBadge(); renderCart();
          });
          return;
        }
        body.innerHTML = cart.map(function(i, idx){
          var p = products.find(function(x){ return x.id===i.id; });
          if(!p) return "";
          return '<div class="cart-item"><div class="cart-thumb">'+visual(p)+'</div><div><div style="font-weight:600;font-size:15px">'+esc(p.name)+'</div><div style="font-size:12.5px;color:var(--ink-muted)">'+esc(i.variant)+' · <span class="tnum">'+fmt(p.price)+'</span></div><div style="display:flex;justify-content:space-between;align-items:center;margin-top:8px"><div class="stepper"><button type="button" data-m="'+idx+'">−</button><span class="tnum">'+i.qty+'</span><button type="button" data-p="'+idx+'">+</button></div><button type="button" data-rm="'+idx+'" style="font-size:12.5px;text-decoration:underline;color:var(--ink-muted)">O‘chirish</button></div></div></div>';
        }).join("");
        body.querySelectorAll("[data-m]").forEach(function(b){ b.addEventListener("click", function(){ var idx=+b.getAttribute("data-m"); cart[idx].qty--; if(cart[idx].qty<=0) cart.splice(idx,1); save(CART_KEY,cart); updateBadge(); renderCart(); }); });
        body.querySelectorAll("[data-p]").forEach(function(b){ b.addEventListener("click", function(){ var idx=+b.getAttribute("data-p"); cart[idx].qty++; save(CART_KEY,cart); updateBadge(); renderCart(); }); });
        body.querySelectorAll("[data-rm]").forEach(function(b){ b.addEventListener("click", function(){ cart.splice(+b.getAttribute("data-rm"),1); save(CART_KEY,cart); updateBadge(); renderCart(); }); });
        foot.innerHTML = '<div style="display:flex;justify-content:space-between;font-size:14px;color:var(--ink-muted);margin-bottom:6px"><span>Yetkazib berish</span><span class="tnum">'+(ship===0?"Bepul":fmt(ship))+'</span></div><div style="display:flex;justify-content:space-between;font-size:17px;font-weight:700;margin-bottom:14px"><span>Jami</span><span class="tnum">'+fmt(total)+'</span></div><button type="button" class="btn btn-primary" id="go-chk" style="width:100%">Buyurtma rasmiylashtirish</button>';
        foot.querySelector("#go-chk").addEventListener("click", function(){ state.step="form"; renderCart(); });
      }
      function setPreview(src){
        state.imgData = src || "";
        document.getElementById("mgr-prev").innerHTML = src ? '<img src="'+esc(src)+'" alt="Oldindan ko‘rish">' : 'Rasm tanlanmagan';
      }
      function renderMgrList(){
        var box = document.getElementById("mgr-list-pane");
        box.innerHTML = products.map(function(p){
          return '<div class="mgr-row"><div class="cart-thumb">'+visual(p)+'</div><div><div style="font-weight:600">'+esc(p.name)+'</div><div class="tnum" style="font-size:13px;color:var(--ink-muted)">'+esc(p.categoryLabel)+' · '+fmt(p.price)+'</div></div><div style="display:flex;gap:8px"><button type="button" class="btn btn-secondary btn-sm" data-ed="'+esc(p.id)+'">Tahrirlash</button><button type="button" class="btn btn-secondary btn-sm" data-del="'+esc(p.id)+'" style="color:#991b1b">O‘chirish</button></div></div>';
        }).join("");
        box.querySelectorAll("[data-ed]").forEach(function(b){
          b.addEventListener("click", function(){
            var p = products.find(function(x){ return x.id===b.getAttribute("data-ed"); });
            if(!p) return;
            state.editingId = p.id;
            document.getElementById("mgr-name").value = p.name;
            document.getElementById("mgr-cat").value = p.category;
            document.getElementById("mgr-price").value = String(p.price);
            document.getElementById("mgr-stock").value = p.stockNote || "";
            document.getElementById("mgr-mat").value = p.material || "";
            document.getElementById("mgr-dim").value = p.dimensions || "";
            document.getElementById("mgr-vars").value = (p.variants||[]).join(", ");
            document.getElementById("mgr-desc").value = p.description || "";
            document.getElementById("mgr-img-url").value = p.image && !p.image.startsWith("data:") ? p.image : "";
            setPreview(p.image || "");
            document.getElementById("mgr-cancel-edit").style.display = "inline-flex";
            switchMgrTab("form");
          });
        });
        box.querySelectorAll("[data-del]").forEach(function(b){
          b.addEventListener("click", function(){
            var id = b.getAttribute("data-del");
            products = products.filter(function(x){ return x.id !== id; });
            save(PROD_KEY, products); renderCatalog(); renderMgrList(); toast("Mahsulot o‘chirildi");
          });
        });
      }
      function switchMgrTab(tab){
        document.querySelectorAll("[data-mgr-tab]").forEach(function(b){ b.setAttribute("aria-pressed", String(b.getAttribute("data-mgr-tab")===tab)); });
        document.getElementById("mgr-form-pane").style.display = tab==="form" ? "block" : "none";
        document.getElementById("mgr-list-pane").style.display = tab==="list" ? "block" : "none";
        if(tab==="list") renderMgrList();
      }
      function resetForm(){
        state.editingId = null;
        document.getElementById("mgr-form").reset();
        document.getElementById("mgr-stock").value = "Omborda mavjud";
        setPreview("");
        document.getElementById("mgr-cancel-edit").style.display = "none";
      }

      document.querySelectorAll("[data-cat]").forEach(function(b){
        b.addEventListener("click", function(){
          state.cat = b.getAttribute("data-cat");
          document.querySelectorAll("[data-cat]").forEach(function(o){ o.setAttribute("aria-pressed", String(o===b)); });
          renderCatalog();
        });
      });
      document.getElementById("search-input").addEventListener("input", function(e){ state.q = e.target.value; renderCatalog(); });
      document.getElementById("sort-select").addEventListener("change", function(e){ state.sort = e.target.value; renderCatalog(); });
      document.getElementById("open-cart-btn").addEventListener("click", openCart);
      document.getElementById("cart-close").addEventListener("click", closeCart);
      document.getElementById("cart-backdrop").addEventListener("click", closeCart);
      document.getElementById("pdp-close").addEventListener("click", closePdp);
      document.getElementById("pdp-backdrop").addEventListener("click", function(e){ if(e.target===e.currentTarget) closePdp(); });

      document.getElementById("open-mgr-btn").addEventListener("click", function(){ document.getElementById("mgr-backdrop").classList.add("is-open"); renderMgrList(); });
      document.getElementById("mgr-close").addEventListener("click", function(){ document.getElementById("mgr-backdrop").classList.remove("is-open"); });
      document.getElementById("mgr-backdrop").addEventListener("click", function(e){ if(e.target===e.currentTarget) document.getElementById("mgr-backdrop").classList.remove("is-open"); });
      document.querySelectorAll("[data-mgr-tab]").forEach(function(b){ b.addEventListener("click", function(){ switchMgrTab(b.getAttribute("data-mgr-tab")); }); });
      document.getElementById("mgr-cancel-edit").addEventListener("click", resetForm);
      document.getElementById("mgr-clear-img").addEventListener("click", function(){ document.getElementById("mgr-file").value=""; document.getElementById("mgr-img-url").value=""; setPreview(""); });
      document.getElementById("mgr-img-url").addEventListener("input", function(e){ if(e.target.value.trim()) setPreview(e.target.value.trim()); });
      document.getElementById("mgr-file").addEventListener("change", function(e){
        var file = e.target.files && e.target.files[0];
        if(!file) return;
        var reader = new FileReader();
        reader.onload = function(){
          var img = new Image();
          img.onload = function(){
            var maxW = 900; var sc = img.width > maxW ? maxW/img.width : 1;
            var c = document.createElement("canvas"); c.width = Math.round(img.width*sc); c.height = Math.round(img.height*sc);
            var ctx = c.getContext("2d"); ctx.fillStyle="#fff"; ctx.fillRect(0,0,c.width,c.height); ctx.drawImage(img,0,0,c.width,c.height);
            setPreview(c.toDataURL("image/jpeg", 0.8));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
      document.getElementById("mgr-form").addEventListener("submit", function(e){
        e.preventDefault();
        var name = document.getElementById("mgr-name").value.trim();
        var price = Number(document.getElementById("mgr-price").value);
        if(name.length<2){ document.getElementById("mgr-name-err").textContent = "Nomini kiriting."; return; }
        document.getElementById("mgr-name-err").textContent = "";
        if(!price || price<1000){ document.getElementById("mgr-price-err").textContent = "To‘g‘ri narx kiriting."; return; }
        document.getElementById("mgr-price-err").textContent = "";
        var cat = document.getElementById("mgr-cat").value;
        var varsRaw = document.getElementById("mgr-vars").value.split(",").map(function(s){ return s.trim(); }).filter(Boolean);
        var obj = {
          id: state.editingId || ("item-" + Date.now()),
          name: name,
          category: cat,
          categoryLabel: CAT_LABELS[cat] || "Boshqa",
          price: Math.round(price),
          material: document.getElementById("mgr-mat").value.trim() || "Sifatli mahsulot",
          dimensions: document.getElementById("mgr-dim").value.trim() || "Standart o‘lcham",
          stockNote: document.getElementById("mgr-stock").value.trim() || "Omborda mavjud",
          description: document.getElementById("mgr-desc").value.trim() || name,
          variants: varsRaw.length ? varsRaw : ["Standart"],
          image: state.imgData || document.getElementById("mgr-img-url").value.trim() || undefined
        };
        if(state.editingId){
          products = products.map(function(p){ return p.id===state.editingId ? obj : p; });
        } else {
          products.unshift(obj);
        }
        save(PROD_KEY, products); resetForm(); renderCatalog(); switchMgrTab("list"); toast("Saqlandi");
      });

      updateBadge(); renderCatalog();
    })();
  </script>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "index.html";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
