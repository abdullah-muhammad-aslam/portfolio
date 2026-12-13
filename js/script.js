/* =========================================================
   Abdullah Muhammad Aslam — Portfolio
   Vanilla JavaScript (ES6)
   ========================================================= */

"use strict";

/* ---------------------------------------------------------
   FORM ENDPOINT
   FormSubmit's AJAX endpoint. It works on static hosts such
   as Vercel, because the message is sent from the browser.
   The address below is the inbox that receives the messages.
   An empty string shows the "form not connected" message.
   --------------------------------------------------------- */
const FORM_ENDPOINT = "https://formsubmit.co/ajax/officalabdullahdev@gmail.com";

/* ---------------------------------------------------------
   SITE CONFIG
   Fill a value only when the real link or file exists.
   An empty string keeps the "coming soon" placeholder.
   --------------------------------------------------------- */
const CONFIG = {
  links: {
    email: "officalabdullahdev@gmail.com",
    whatsapp: "923321745604", // 0332 174 5604 with country code, digits only
    linkedin: "https://www.linkedin.com/in/abdullah-muhammad-aslam1",
    github: "https://github.com/abdullah-muhammad-aslam",
    instagram: "https://www.instagram.com/officialabdullah.dev/",
    resume: "assets/resume/Abdullah_Resume.pdf"
  },
  images: {
    profile: "assets/images/photo.jpeg", // square portrait, cropped to 4:5
    projects: {
      1: "", // "assets/images/project-1.jpg"
      2: "",
      3: "",
      4: "",
      5: ""
    }
  },
  projects: {
    1: { live: "", repo: "", status: "" },
    2: { live: "", repo: "", status: "" },
    3: { live: "", repo: "", status: "" },
    4: { live: "", repo: "", status: "" },
    5: { live: "", repo: "", status: "" }
  }
};

