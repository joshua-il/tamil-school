// Conditional Popover API polyfill only when native support is missing
if (!Object.hasOwn(HTMLElement.prototype, "popover")) {
  import("https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js");
}

function initResponsiveNavbar() {
  const header = document.getElementById("site-header");
  const inner = header?.querySelector(".header-inner");
  const menu = document.getElementById("site-menu");
  const dropdowns = [...document.querySelectorAll(".nav-dropdown")];
  if (!header || !inner || !menu) return;

  const supportsAnchorPos = CSS.supports("position-area", "block-end");
  const hoverCapable = () => matchMedia("(hover: hover)").matches;
  let lastWidth = header.clientWidth;
  let isWide = false;

  const positionSubmenuFallback = (trigger, submenu) => {
    if (supportsAnchorPos) return;
    const rect = trigger.getBoundingClientRect();
    const menuRect = submenu.getBoundingClientRect();
    let top = rect.bottom + 8;
    if (top + menuRect.height > window.innerHeight - 12) {
      top = Math.max(12, rect.top - menuRect.height - 8);
    }
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - menuRect.width - 12));
    submenu.style.top = `${top}px`;
    submenu.style.left = `${left}px`;
  };

  const syncLayout = (forceMeasure = false) => {
    const currentWidth = header.clientWidth;
    if (!forceMeasure && !isWide && currentWidth <= lastWidth) {
      lastWidth = currentWidth;
      return;
    }
    lastWidth = currentWidth;

    const wasMenuOpen = !isWide && menu.matches(":popover-open");
    header.classList.add("is-measuring");
    header.classList.add("is-wide");

    dropdowns.forEach((item) => {
      const submenu = item.querySelector(".dropdown-list");
      const trigger = item.querySelector(".dropdown-trigger");
      if (!submenu || !trigger) return;
      submenu.setAttribute("popover", "auto");
      submenu.hidden = false;
      trigger.setAttribute("aria-expanded", "false");
    });

    const fitsInline = inner.scrollWidth <= inner.clientWidth;
    isWide = fitsInline;
    header.classList.toggle("is-wide", fitsInline);

    if (fitsInline) {
      menu.removeAttribute("popover");
      menu.hidden = false;
    } else {
      menu.setAttribute("popover", "auto");
      dropdowns.forEach((item) => {
        const submenu = item.querySelector(".dropdown-list");
        const trigger = item.querySelector(".dropdown-trigger");
        if (!submenu || !trigger) return;
        submenu.removeAttribute("popover");
        submenu.hidden = true;
        trigger.setAttribute("aria-expanded", "false");
      });
      if (wasMenuOpen && typeof menu.showPopover === "function") {
        menu.showPopover();
      }
    }

    requestAnimationFrame(() => {
      header.classList.remove("is-measuring");
    });
  };

  dropdowns.forEach((item) => {
    const trigger = item.querySelector(".dropdown-trigger");
    const submenu = item.querySelector(".dropdown-list");
    if (!trigger || !submenu) return;

    let previewed = false;

    submenu.addEventListener("toggle", (event) => {
      if (!isWide) return;
      const open = event.newState === "open";
      trigger.setAttribute("aria-expanded", String(open));
      if (open) {
        positionSubmenuFallback(trigger, submenu);
      } else {
        previewed = false;
      }
    });

    item.addEventListener("pointerenter", (event) => {
      if (!isWide || !hoverCapable() || event.pointerType === "touch") return;
      if (!submenu.matches(":popover-open") && typeof submenu.showPopover === "function") {
        previewed = true;
        submenu.showPopover({ source: trigger });
      }
    });

    item.addEventListener("pointerleave", (event) => {
      if (!isWide || event.pointerType === "touch") return;
      if (previewed && submenu.matches(":popover-open") && typeof submenu.hidePopover === "function") {
        submenu.hidePopover();
      }
      previewed = false;
    });

    item.addEventListener("focusout", (event) => {
      if (!isWide) return;
      if (event.relatedTarget && !item.contains(event.relatedTarget)) {
        if (submenu.matches(":popover-open") && typeof submenu.hidePopover === "function") {
          submenu.hidePopover();
        }
        previewed = false;
      }
    });

    trigger.addEventListener("click", (event) => {
      if (isWide) {
        if (previewed && submenu.matches(":popover-open")) {
          previewed = false;
          event.preventDefault();
        }
        return;
      }
      event.preventDefault();
      const willExpand = submenu.hidden;
      submenu.hidden = !willExpand;
      trigger.setAttribute("aria-expanded", String(willExpand));
    });

    submenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (isWide && submenu.matches(":popover-open") && typeof submenu.hidePopover === "function") {
          submenu.hidePopover();
        }
        if (!isWide && menu.matches(":popover-open") && typeof menu.hidePopover === "function") {
          menu.hidePopover();
        }
      });
    });
  });

  menu.querySelectorAll(":scope > li > a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!isWide && menu.matches(":popover-open") && typeof menu.hidePopover === "function") {
        menu.hidePopover();
      }
    });
  });

  const ro = new ResizeObserver(() => syncLayout(false));
  ro.observe(header);
  ro.observe(menu);

  if (document.fonts?.ready) {
    document.fonts.ready.then(() => syncLayout(true));
  }
  syncLayout(true);
}

