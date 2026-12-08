(() => {
  const body = document.body;
  const themeButton = document.getElementById("theme-toggle");
  const menuButton = document.getElementById("menu-toggle");
  const nav = document.getElementById("main-nav");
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

  const videoInput = document.getElementById("video-file");
  const creativeVideo = document.getElementById("creative-video");
  const videoShell = document.getElementById("process-video-shell");
  const videoPlayButton = document.getElementById("video-play-button");
  const videoStatus = document.getElementById("video-file-status");
  let activeVideoUrl = null;

  const chooseVideo = () => videoInput?.click();
  videoPlayButton?.addEventListener("click", () => {
    if (creativeVideo?.dataset.ready === "true") {
      if (creativeVideo.paused) {
        creativeVideo.play().catch(() => {
          if (videoStatus) videoStatus.textContent = "Use the video controls to start playback.";
        });
      } else {
        creativeVideo.pause();
      }
      return;
    }
    chooseVideo();
  });

  videoInput?.addEventListener("change", () => {
    const file = videoInput.files?.[0];
    if (!file || !creativeVideo || !videoShell) return;
    if (file.type && !file.type.startsWith("video/")) {
      if (videoStatus) videoStatus.textContent = "Choose a video file to preview your montage.";
      videoInput.value = "";
      return;
    }
    if (activeVideoUrl) URL.revokeObjectURL(activeVideoUrl);
    activeVideoUrl = URL.createObjectURL(file);
    creativeVideo.src = activeVideoUrl;
    creativeVideo.controls = true;
    creativeVideo.dataset.ready = "true";
    videoShell.classList.add("has-video");
    if (videoStatus) videoStatus.textContent = "Loaded: " + file.name + " · This file stays on your device.";
    creativeVideo.load();
    creativeVideo.play().catch(() => {
      if (videoStatus) videoStatus.textContent = "Your video is ready. Press play in the video controls to start.";
    });
  });

  creativeVideo?.addEventListener("error", () => {
    if (videoStatus) videoStatus.textContent = "This video could not be played. Choose another video file.";
  });
  window.addEventListener("pagehide", () => {
    if (activeVideoUrl) URL.revokeObjectURL(activeVideoUrl);
  });

})();