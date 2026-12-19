(() => {
  const body = document.body;
  const themeButton = document.getElementById("theme-toggle");
  const menuButton = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
  const header = document.querySelector(".site-header");
  const year = document.getElementById("year");
  const dialog = document.getElementById("image-dialog");
  const dialogImage = document.getElementById("dialog-image");
  const dialogCaption = document.getElementById("dialog-caption");
  const dialogClose = document.getElementById("dialog-close");

  if (year) year.textContent = new Date().getFullYear();

  const readSetting = (key) => {
    try { return window.localStorage.getItem(key); }
    catch { return null; }
  };
  const saveSetting = (key, value) => {
    try { window.localStorage.setItem(key, value); }
    catch { /* Storage can be unavailable in private browsing. */ }
  };

  const savedTheme = readSetting("owen-portfolio-theme-v2");
  const savedAccent = readSetting("owen-portfolio-accent");
  if (savedTheme === "dark" || savedTheme === "light") body.dataset.theme = savedTheme;
  if (["blue", "purple", "orange", "green"].includes(savedAccent)) body.dataset.accent = savedAccent;

  const updateThemeLabel = () => {
    if (!themeButton) return;
    const dark = body.dataset.theme === "dark";
    themeButton.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    themeButton.title = dark ? "Switch to light mode" : "Switch to dark mode";
  };
  updateThemeLabel();

  themeButton?.addEventListener("click", () => {
    body.dataset.theme = body.dataset.theme === "dark" ? "light" : "dark";
    saveSetting("owen-portfolio-theme-v2", body.dataset.theme);
    updateThemeLabel();
  });

  const updateAccentState = () => {
    document.querySelectorAll("[data-accent-choice]").forEach((button) => {
      const active = button.dataset.accentChoice === body.dataset.accent;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
  };
  updateAccentState();
  document.querySelectorAll("[data-accent-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const accent = button.dataset.accentChoice;
      if (!["blue", "purple", "orange", "green"].includes(accent)) return;
      body.dataset.accent = accent;
      saveSetting("owen-portfolio-accent", accent);
      updateAccentState();
    });
  });

  const closeMenu = () => {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
    nav.classList.remove("is-open");
  };
  menuButton?.addEventListener("click", () => {
    const willOpen = menuButton.getAttribute("aria-expanded") !== "true";
    menuButton.setAttribute("aria-expanded", String(willOpen));
    menuButton.setAttribute("aria-label", willOpen ? "Close navigation" : "Open navigation");
    nav?.classList.toggle("is-open", willOpen);
  });
  nav?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));

  const updateHeader = () => {
    header?.classList.toggle("is-scrolled", window.scrollY > 24);
  };
  updateHeader();
  window.addEventListener("scroll", updateHeader, { passive: true });

  // Use lightweight real screenshots on phones; keep interactive embeds on larger screens.
  const projectFrames = document.querySelectorAll(".live-preview-frame iframe[data-src]");
  const mobileProjectImages = document.querySelectorAll(".mobile-project-image[data-mobile-src]");
  const projectPreviewBreakpoint = window.matchMedia("(min-width: 681px)");
  const updateProjectPreviews = () => {
    const useLiveEmbeds = projectPreviewBreakpoint.matches;
    projectFrames.forEach((frame) => {
      if (useLiveEmbeds && !frame.hasAttribute("src")) {
        frame.src = frame.dataset.src;
      } else if (!useLiveEmbeds && frame.hasAttribute("src")) {
        frame.removeAttribute("src");
      }
    });
    mobileProjectImages.forEach((img) => {
      if (!useLiveEmbeds && !img.hasAttribute("src")) {
        img.src = img.dataset.mobileSrc;
      } else if (useLiveEmbeds && img.hasAttribute("src")) {
        img.removeAttribute("src");
      }
    });
  };
  updateProjectPreviews();
  if (typeof projectPreviewBreakpoint.addEventListener === "function") {
    projectPreviewBreakpoint.addEventListener("change", updateProjectPreviews);
  } else {
    projectPreviewBreakpoint.addListener?.(updateProjectPreviews);
  }

  const heroVideo = document.querySelector(".hero-video");
  const heroWordmarkVideo = document.querySelector(".hero-video-wordmark");
  const heroWordmarkSource = heroWordmarkVideo?.querySelector("source[data-src]");
  const mobileHeroQuery = window.matchMedia("(max-width: 680px)");
  const syncWordmarkVideo = () => {
    if (!heroVideo || !heroWordmarkVideo || heroWordmarkVideo.readyState < 1) return;
    if (Math.abs(heroWordmarkVideo.currentTime - heroVideo.currentTime) > 0.18) {
      try { heroWordmarkVideo.currentTime = heroVideo.currentTime; } catch { /* Wait for metadata. */ }
    }
    if (heroVideo.paused) heroWordmarkVideo.pause();
    else if (heroWordmarkVideo.paused) heroWordmarkVideo.play().catch(() => {});
  };
  const updateWordmarkVideo = () => {
    if (!heroWordmarkVideo || !heroWordmarkSource) return;
    if (mobileHeroQuery.matches) {
      if (!heroWordmarkSource.getAttribute("src")) {
        heroWordmarkSource.src = heroWordmarkSource.dataset.src;
        heroWordmarkVideo.load();
      }
      syncWordmarkVideo();
      heroWordmarkVideo.play().catch(() => {});
    } else {
      heroWordmarkVideo.pause();
      heroWordmarkSource.removeAttribute("src");
      heroWordmarkVideo.load();
    }
  };
  updateWordmarkVideo();
  if (typeof mobileHeroQuery.addEventListener === "function") mobileHeroQuery.addEventListener("change", updateWordmarkVideo);
  else mobileHeroQuery.addListener?.(updateWordmarkVideo);
  heroVideo?.addEventListener("timeupdate", syncWordmarkVideo);
  heroWordmarkVideo?.addEventListener("loadedmetadata", syncWordmarkVideo);
  if (heroVideo && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    heroVideo.pause();
    heroWordmarkVideo?.pause();
  }
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.querySelectorAll(".image-trigger[data-image]").forEach((trigger) => {
    trigger.addEventListener("click", (event) => {
      if (!dialog || !dialogImage || typeof dialog.showModal !== "function") return;
      event.preventDefault();
      const source = trigger.dataset.image;
      if (!source) return;
      dialogImage.src = source;
      dialogImage.alt = trigger.querySelector("img")?.alt || trigger.dataset.caption || "Project image";
      if (dialogCaption) dialogCaption.textContent = trigger.dataset.caption || "Project preview";
      dialog.showModal();
    });
  });
  const closeDialog = () => {
    if (dialog?.open) dialog.close();
    if (dialogImage) dialogImage.removeAttribute("src");
  };
  dialogClose?.addEventListener("click", closeDialog);
  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog();
  });
  dialog?.addEventListener("close", () => {
    if (dialogImage) dialogImage.removeAttribute("src");
  });

  const revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const observer = new IntersectionObserver((entries, currentObserver) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealItems.forEach((item) => observer.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

})();