function initCurriculumTabs() {
  const container = document.querySelector("[data-tabs]");
  if (!container) return;

  const tabs = [...container.querySelectorAll('[role="tab"]')];
  const panels = [...container.querySelectorAll('[role="tabpanel"]')];

  const activateTab = (targetTab, moveFocus = false) => {
    tabs.forEach((tab) => {
      const selected = tab === targetTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel.id !== targetTab.getAttribute("aria-controls");
    });

    if (moveFocus) {
      targetTab.focus();
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activateTab(tab, false));

    tab.addEventListener("keydown", (event) => {
      let nextIndex = null;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], true);
      }
    });
  });
}

function initEnrollmentDialog() {
  const dialog = document.getElementById("enroll-dialog");
  const form = document.getElementById("enroll-form");
  const status = document.getElementById("enroll-status");
  const cancelBtn = document.getElementById("enroll-cancel");
  const submitBtn = document.getElementById("enroll-submit");
  const menu = document.getElementById("site-menu");
  if (!dialog || !form || !status) return;

  const openButtons = document.querySelectorAll(".js-open-enroll");
  const fields = [...form.querySelectorAll("input[required], select[required]")];
  const touched = new WeakSet();

  const validateField = (field) => {
    const errorEl = document.getElementById(`${field.id}-err`);
    const valid = field.checkValidity();
    field.setAttribute("aria-invalid", String(!valid));
    if (errorEl) errorEl.hidden = valid;
    return valid;
  };

  fields.forEach((field) => {
    field.addEventListener("input", () => {
      touched.add(field);
      if (field.getAttribute("aria-invalid") === "true") {
        validateField(field);
      }
    });

    field.addEventListener("blur", () => {
      if (touched.has(field) || field.value.trim() !== "") {
        validateField(field);
      }
    });
  });

  openButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      if (menu?.matches(":popover-open") && typeof menu.hidePopover === "function") {
        menu.hidePopover();
      }
      status.hidden = true;
      status.textContent = "";
      dialog.showModal();
    });
  });

  cancelBtn?.addEventListener("click", () => dialog.close("cancel"));

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    let firstInvalid = null;

    fields.forEach((field) => {
      const valid = validateField(field);
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });

    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    const data = new FormData(form);
    const parentName = String(data.get("parentName") || "").trim();
    const studentName = String(data.get("studentName") || "").trim();

    if (submitBtn) submitBtn.disabled = true;
    status.textContent = `Thank you, ${parentName}. Your enrollment inquiry for ${studentName} has been recorded for our Hampton Roads admissions team.`;
    status.hidden = false;
    form.reset();
    fields.forEach((field) => field.removeAttribute("aria-invalid"));
    if (submitBtn) submitBtn.disabled = false;
  });
}

function initGalleryLightbox() {
  const dialog = document.getElementById("lightbox-dialog");
  const img = document.getElementById("lightbox-img");
  const caption = document.getElementById("lightbox-caption");
  const triggers = document.querySelectorAll("[data-lightbox-src]");
  if (!dialog || !img || !caption) return;

  triggers.forEach((trigger) => {
    trigger.addEventListener("click", () => {
      img.src = trigger.dataset.lightboxSrc || "";
      img.alt = trigger.dataset.lightboxAlt || "";
      caption.textContent = trigger.dataset.lightboxCaption || "";
      dialog.showModal();
    });
  });

  dialog.addEventListener("close", () => {
    img.src = "";
    img.alt = "";
  });
}

function initRevealAnimations() {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const targets = [...document.querySelectorAll(".reveal")];
  if (reduced || !("IntersectionObserver" in window) || targets.length === 0) return;

  document.documentElement.classList.add("js-reveal");
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: "0px 0px -32px 0px" }
  );

  targets.forEach((el) => observer.observe(el));
}

function initFooterYear() {
  const yearEl = document.getElementById("copyright-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

initResponsiveNavbar();
initCurriculumTabs();
initEnrollmentDialog();
initGalleryLightbox();
initRevealAnimations();
initFooterYear();
