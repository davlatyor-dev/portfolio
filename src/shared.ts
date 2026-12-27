import { animate, inView, scroll, stagger } from "motion";

const EASE_EDITORIAL: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function initScrollProgress(): void {
  const bar = document.getElementById("scroll-progress");
  if (!bar || prefersReducedMotion()) return;
  scroll(animate(bar, { scaleX: [0, 1] }, { ease: "linear" }));
}

export function initMobileMenu(): void {
  const openBtn = document.getElementById("mobile-menu-open");
  const closeBtn = document.getElementById("mobile-menu-close");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-drawer-backdrop");
  if (!openBtn || !drawer || !backdrop) return;

  const setOpen = (open: boolean): void => {
    drawer.classList.toggle("is-open", open);
    backdrop.classList.toggle("is-open", open);
    drawer.setAttribute("aria-hidden", String(!open));
    openBtn.setAttribute("aria-expanded", String(open));
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      closeBtn?.focus();
    } else {
      openBtn.focus();
    }
  };

  openBtn.addEventListener("click", () => setOpen(true));
  closeBtn?.addEventListener("click", () => setOpen(false));
  backdrop.addEventListener("click", () => setOpen(false));

  drawer.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      drawer.classList.remove("is-open");
      backdrop.classList.remove("is-open");
      drawer.setAttribute("aria-hidden", "true");
      openBtn.setAttribute("aria-expanded", "false");
      document.body.style.overflow = "";
    });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && drawer.classList.contains("is-open")) {
      setOpen(false);
    }
  });
}

export function initImageFallbacks(): void {
  document.querySelectorAll<HTMLImageElement>("img").forEach((img) => {
    const markBroken = () => {
      const parent = img.closest(".media-frame");
      if (parent) {
        parent.classList.add("is-broken");
      }
    };
    if (img.complete && img.naturalWidth === 0) {
      markBroken();
    } else {
      img.addEventListener("error", markBroken, { once: true });
    }
  });
}

let toastTimer: number | undefined;
export function showToast(message: string): void {
  let el = document.getElementById("app-toast");
  if (!el) {
    el = document.createElement("div");
    el.id = "app-toast";
    el.className = "toast";
    el.setAttribute("role", "status");
    el.setAttribute("aria-live", "polite");
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    el?.classList.remove("is-visible");
  }, 2600);
}

export function initRevealAnimations(): void {
  if (prefersReducedMotion()) return;

  const heroItems = Array.from(
    document.querySelectorAll<HTMLElement>("[data-hero-reveal]")
  );
  if (heroItems.length) {
    heroItems.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translate3d(0, 18px, 0)";
    });
    animate(
      heroItems,
      { opacity: [0, 1], y: [18, 0] },
      {
        duration: 0.65,
        delay: stagger(0.06, { startDelay: 0.04 }),
        ease: EASE_EDITORIAL,
      }
    ).finished.then(() => {
      heroItems.forEach((el) => {
        el.style.transform = "";
      });
    });
  }

  document.querySelectorAll<HTMLElement>("[data-reveal-group]").forEach((group) => {
    const items = Array.from(
      group.querySelectorAll<HTMLElement>("[data-reveal-item]")
    );
    if (!items.length) return;
    items.forEach((el) => {
      el.style.opacity = "0";
      el.style.transform = "translate3d(0, 22px, 0)";
    });
    let done = false;
    inView(
      group,
      () => {
        if (done) return;
        done = true;
        animate(
          items,
          { opacity: [0, 1], y: [22, 0] },
          {
            duration: 0.68,
            delay: stagger(0.07),
            ease: EASE_EDITORIAL,
          }
        ).finished.then(() => {
          items.forEach((el) => {
            el.style.transform = "";
          });
        });
      },
      { margin: "0px 0px -40px 0px" as never, amount: "some" }
    );
  });
}

export function formatUzs(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ")} so‘m`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  return digits.length >= 9;
}

export function initSharedChrome(): void {
  initScrollProgress();
  initMobileMenu();
  initImageFallbacks();
  initRevealAnimations();
}
