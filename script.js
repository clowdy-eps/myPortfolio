const items = document.querySelectorAll(".reveal");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (reduceMotion || !("IntersectionObserver" in window)) {
  items.forEach((item) => item.classList.add("is-visible"));
} else {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8%", threshold: 0.12 },
  );

  items.forEach((item) => observer.observe(item));
}

async function copyEmail(email) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(email);
      return;
    } catch {
      // Some browser contexts only support copying a selection.
    }
  }

  const activeElement = document.activeElement;
  const buffer = document.createElement("textarea");
  buffer.className = "copy-buffer";
  buffer.value = email;
  buffer.readOnly = true;
  buffer.tabIndex = -1;
  document.body.append(buffer);

  try {
    buffer.select();
    if (!document.execCommand("copy")) {
      throw new Error("Copy failed");
    }
  } finally {
    buffer.remove();
    activeElement?.focus({ preventScroll: true });
  }
}

const copyStatus = document.querySelector(".copy-status");
let copyStatusTimer;

document.querySelectorAll("[data-copy-email]").forEach((button) => {
  const email = button.dataset.copyEmail;

  button.addEventListener("click", async () => {
    try {
      await copyEmail(email);
      copyStatus.textContent = `Скопировано: ${email}`;
    } catch {
      copyStatus.textContent = `Не удалось скопировать адрес ${email}`;
    }

    window.clearTimeout(copyStatusTimer);
    copyStatusTimer = window.setTimeout(() => {
      copyStatus.textContent = "";
    }, 2600);
  });
});

const moscowClock = document.querySelector("[data-moscow-clock]");

if (moscowClock) {
  const moscowTime = new Intl.DateTimeFormat("ru-RU", {
    timeZone: "Europe/Moscow",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  function updateMoscowClock() {
    const now = new Date();
    moscowClock.textContent = moscowTime.format(now);
    window.setTimeout(updateMoscowClock, 60_000 - (now.getTime() % 60_000));
  }

  updateMoscowClock();
  moscowClock.hidden = false;
}

// Preserve role-specific navigation on the shared project pages.
(() => {
  const role = new URLSearchParams(location.search).get("portfolio");
  const variants = {
    pm: ["product-manager.html", "1iyvVlPozXvGdg1fE1QMFB0Fxxr6Febkw", ["from-heart.html"]],
    pd: ["product-design.html", "1Vuz5AizE2mV4F5UbtOLnvQoCdmqNi2Xj", ["alter-band.html","from-heart.html","travelog.html","tolko-etiketka.html"]],
    web: ["web-design.html", "18ujeqUo4e84SF0ibONxgIOPhsQozOuoa", ["tolko-etiketka.html","micropark.html","alter-band.html","radiohead.html"]],
    brand: ["communication-design.html", "1qIqzD-qQlO5BRBt1TD0yl87nQsgEUKhC", ["micropark-identity.html","from-heart.html"]]
  };
  if (!Object.hasOwn(variants, role)) return;
  const [home, cvId, cases] = variants[role];
  document.body.classList.add("role-context");
  document.querySelectorAll(".role-versions a").forEach(a => {
    if (a.getAttribute("href") === home) a.setAttribute("aria-current", "true");
  });
  const current = location.pathname.split("/").pop();
  document.querySelectorAll('a[href="index.html"]:not(.role-versions a), a[href="index.html#projects"]').forEach(a => {
    a.setAttribute("href", home);
  });
  document.querySelectorAll('a[href^="https://drive.google.com/file/d/"]').forEach(a => {
    if (a.textContent.trim() === "CV") a.href = "https://drive.google.com/file/d/" + cvId + "/view";
  });
  const next = document.querySelector(".case-next__card");
  if (next) {
    const nextPage = (next.getAttribute("href") || "").split("?")[0];
    if (!cases.includes(nextPage) || nextPage === current) {
      next.hidden = true;
      next.style.display = "none";
      const title = document.querySelector(".case-next__header h2");
      if (title) title.textContent = "Портфолио";
    } else {
      next.setAttribute("href", nextPage + "?portfolio=" + role);
    }
  }
})();
