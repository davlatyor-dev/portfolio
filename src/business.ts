import { initSharedChrome, isValidPhone, showToast } from "./shared";

function escapeHtml(text: string): string {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function initServiceQuickSelect(): void {
  const select = document.getElementById("biz-service") as HTMLSelectElement | null;
  if (!select) return;

  document.querySelectorAll<HTMLElement>("[data-pick-service]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const value = btn.dataset.pickService;
      if (value) select.value = value;
      document.getElementById("ariza")?.scrollIntoView({ behavior: "smooth" });
      window.setTimeout(() => {
        document.getElementById("biz-name")?.focus();
      }, 450);
    });
  });
}

function initLeadForm(): void {
  const form = document.getElementById("biz-lead-form") as HTMLFormElement | null;
  const card = document.getElementById("biz-form-card");
  if (!form || !card) return;

  const setErr = (id: string, msg: string) => {
    const err = document.getElementById(`${id}-error`);
    const input = document.getElementById(id);
    if (err) err.textContent = msg;
    if (input) input.setAttribute("aria-invalid", String(Boolean(msg)));
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const nameVal = (document.getElementById("biz-name") as HTMLInputElement).value.trim();
    const companyVal = (document.getElementById("biz-company") as HTMLInputElement).value.trim();
    const phoneVal = (document.getElementById("biz-phone") as HTMLInputElement).value.trim();
    const serviceVal = (document.getElementById("biz-service") as HTMLSelectElement).value;
    const noteVal = (document.getElementById("biz-note") as HTMLTextAreaElement).value.trim();

    let valid = true;
    if (nameVal.length < 2) {
      setErr("biz-name", "Ismingizni kiriting.");
      valid = false;
    } else setErr("biz-name", "");

    if (companyVal.length < 2) {
      setErr("biz-company", "Kompaniya yoki loyiha nomini kiriting.");
      valid = false;
    } else setErr("biz-company", "");

    if (!isValidPhone(phoneVal)) {
      setErr("biz-phone", "To‘g‘ri telefon raqamini kiriting.");
      valid = false;
    } else setErr("biz-phone", "");

    if (!valid) return;

    const ticket = `KV-${Math.floor(1000 + Math.random() * 8999)}`;
    card.innerHTML = `
      <div class="form-confirmation" role="status">
        <h3>Arizangiz qabul qilindi (#${ticket})</h3>
        <p>Rahmat, <strong>${escapeHtml(nameVal)}</strong> (<strong>${escapeHtml(companyVal)}</strong>). Mutaxassisimiz <strong>${escapeHtml(phoneVal)}</strong> raqamiga <strong>${escapeHtml(serviceVal)}</strong> bo‘yicha 2 ish soati ichida qo‘ng‘iroq qiladi.</p>
        ${noteVal ? `<p style="margin-top:10px;font-size:13.5px;">Izoh: ${escapeHtml(noteVal)}</p>` : ""}
        <button type="button" class="btn btn-secondary btn-sm" id="biz-reset-btn" style="margin-top:20px;">Yangi ariza yuborish</button>
      </div>
    `;
    showToast(`Ariza #${ticket} yuborildi`);

    document.getElementById("biz-reset-btn")?.addEventListener("click", () => {
      window.location.hash = "ariza";
      window.location.reload();
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initSharedChrome();
  initServiceQuickSelect();
  initLeadForm();
});