const SOCIAL_LABELS = {
  linkedin: "LinkedIn",
  github: "GitHub",
  instagram: "Instagram",
  whatsapp: "WhatsApp",
  email: "Email"
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

/* ---------- Small helpers ---------- */
function getHeaderHeight() {
  const header = document.getElementById("site-header");
  return header ? header.offsetHeight : 64;
}

function isUsable(value) {
  return typeof value === "string" && value.trim() !== "";
}

/* ---------- Copyright year ---------- */
function initYear() {
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
}

/* ---------- Apply config to links, images and projects ---------- */
function buildHref(key, value) {
  if (key === "email") return "mailto:" + value;
  if (key === "whatsapp") return "https://wa.me/" + value.replace(/[^\d]/g, "");
  return value;
}

function initSocialLinks() {
  document.querySelectorAll("[data-link]").forEach(function (link) {
    const key = link.dataset.link;
    const value = CONFIG.links[key];
    if (!isUsable(value)) return;

    link.setAttribute("href", buildHref(key, value));
    link.classList.remove("is-disabled");
    link.removeAttribute("aria-disabled");

    const note = link.querySelector(".social-link__note, .link-quiet__note");
    if (note) note.remove();

    if (key === "resume") {
      link.setAttribute("download", "");
    } else if (/^https?:/i.test(value)) {
      link.setAttribute("target", "_blank");
      link.setAttribute("rel", "noopener noreferrer");
    }

    const sr = link.querySelector(".sr-only");
    if (sr && SOCIAL_LABELS[key]) {
      sr.textContent = SOCIAL_LABELS[key];
    }
  });
}

function initImages() {
  const profileImg = document.getElementById("profile-image");
  if (profileImg && isUsable(CONFIG.images.profile)) {
    profileImg.src = CONFIG.images.profile;
    profileImg.alt = "Portrait of Abdullah Muhammad Aslam";
  }

  document.querySelectorAll(".project__media img").forEach(function (img, index) {
    const src = CONFIG.images.projects[index + 1];
    if (isUsable(src)) {
      img.src = src;
    }
  });
}

function initProjects() {
  document.querySelectorAll("[data-project-link]").forEach(function (link) {
    const project = CONFIG.projects[link.dataset.projectLink];
    if (!project) return;

    const url = link.dataset.kind === "repo" ? project.repo : project.live;
    if (!isUsable(url)) return;

    link.setAttribute("href", url);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
    link.classList.remove("is-disabled");
    link.removeAttribute("aria-disabled");

    const note = link.querySelector(".project__note");
    if (note) note.remove();
  });

  document.querySelectorAll("[data-project-status]").forEach(function (el) {
    const project = CONFIG.projects[el.dataset.projectStatus];
    if (!project || !isUsable(project.status)) return;
    el.textContent = project.status;
    el.hidden = false;
  });
}

/* ---------- Smooth scrolling with header offset ---------- */
function scrollToTarget(target) {
  const top = target.getBoundingClientRect().top + window.pageYOffset - getHeaderHeight() - 8;
  window.scrollTo({
    top: Math.max(top, 0),
    behavior: prefersReducedMotion.matches ? "auto" : "smooth"
  });
}

function initSmoothScroll() {
  document.addEventListener("click", function (event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    const id = link.getAttribute("href").slice(1);
    const target = id ? document.getElementById(id) : null;
    if (!target) return;

    event.preventDefault();
    closeMenu(false);
    scrollToTarget(target);

    if (history.replaceState) {
      history.replaceState(null, "", "#" + id);
    }
  });
}

/* ---------- Mobile menu ---------- */
const menuButton = document.getElementById("nav-toggle");
const primaryNav = document.getElementById("primary-nav");
let lastFocused = null;

function getMenuFocusables() {
  if (!primaryNav) return [];
  return Array.prototype.slice.call(
    primaryNav.querySelectorAll('a[href], button:not([disabled])')
  );
}

function openMenu() {
  if (!primaryNav || !menuButton) return;
  lastFocused = menuButton;
  primaryNav.classList.add("is-open");
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", "Close menu");

  // Wait one frame so the opened panel is visible before it takes focus.
  window.requestAnimationFrame(function () {
    const focusables = getMenuFocusables();
    if (focusables.length) focusables[0].focus({ preventScroll: true });
  });
}

function closeMenu(returnFocus) {
  if (!primaryNav || !menuButton) return;
  if (!primaryNav.classList.contains("is-open")) return;

  primaryNav.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", "Open menu");

  if (returnFocus && lastFocused && typeof lastFocused.focus === "function") {
    lastFocused.focus();
  }
}

function initMenu() {
  if (!primaryNav || !menuButton) return;

  menuButton.addEventListener("click", function () {
    if (primaryNav.classList.contains("is-open")) {
      closeMenu(true);
    } else {
      openMenu();
    }
  });

  document.addEventListener("keydown", function (event) {
    if (!primaryNav.classList.contains("is-open")) return;

    if (event.key === "Escape") {
      event.preventDefault();
      closeMenu(true);
      return;
    }

    if (event.key !== "Tab") return;

    const focusables = getMenuFocusables().concat([menuButton]);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  window.addEventListener("resize", function () {
    if (window.innerWidth > 899) closeMenu(false);
  });
}

/* ---------- Active navigation link ---------- */
function initActiveNav() {
  const links = Array.prototype.slice.call(document.querySelectorAll(".primary-nav .nav-link"));
  if (!links.length || !("IntersectionObserver" in window)) return;

  const linkById = {};
  links.forEach(function (link) {
    linkById[link.getAttribute("href").slice(1)] = link;
  });

  const sections = Object.keys(linkById)
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);

  const observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (link) { link.removeAttribute("aria-current"); });
        const active = linkById[entry.target.id];
        if (active) active.setAttribute("aria-current", "true");
      });
    },
    { rootMargin: "-45% 0px -50% 0px", threshold: 0 }
  );

  sections.forEach(function (section) { observer.observe(section); });
}

/* ---------- One-time scroll reveal ---------- */
function initReveal() {
  const items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal]"));
  if (!items.length) return;

  if (!("IntersectionObserver" in window) || prefersReducedMotion.matches) return;

  document.documentElement.classList.add("js-reveal");

  const observer = new IntersectionObserver(
    function (entries, obs) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        obs.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
  );

  items.forEach(function (item) { observer.observe(item); });
}

/* ---------- Back to top ---------- */
function initBackToTop() {
  const button = document.getElementById("to-top");
  const hero = document.getElementById("home");
  if (!button || !hero) return;

  button.addEventListener("click", function () {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion.matches ? "auto" : "smooth"
    });
    const brand = document.querySelector(".brand");
    if (brand) brand.focus({ preventScroll: true });
  });

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        button.hidden = entry.isIntersecting;
      });
    });
    observer.observe(hero);
  } else {
    window.addEventListener("scroll", function () {
      button.hidden = window.pageYOffset < hero.offsetHeight;
    });
  }
}

/* ---------- Contact form ---------- */
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;
const FORM_FIELDS = ["name", "email", "subject", "message"];

function fieldValue(id) {
  const field = document.getElementById(id);
  return field ? field.value.trim() : "";
}

