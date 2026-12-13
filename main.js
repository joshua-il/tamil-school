const hdr = document.getElementById("hdr");
const onScroll = () => {
  hdr?.classList.toggle("solid", window.scrollY > 40);
};
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

const drawer = document.getElementById("drawer");
const burger = document.getElementById("burger");
const closeBtn = document.getElementById("close");

const setDrawer = (open) => {
  if (!drawer || !burger) return;
  drawer.classList.toggle("open", open);
  drawer.setAttribute("aria-hidden", String(!open));
  burger.setAttribute("aria-expanded", String(open));
};

burger?.addEventListener("click", () => setDrawer(true));
closeBtn?.addEventListener("click", () => setDrawer(false));
drawer?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setDrawer(false));
});

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const els = document.querySelectorAll(".rv, .welcome .big, #wk, #fg");

const count = (el) => {
  const to = Number(el.dataset.to);
  const yr = el.dataset.y;
  const c = el.dataset.c;
  const s = el.dataset.s || "";
  if (reduce || Number.isNaN(to)) return;

  const start = performance.now();
  const from = yr ? 1800 : 0;
  const dur = 1800;

  const tick = (now) => {
    const k = Math.min(1, (now - start) / dur);
    const e = 1 - (1 - k) ** 3;
    const v = Math.round(from + (to - from) * e);
    el.textContent = (c ? v.toLocaleString("en-US") : String(v)) + s;
    if (k < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
};

const io = "IntersectionObserver" in window
  ? new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            if (entry.target.id === "fg") {
              entry.target.querySelectorAll(".n").forEach(count);
            }
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
    )
  : null;

if (io) {
  els.forEach((el) => io.observe(el));
} else {
  els.forEach((el) => el.classList.add("in"));
}

setTimeout(() => {
  document.querySelectorAll(".rv:not(.in)").forEach((el) => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      el.classList.add("in");
    }
  });
}, 2500);

const tabs = [...document.querySelectorAll("[role=tab]")];
const panes = [...document.querySelectorAll("[role=tabpanel]")];
const box = document.getElementById("tabs");
let cur = 0;
let timer = null;
const DUR = 7000;

const show = (index, userTriggered) => {
  cur = index;
  tabs.forEach((tab, j) => {
    const on = j === index;
    tab.setAttribute("aria-selected", String(on));
    tab.tabIndex = on ? 0 : -1;
    const bar = tab.querySelector(".bar i");
    if (bar) {
      bar.style.animation = "none";
      bar.offsetHeight;
      bar.style.animation = "";
    }
  });

  panes.forEach((pane, j) => {
    if (j === index) {
      pane.hidden = false;
      requestAnimationFrame(() => pane.classList.add("on"));
    } else {
      pane.classList.remove("on");
      setTimeout(() => {
        if (!pane.classList.contains("on")) {
          pane.hidden = true;
        }
      }, 600);
    }
  });

  if (userTriggered && box) {
    box.classList.add("paused");
    if (timer) {
      clearInterval(timer);
      timer = null;
    }
  }
};

tabs.forEach((tab, index) => {
  tab.addEventListener("click", () => show(index, true));
  tab.addEventListener("keydown", (event) => {
    const dir =
      event.key === "ArrowDown" || event.key === "ArrowRight"
        ? 1
        : event.key === "ArrowUp" || event.key === "ArrowLeft"
          ? -1
          : 0;
    if (dir !== 0) {
      event.preventDefault();
      const next = (cur + dir + tabs.length) % tabs.length;
      show(next, true);
      tabs[next].focus();
    }
  });
});

if (box) {
  if (!reduce) {
    box.style.setProperty("--dur", `${DUR / 1000}s`);
    timer = setInterval(() => show((cur + 1) % tabs.length, false), DUR);
  } else {
    box.classList.add("paused");
  }
}

const art = document.getElementById("art");
const hero = document.getElementById("hero");
const fls = art ? [...art.querySelectorAll(".fl")] : [];
const mark = document.getElementById("mark");

if (!reduce && hero && art && mark && window.matchMedia("(pointer:fine)").matches) {
  hero.addEventListener("mousemove", (event) => {
    const x = event.clientX / window.innerWidth - 0.5;
    const y = event.clientY / window.innerHeight - 0.5;
    fls.forEach((fl) => {
      const d = Number(fl.dataset.d);
      fl.style.translate = `${-x * d}px ${-y * d}px`;
    });
    mark.style.translate = `${x * 18}px ${y * 18}px`;
  });
}

const form = document.getElementById("f");
const msg = document.getElementById("msg");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (msg) {
    msg.textContent = "Thank you. This is a draft page, so the form is not connected yet and nothing was sent.";
  }
});
