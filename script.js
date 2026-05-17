// Core page interactions: loading state, navigation, animation triggers, and small UI widgets.
const loader = document.getElementById("loader");
const siteHeader = document.getElementById("siteHeader");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const heroMedia = document.getElementById("heroMedia");
const backToTop = document.getElementById("backToTop");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

document.body.classList.add("is-loading");

window.addEventListener("load", () => {
  const loaderDelay = reduceMotion ? 100 : 1350;

  window.setTimeout(() => {
    loader.classList.add("is-hidden");
    document.body.classList.remove("is-loading");
  }, loaderDelay);
});

function updateHeaderState() {
  const hasScrolled = window.scrollY > 24;

  siteHeader.classList.toggle("is-scrolled", hasScrolled);
  backToTop.classList.toggle("is-visible", window.scrollY > 520);

  if (heroMedia && !reduceMotion) {
    heroMedia.style.setProperty("--parallax-offset", String(window.scrollY));
  }
}

window.addEventListener("scroll", updateHeaderState, { passive: true });
updateHeaderState();

menuToggle.addEventListener("click", () => {
  const isOpen = menuToggle.classList.toggle("is-open");

  navLinks.classList.toggle("is-open", isOpen);
  siteHeader.classList.toggle("menu-open", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Menüyü kapat" : "Menüyü aç");
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuToggle.classList.remove("is-open");
    navLinks.classList.remove("is-open");
    siteHeader.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Menüyü aç");
  });
});

backToTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
});

// Reveal elements only when they enter the viewport to keep the first paint light.
const revealElements = document.querySelectorAll(".reveal");

if ("IntersectionObserver" in window && !reduceMotion) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.18 });

  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add("is-visible"));
}

// Animated counters run once when the statistics section becomes visible.
const counters = document.querySelectorAll(".counter");

function animateCounter(counter) {
  const target = Number(counter.dataset.target);
  const suffix = counter.dataset.suffix || "";
  const duration = 1400;
  const startTime = performance.now();

  function tick(now) {
    const progress = Math.min((now - startTime) / duration, 1);
    const easedProgress = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * easedProgress);

    counter.textContent = `${value}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}

if ("IntersectionObserver" in window && !reduceMotion) {
  const counterObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.5 });

  counters.forEach((counter) => counterObserver.observe(counter));
} else {
  counters.forEach((counter) => {
    counter.textContent = `${counter.dataset.target}${counter.dataset.suffix || ""}`;
  });
}

// Gallery lightbox keeps the masonry layout simple while adding a premium inspection mode.
const lightbox = document.getElementById("lightbox");
const lightboxImage = document.getElementById("lightboxImage");
const lightboxCaption = document.getElementById("lightboxCaption");
const lightboxClose = document.getElementById("lightboxClose");
let previousFocus = null;

function openLightbox(item) {
  previousFocus = document.activeElement;
  lightboxImage.src = item.dataset.full;
  lightboxImage.alt = item.querySelector("img").alt;
  lightboxCaption.textContent = item.dataset.caption;
  lightbox.hidden = false;
  document.body.classList.add("is-loading");
  lightboxClose.focus();
}

function closeLightbox() {
  lightbox.hidden = true;
  lightboxImage.src = "";
  document.body.classList.remove("is-loading");

  if (previousFocus) {
    previousFocus.focus();
  }
}

document.querySelectorAll(".gallery-item").forEach((item) => {
  item.addEventListener("click", () => openLightbox(item));
});

lightboxClose.addEventListener("click", closeLightbox);
lightbox.addEventListener("click", (event) => {
  if (event.target === lightbox) {
    closeLightbox();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !lightbox.hidden) {
    closeLightbox();
  }
});

// Testimonial slider with generated dots and pause-on-hover behavior.
const testimonialTrack = document.getElementById("testimonialTrack");
const testimonialSlider = document.getElementById("testimonialSlider");
const sliderDots = document.getElementById("sliderDots");
const testimonials = Array.from(testimonialTrack.children);
let testimonialIndex = 0;
let testimonialTimer = null;

function updateTestimonials(index) {
  testimonialIndex = (index + testimonials.length) % testimonials.length;
  testimonialTrack.style.transform = `translateX(-${testimonialIndex * 100}%)`;

  sliderDots.querySelectorAll("button").forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === testimonialIndex);
    dot.setAttribute("aria-selected", String(dotIndex === testimonialIndex));
  });
}

function startTestimonials() {
  if (reduceMotion) return;

  stopTestimonials();
  testimonialTimer = window.setInterval(() => {
    updateTestimonials(testimonialIndex + 1);
  }, 4600);
}

function stopTestimonials() {
  if (testimonialTimer) {
    window.clearInterval(testimonialTimer);
    testimonialTimer = null;
  }
}

testimonials.forEach((_, index) => {
  const dot = document.createElement("button");

  dot.type = "button";
  dot.setAttribute("aria-label", `${index + 1}. yorumu göster`);
  dot.addEventListener("click", () => {
    updateTestimonials(index);
    startTestimonials();
  });
  sliderDots.appendChild(dot);
});

testimonialSlider.addEventListener("mouseenter", stopTestimonials);
testimonialSlider.addEventListener("mouseleave", startTestimonials);
updateTestimonials(0);
startTestimonials();

// FAQ panels use dynamic heights, so the accordion stays smooth with responsive text wrapping.
document.querySelectorAll(".faq-item").forEach((item) => {
  const button = item.querySelector("button");
  const panel = item.querySelector(".faq-panel");

  function setPanelState(isOpen) {
    button.setAttribute("aria-expanded", String(isOpen));
    panel.style.maxHeight = isOpen ? `${panel.scrollHeight}px` : "0";
  }

  setPanelState(button.getAttribute("aria-expanded") === "true");

  button.addEventListener("click", () => {
    const willOpen = button.getAttribute("aria-expanded") !== "true";
    setPanelState(willOpen);
  });

  window.addEventListener("resize", () => {
    if (button.getAttribute("aria-expanded") === "true") {
      panel.style.maxHeight = `${panel.scrollHeight}px`;
    }
  });
});

// Static GitHub Pages form feedback; no backend is required for the showcase.
document.getElementById("contactForm").addEventListener("submit", (event) => {
  event.preventDefault();
  event.currentTarget.reset();
  document.getElementById("formStatus").textContent = "Teşekkürler, mesajınız örnek plana eklendi.";
});