function validateForm() {
  const checks = [
    {
      id: "name",
      message: "Please enter your name (at least 2 characters).",
      valid: fieldValue("name").length >= 2
    },
    {
      id: "email",
      message: "Please enter a valid email address.",
      valid: EMAIL_PATTERN.test(fieldValue("email"))
    },
    {
      id: "subject",
      message: "Please enter a subject.",
      valid: fieldValue("subject").length > 0
    },
    {
      id: "message",
      message: "Please write a message of at least 10 characters.",
      valid: fieldValue("message").length >= 10
    }
  ];

  let firstInvalid = null;

  checks.forEach(function (check) {
    const field = document.getElementById(check.id);
    const error = document.getElementById(check.id + "-error");
    if (!field || !error) return;

    if (check.valid) {
      field.removeAttribute("aria-invalid");
      error.textContent = "";
    } else {
      field.setAttribute("aria-invalid", "true");
      error.textContent = check.message;
      if (!firstInvalid) firstInvalid = field;
    }
  });

  return firstInvalid;
}

function setFormStatus(message, type) {
  const status = document.getElementById("form-status");
  if (!status) return;
  status.textContent = message;
  status.classList.remove("form-status--success", "form-status--error");
  if (type) status.classList.add("form-status--" + type);
}

/* Add the email address to a failure message when it is known. */
function withEmailAddress(text) {
  const email = CONFIG.links.email;
  if (isUsable(email)) {
    return text + " Please email me at " + email + ".";
  }
  return text + " Please email me instead.";
}

function clearFieldErrors() {
  FORM_FIELDS.forEach(function (id) {
    const field = document.getElementById(id);
    const error = document.getElementById(id + "-error");
    if (field) field.removeAttribute("aria-invalid");
    if (error) error.textContent = "";
  });
}

/* The JSON body FormSubmit expects. */
function buildPayload() {
  const subject = fieldValue("subject");
  const honey = document.getElementById("_honey");

  return {
    name: fieldValue("name"),
    email: fieldValue("email"),
    subject: subject,
    message: fieldValue("message"),
    _subject: "Portfolio message: " + subject,
    _template: "table",
    _honey: honey ? honey.value : ""
  };
}

/* FormSubmit sends "success": "false" with an HTTP 200 status,
   so compare the string, never the truthiness of the field. */
function isConfirmedSuccess(response, data) {
  if (!response.ok || !data) return false;
  return data.success === true || data.success === "true";
}

/* A new form asks the owner to activate it by email. Nothing was sent. */
function needsActivation(data) {
  return !!data && typeof data.message === "string" && /activat/i.test(data.message);
}

function initForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  const submitButton = document.getElementById("form-submit");
  let isSending = false;

  FORM_FIELDS.forEach(function (id) {
    const field = document.getElementById(id);
    if (!field) return;

    field.addEventListener("blur", function () {
      const error = document.getElementById(id + "-error");
      if (!error || field.getAttribute("aria-invalid") !== "true") return;
      validateForm();
      const stillInvalid = field.getAttribute("aria-invalid") === "true";
      if (!stillInvalid) error.textContent = "";
    });

    field.addEventListener("input", function () {
      const error = document.getElementById(id + "-error");
      if (field.getAttribute("aria-invalid") === "true" && error) {
        field.removeAttribute("aria-invalid");
        error.textContent = "";
      }
    });
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    if (isSending) return;

    const firstInvalid = validateForm();
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    if (!isUsable(FORM_ENDPOINT)) {
      setFormStatus(withEmailAddress("The form isn't connected yet."), "error");
      return;
    }

    isSending = true;
    if (submitButton) {
      submitButton.disabled = true;
      submitButton.textContent = "Sending…";
    }
    setFormStatus("Sending your message…");

    try {
      const response = await fetch(FORM_ENDPOINT, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json"
        },
        body: JSON.stringify(buildPayload())
      });

      let data = null;
      try {
        data = await response.json();
      } catch (parseError) {
        data = null;
      }

      if (isConfirmedSuccess(response, data)) {
        form.reset();
        clearFieldErrors();
        setFormStatus("Your message was sent. Thank you — I will reply soon.", "success");
      } else if (needsActivation(data)) {
        setFormStatus(
          withEmailAddress("The form is not active yet, so your message was not sent."),
          "error"
        );
      } else {
        setFormStatus(
          withEmailAddress("The message could not be sent. Please try again."),
          "error"
        );
      }
    } catch (error) {
      setFormStatus(
        withEmailAddress("The message could not be sent. Please check your connection and try again."),
        "error"
      );
    } finally {
      isSending = false;
      if (submitButton) {
        submitButton.disabled = false;
        submitButton.textContent = "Send Message";
      }
    }
  });
}

/* ---------- Init ---------- */
function init() {
  const main = document.getElementById("main");
  if (main && !main.hasAttribute("tabindex")) {
    main.setAttribute("tabindex", "-1");
  }

  initYear();
  initSocialLinks();
  initImages();
  initProjects();
  initMenu();
  initSmoothScroll();
  initActiveNav();
  initReveal();
  initBackToTop();
  initForm();
}

document.addEventListener("DOMContentLoaded", init);
