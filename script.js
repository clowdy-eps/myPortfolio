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
