function animateCounter(el) {
  if (!el || el.dataset.animated === "true") return;
  el.dataset.animated = "true";

  const target = Number(el.dataset.target || 0);
  const suffix = el.dataset.suffix || "";
  const duration = 950;
  const start = performance.now();

  function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    el.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      el.textContent = `${target}${suffix}`;
    }
  }

  requestAnimationFrame(tick);
}

function setupScrollReveal() {
  const items = document.querySelectorAll(".reveal-item");

  if (!("IntersectionObserver" in window)) {
    items.forEach(item => {
      item.classList.add("is-visible");
      item.querySelectorAll(".counter").forEach(animateCounter);
    });
    return;
  }

  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          entry.target.querySelectorAll(".counter").forEach(animateCounter);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.14 }
  );

  items.forEach(item => observer.observe(item));
}

function toggleMobileNav() {
  const navLinks = document.getElementById("navLinks");
  if (navLinks) {
    navLinks.classList.toggle("open");
  }
}

function openHelpModal() {
  const modal = document.getElementById("helpModal");
  if (modal) {
    modal.classList.add("active");
  }
}

function closeHelpModal() {
  const modal = document.getElementById("helpModal");
  if (modal) {
    modal.classList.remove("active");
  }
}

function handleHelpBackdrop(event) {
  if (event.target && event.target.id === "helpModal") {
    closeHelpModal();
  }
}

document.addEventListener("DOMContentLoaded", () => {
  setupScrollReveal();
});

document.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    closeHelpModal();
    document.getElementById("navLinks")?.classList.remove("open");
  }
});