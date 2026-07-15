/**
 * R.A.S.H AI Investigation System — investigation.js
 * Vanilla JS, fully modular, no globals leaked outside this IIFE.
 */

(function investigationModule() {
  "use strict";

  /* ------------------------------------------------------------------
   * Config
   * ------------------------------------------------------------------ */

  var CONFIG = {
    typingSpeedMs: 35,
    lineDelayMs: 1000,
    nextPageUrl: "questions.html",
    fadeOutMs: 900,
    musicVolume: 0.5,
  };

  /**
   * Each entry is one line shown on its own (previous line is cleared first).
   * `progress` (0-100) optionally animates the scan bar on that line.
   * `progressLabel` optionally overrides the numeric label text.
   * `overflow: true` triggers the glitch / screen-shake overflow effect.
   */
  var SCRIPT_LINES = [
    { text: "🤖 R.A.S.H AI Investigation System v3.0" },
    { text: "Booting up...", progress: 5 },
    { text: "Loading Cuteness Recognition Engine...", progress: 12 },
    { text: "System Ready.", progress: 18 },
    { text: "Searching nearby for one special person...", progress: 24 },
    { text: "Face detected.", progress: 30 },
    { text: "Hmm..." },
    { text: "Aa Rashh nuvve kadha...? 👀" },
    { text: "Identity verification in progress...", progress: 38 },
    { text: "Smile scan starting...", progress: 44 },
    { text: "Analyzing..." },
    { text: "💖 Match Found!", progress: 50 },
    { text: "Adhe smile uu..." },
    { text: "Adhe dangerous smile uu... ❤️" },
    { text: "Proceeding to Mukku Scan...", progress: 58 },
    { text: "Analyzing..." },
    { text: "Yep..." },
    { text: "Adhe tiny cute mukkuu... 🤏🥹", progress: 66 },
    { text: "Eye Scan Starting...", progress: 72 },
    { text: "Scanning..." },
    { text: "Heart-melting eyes detected...", progress: 78 },
    { text: "Hair Scan...", progress: 84 },
    { text: "Soft..." },
    { text: "Beautiful..." },
    { text: "Perfect... 💖", progress: 90 },
    { text: "Cuteness Calculation Running...", progress: 96 },
    { text: "100%", progress: 100, progressLabel: "100%" },
    { text: "Calculating Final Score..." },
    { text: "..." },
    { text: "ERROR", overflow: true, progressLabel: "ERR" },
    { text: "System Overflow Detected." },
    { text: "Reason:" },
    { text: "Cuteness level exceeded maximum limit." },
    { text: "Recalculating..." },
    {
      text: "999999999999999999% Cute 💖",
      overflow: true,
      progressLabel: "999999999999999999%",
    },
    { text: "Identity Confirmed.", progress: 100, progressLabel: "100%" },
    { text: "━━━━━━━━━━━━━━━━━━" },
    { text: "Name : Rashh 🌸" },
    { text: "Status : World's Cutest Ammayi" },
    { text: "Smile : Currently Missing 🥺" },
    { text: "Reason : One fellow named Akash 😶" },
    { text: "━━━━━━━━━━━━━━━━━━" },
    { text: "New Mission Generated..." },
    { text: "Operation:" },
    { text: "Bring Back Rashh's Smile ❤️" },
    { text: "Mission Accepted." },
  ];

  /* ------------------------------------------------------------------
   * DOM references
   * ------------------------------------------------------------------ */

  var elText = document.getElementById("investigationText");
  var elProgressFill = document.getElementById("investigationProgressFill");
  var elProgressLabel = document.getElementById("investigationProgressLabel");
  var elContinueBtn = document.getElementById("investigationContinueBtn");
  var elStage = document.querySelector(".investigation-stage");
  var elBody = document.body;
  var canvas = document.getElementById("investigation-stars-canvas");
  var elBgMusic = document.getElementById("investigationBgMusic");

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ------------------------------------------------------------------
   * Utilities
   * ------------------------------------------------------------------ */

  function sleep(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  /**
   * Types a single line of text into the terminal, character by character.
   */
  function typeLine(text) {
    return new Promise(function (resolve) {
      elText.textContent = "";

      if (prefersReducedMotion) {
        elText.textContent = text;
        resolve();
        return;
      }

      var index = 0;

      function typeNextChar() {
        if (index < text.length) {
          elText.textContent += text.charAt(index);
          index += 1;
          window.setTimeout(typeNextChar, CONFIG.typingSpeedMs);
        } else {
          resolve();
        }
      }

      typeNextChar();
    });
  }

  /**
   * Updates the scan progress bar. Handles both normal fills and the
   * glitchy "overflow" state used for the system-overflow beat.
   */
  function updateProgress(entry) {
    var isOverflow = Boolean(entry.overflow);

    elProgressFill.classList.toggle(
      "investigation-progress-fill--overflow",
      isOverflow
    );
    elProgressLabel.classList.toggle(
      "investigation-progress-label--overflow",
      isOverflow
    );

    if (isOverflow) {
      triggerScreenShake();
      if (entry.progressLabel) {
        elProgressLabel.textContent = entry.progressLabel;
      }
      return;
    }

    if (typeof entry.progress === "number") {
      elProgressFill.style.width = entry.progress + "%";
    }

    if (entry.progressLabel) {
      elProgressLabel.textContent = entry.progressLabel;
    } else if (typeof entry.progress === "number") {
      elProgressLabel.textContent = entry.progress + "%";
    }
  }

  function triggerScreenShake() {
    if (prefersReducedMotion || !elStage) {
      return;
    }
    elStage.classList.remove("investigation-stage--shake");
    // Force reflow so the animation can restart if triggered twice.
    void elStage.offsetWidth;
    elStage.classList.add("investigation-stage--shake");
  }

  /**
   * Runs the full script sequentially: type, hold, clear, repeat.
   */
  function runScript() {
    var chain = Promise.resolve();

    SCRIPT_LINES.forEach(function (entry) {
      chain = chain.then(function () {
        updateProgress(entry);
        return typeLine(entry.text);
      });
      chain = chain.then(function () {
        return sleep(CONFIG.lineDelayMs);
      });
    });

    chain = chain.then(revealContinueButton);

    return chain;
  }

  function revealContinueButton() {
    elContinueBtn.classList.add("investigation-button--visible");
  }

  function handleContinueClick() {
    elBody.classList.add("investigation-page--fade-out");
    fadeOutMusic(CONFIG.fadeOutMs);
    window.setTimeout(function () {
      window.location.href = CONFIG.nextPageUrl;
    }, CONFIG.fadeOutMs);
  }

  /* ------------------------------------------------------------------
   * Background music
   * ------------------------------------------------------------------ */

  /**
   * Attempts autoplay; if the browser blocks it (very common for audio),
   * falls back to starting playback on the first user interaction.
   */
  function initBackgroundMusic() {
    if (!elBgMusic) {
      return;
    }

    elBgMusic.volume = CONFIG.musicVolume;

    var playPromise = elBgMusic.play();

    if (playPromise !== undefined) {
      playPromise.catch(function () {
        // Autoplay was blocked — wait for the first user gesture.
        var startOnInteraction = function () {
          elBgMusic.play();
          document.removeEventListener("click", startOnInteraction);
          document.removeEventListener("keydown", startOnInteraction);
          document.removeEventListener("touchstart", startOnInteraction);
        };
        document.addEventListener("click", startOnInteraction);
        document.addEventListener("keydown", startOnInteraction);
        document.addEventListener("touchstart", startOnInteraction);
      });
    }
  }

  /**
   * Smoothly fades the background music volume to 0 over `durationMs`,
   * used when transitioning away from the page.
   */
  function fadeOutMusic(durationMs) {
    if (!elBgMusic || elBgMusic.paused) {
      return;
    }

    var steps = 20;
    var stepTime = durationMs / steps;
    var startVolume = elBgMusic.volume;
    var stepAmount = startVolume / steps;
    var currentStep = 0;

    var fadeInterval = window.setInterval(function () {
      currentStep += 1;
      var newVolume = startVolume - stepAmount * currentStep;
      elBgMusic.volume = Math.max(newVolume, 0);

      if (currentStep >= steps) {
        window.clearInterval(fadeInterval);
        elBgMusic.pause();
      }
    }, stepTime);
  }

  /* ------------------------------------------------------------------
   * Ambient starfield (canvas, slow drifting particles)
   * ------------------------------------------------------------------ */

  function initStarfield() {
    if (!canvas || !canvas.getContext) {
      return;
    }

    var ctx = canvas.getContext("2d");
    var stars = [];
    var starCount = 90;
    var width = 0;
    var height = 0;
    var animationFrameId = null;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width;
      canvas.height = height;
    }

    function createStars() {
      stars = [];
      for (var i = 0; i < starCount; i += 1) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 1.4 + 0.3,
          speed: Math.random() * 0.15 + 0.03,
          drift: Math.random() * 0.3 - 0.15,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    }

    function draw(timestamp) {
      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < stars.length; i += 1) {
        var star = stars[i];
        var twinkle = 0.55 + 0.45 * Math.sin(timestamp * 0.001 + star.twinklePhase);

        ctx.beginPath();
        ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
        ctx.fillStyle = "rgba(230, 220, 255," + twinkle.toFixed(2) + ")";
        ctx.fill();

        star.y -= star.speed;
        star.x += star.drift * 0.05;

        if (star.y < -5) {
          star.y = height + 5;
          star.x = Math.random() * width;
        }
        if (star.x < -5) {
          star.x = width + 5;
        }
        if (star.x > width + 5) {
          star.x = -5;
        }
      }

      animationFrameId = window.requestAnimationFrame(draw);
    }

    resize();
    createStars();

    if (prefersReducedMotion) {
      draw(0);
    } else {
      animationFrameId = window.requestAnimationFrame(draw);
    }

    window.addEventListener("resize", function () {
      resize();
      createStars();
    });

    window.addEventListener("beforeunload", function () {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
      }
    });
  }

  /* ------------------------------------------------------------------
   * Init
   * ------------------------------------------------------------------ */

  function init() {
    initStarfield();
    initBackgroundMusic();
    elContinueBtn.addEventListener("click", handleContinueClick);
    runScript();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();