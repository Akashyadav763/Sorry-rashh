/**
 * For Rashh... — letter.js
 * Vanilla JS, modular, no globals leaked outside this IIFE.
 */

(function letterModule() {
  "use strict";

  /* ------------------------------------------------------------------
   * Config
   * ------------------------------------------------------------------ */

  var CONFIG = {
    typingSpeedMs: 32,
    lineGapMs: 260,
    paragraphGapMs: 900,
    postLetterPauseMs: 3000,
    nextPageUrl: "flower.html",
    fadeToBlackMs: 1000,
    petalIntervalMs: 1600,
    fireflyCount: 14,
    // NEW — continuous looping background music
    bgMusicVolume: 0.3,
    bgMusicFadeMs: 1800,
  };

  /**
   * The letter content. Each entry is a paragraph made of one or more
   * short lines, typed one after another with small pauses in between.
   */
const LETTER_PARAGRAPHS = [

[
"Oyyy Rashh...",
"Oka vishayam cheppali anukuntunna...",
"Ee maatalu text lo cheppali anipinchaledu.",
"Anduke...",
"Ee chinna website create chesa."
],

[
"Asala maniddaram...",
"Chaala rojula taruvata...",
"Malli maatladukunnam.",
"Adhi nijanga chaala happy moment.",
"Kaani...",
"Aa happiness ni nene spoil chesa."
],

[
"Asala ila enduku aindo...",
"Inka ardham avvatledhu.",
"Nijam cheppali ante...",
"Ninnu hurt cheyyadam...",
"Naa intention eppudu kaadhu Rashh.",
"Lekpothey idantha enduk chesta."
],

[
"Aa time lo...",
"Nenu konchem chiraku lo unna.",
"Kaani...",
"Adhi reason avvachu...",
"Excuse matram kaadhu."
],

[
"Sorry ani cheppadam easy.",
"Kaani...",
"Daani meaning chupinchadam kashtam.",
"Anduke maa rashh kosam...",
"Ee chinna website."
],

[
"Ninnu convince cheyyadaniki kaadhu.",
"Ninnu force cheyyadaniki kaadhu.",
"Oka smile teesukuravali ani...",
"Try chesa."
],

[
"Oka chinna confession... 🤭",
"Ippati nundi , No Love...",
"Only Pure Friendship...",
"Fresh Start?",
"New Rashh...",
"New Akash..."
],
[
"Back to frnds with pure innocence and pure intentions",
"No more conflicts",
"Onlyy happinesss...",
"Lets grow together rashhh!!!!."
],

[
"Btw...",
"Bale unnav rashh aa DP lo. 😂",
"Lalalalalalaaa...",
"😊❤️"
],
[
"Ika modaledamaaa...",
"Inka nundi maa rashhh ni chudoch ochh..... 😂",
"Yahoooooooo...malli happyy daysss beginss!!!",
"😊❤️"
]


];

const SIGNATURE = "- Akash ❤️";

  /* ------------------------------------------------------------------
   * DOM references
   * ------------------------------------------------------------------ */

  // NEW — continuous looping background music
  var elBgMusic = document.getElementById("letterBgMusic");

  var elEnvelopeScene = document.getElementById("letterEnvelopeScene");
  var elEnvelope = document.getElementById("letterEnvelope");
  var elEnvelopeFlap = document.getElementById("letterEnvelopeFlap");
  var elEnvelopeSeal = document.getElementById("letterEnvelopeSeal");
  var elEnvelopePaperPeek = document.getElementById("letterEnvelopePaperPeek");

  var elReadingScene = document.getElementById("letterReadingScene");
  var elPaper = document.getElementById("letterPaper");
  var elBody = document.getElementById("letterBody");

  var elEndingScene = document.getElementById("letterEndingScene");
  var elContinueBtn = document.getElementById("letterContinueBtn");

  var elPetalsLayer = document.getElementById("letterPetalsLayer");
  var elFirefliesLayer = document.getElementById("letterFirefliesLayer");
  var elFadeOverlay = document.getElementById("letterFadeOverlay");

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var hasOpened = false;

  /* ------------------------------------------------------------------
   * Utilities
   * ------------------------------------------------------------------ */

  function sleep(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  /**
   * Types `text` character-by-character into `lineEl`, keeping a single
   * blinking cursor element positioned right after the last typed character.
   */
  function typeLineInto(lineEl, text, cursorEl) {
    return new Promise(function (resolve) {
      lineEl.appendChild(cursorEl);

      if (prefersReducedMotion) {
        lineEl.insertBefore(document.createTextNode(text), cursorEl);
        resolve();
        return;
      }

      var index = 0;

      function tick() {
        if (index < text.length) {
          lineEl.insertBefore(document.createTextNode(text.charAt(index)), cursorEl);
          index += 1;
          autoScrollLetterBody();
          window.setTimeout(tick, CONFIG.typingSpeedMs);
        } else {
          resolve();
        }
      }

      tick();
    });
  }

  function autoScrollLetterBody() {
    elBody.scrollTop = elBody.scrollHeight;
  }

  /* ------------------------------------------------------------------
   * NEW — Background music
   *
   * Plays assets/letter.mp4 (an audio file) continuously and on loop
   * for the whole page. Playback is guarded so a missing/blocked file
   * never breaks anything else. Most browsers block audio with sound
   * from starting completely on its own, so this tries immediately on
   * load and, if that's blocked, falls back to starting on the very
   * first tap/click/keypress anywhere on the page.
   * ------------------------------------------------------------------ */

  var bgMusicUnlocked = false;

  function fadeAudioTo(audioEl, targetVolume, duration) {
    return new Promise(function (resolve) {
      if (!audioEl) {
        resolve();
        return;
      }
      var startVolume = audioEl.volume;
      var startTime = window.performance ? performance.now() : Date.now();

      function step() {
        var now = window.performance ? performance.now() : Date.now();
        var t = Math.min(1, (now - startTime) / duration);
        audioEl.volume = startVolume + (targetVolume - startVolume) * t;
        if (t < 1) {
          window.requestAnimationFrame(step);
        } else {
          if (targetVolume <= 0.001) {
            audioEl.pause();
          }
          resolve();
        }
      }

      window.requestAnimationFrame(step);
    });
  }

  function fadeInBgMusic() {
    if (!elBgMusic) {
      return;
    }
    fadeAudioTo(elBgMusic, CONFIG.bgMusicVolume, CONFIG.bgMusicFadeMs);
  }

  function unlockBgMusic() {
    if (bgMusicUnlocked || !elBgMusic) {
      return;
    }
    bgMusicUnlocked = true;

    var playAttempt = elBgMusic.play();
    if (playAttempt && typeof playAttempt.then === "function") {
      playAttempt.then(fadeInBgMusic).catch(function (err) {
        console.warn("[letter] background music did not start:", err);
      });
    } else {
      fadeInBgMusic();
    }

    document.removeEventListener("pointerdown", unlockBgMusic);
    document.removeEventListener("click", unlockBgMusic);
    document.removeEventListener("keydown", unlockBgMusic);
  }

  function initBgMusic() {
    if (!elBgMusic) {
      console.warn("[letter] background music element not found.");
      return;
    }

    elBgMusic.volume = 0;

    // Try to start immediately. Some browsers allow this (especially if
    // the site was visited before); most will reject it until a real
    // user gesture happens, which is what the listeners below catch.
    var playAttempt = elBgMusic.play();
    if (playAttempt && typeof playAttempt.then === "function") {
      playAttempt
        .then(function () {
          bgMusicUnlocked = true;
          fadeInBgMusic();
        })
        .catch(function () {
          document.addEventListener("pointerdown", unlockBgMusic, { once: true });
          document.addEventListener("click", unlockBgMusic, { once: true });
          document.addEventListener("keydown", unlockBgMusic, { once: true });
        });
    } else {
      document.addEventListener("pointerdown", unlockBgMusic, { once: true });
      document.addEventListener("click", unlockBgMusic, { once: true });
      document.addEventListener("keydown", unlockBgMusic, { once: true });
    }
  }

  /* ------------------------------------------------------------------
   * Envelope opening sequence
   * ------------------------------------------------------------------ */

  function handleEnvelopeActivate() {
    if (hasOpened) {
      return;
    }
    hasOpened = true;

    elEnvelope.removeEventListener("click", handleEnvelopeActivate);
    elEnvelope.removeEventListener("keydown", handleEnvelopeKeydown);

    playEnvelopeOpenSequence();
  }

  function handleEnvelopeKeydown(event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleEnvelopeActivate();
    }
  }

  function playEnvelopeOpenSequence() {
    // 1. Break the wax seal.
    elEnvelopeSeal.classList.add("letter-envelope-seal--breaking");

    sleep(350)
      .then(function () {
        // 2. Open the flap.
        elEnvelopeFlap.classList.add("letter-envelope-flap--open");
        return sleep(500);
      })
      .then(function () {
        // 3. Slide the paper out of the envelope.
        elEnvelopePaperPeek.classList.add("letter-envelope-paper-peek--sliding");
        return sleep(700);
      })
      .then(function () {
        // 4. Swap scenes: envelope fades away, the reading scene fades in.
        elEnvelopeScene.classList.add("letter-envelope-scene--leaving");
        return sleep(500);
      })
      .then(function () {
        elEnvelopeScene.hidden = true;
        elReadingScene.hidden = false;
        elReadingScene.classList.add("letter-reading-scene--visible");
        return sleep(150);
      })
      .then(function () {
        // 5. Unfold the paper.
        elPaper.classList.add("letter-paper--unfolded");
        return sleep(700);
      })
      .then(function () {
        return playLetter();
      })
      .then(function () {
        return sleep(CONFIG.postLetterPauseMs);
      })
      .then(playEndingSequence);
  }

  /* ------------------------------------------------------------------
   * Typewriter letter playback
   * ------------------------------------------------------------------ */

  function playLetter() {
    var chain = Promise.resolve();

    LETTER_PARAGRAPHS.forEach(function (lines) {
      chain = chain.then(function () {
        return playParagraph(lines);
      });
      chain = chain.then(function () {
        return sleep(CONFIG.paragraphGapMs);
      });
    });

    chain = chain.then(playSignature);

    return chain;
  }

  function playParagraph(lines) {
    var paragraphEl = document.createElement("p");
    paragraphEl.className = "letter-paragraph";
    elBody.appendChild(paragraphEl);
    autoScrollLetterBody();

    var chain = Promise.resolve();

    lines.forEach(function (lineText) {
      chain = chain.then(function () {
        var lineEl = document.createElement("span");
        lineEl.className = "letter-line";
        paragraphEl.appendChild(lineEl);

        var cursorEl = document.createElement("span");
        cursorEl.className = "letter-cursor";
        cursorEl.textContent = "|";

        return typeLineInto(lineEl, lineText, cursorEl).then(function () {
          cursorEl.remove();
          return sleep(CONFIG.lineGapMs);
        });
      });
    });

    return chain;
  }

  function playSignature() {
    var signatureEl = document.createElement("p");
    signatureEl.className = "letter-signature";
    elBody.appendChild(signatureEl);
    autoScrollLetterBody();

    var lineEl = document.createElement("span");
    lineEl.className = "letter-line";
    signatureEl.appendChild(lineEl);

    var cursorEl = document.createElement("span");
    cursorEl.className = "letter-cursor";
    cursorEl.textContent = "|";

    return typeLineInto(lineEl, SIGNATURE, cursorEl).then(function () {
      cursorEl.remove();
    });
  }

  /* ------------------------------------------------------------------
   * Ending sequence
   * ------------------------------------------------------------------ */

  function playEndingSequence() {
    elPaper.classList.remove("letter-paper--unfolded");
    elPaper.classList.add("letter-paper--folding");

    return sleep(900).then(function () {
      elReadingScene.hidden = true;
      elEndingScene.hidden = false;
      elEndingScene.classList.add("letter-ending-scene--visible");
      return sleep(600);
    }).then(function () {
      elContinueBtn.classList.add("letter-continue-button--visible");
    });
  }

  function handleContinueClick() {
    elFadeOverlay.classList.add("letter-fade-overlay--active");
    window.setTimeout(function () {
      window.location.href = CONFIG.nextPageUrl;
    }, CONFIG.fadeToBlackMs);
  }

  /* ------------------------------------------------------------------
   * Floating petals
   * ------------------------------------------------------------------ */

  function spawnPetal() {
    if (!elPetalsLayer) {
      return;
    }

    var petal = document.createElement("span");
    var symbols = ["🌸", "🌺", "🌷"];
    petal.className = "letter-petal";
    petal.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    petal.style.left = Math.random() * 92 + 4 + "%";
    petal.style.setProperty("--l-petal-drift", Math.random() * 80 - 40 + "px");
    petal.style.animationDuration = 7 + Math.random() * 4 + "s";
    petal.style.fontSize = 14 + Math.random() * 10 + "px";

    elPetalsLayer.appendChild(petal);

    window.setTimeout(function () {
      petal.remove();
    }, 12000);
  }

  function initPetals() {
    if (prefersReducedMotion) {
      return;
    }
    window.setInterval(spawnPetal, CONFIG.petalIntervalMs);
  }

  /* ------------------------------------------------------------------
   * Fireflies
   * ------------------------------------------------------------------ */

  function initFireflies() {
    if (!elFirefliesLayer || prefersReducedMotion) {
      return;
    }

    for (var i = 0; i < CONFIG.fireflyCount; i += 1) {
      var firefly = document.createElement("span");
      firefly.className = "letter-firefly";
      firefly.style.left = Math.random() * 100 + "%";
      firefly.style.top = Math.random() * 100 + "%";
      firefly.style.animationDuration =
        6 + Math.random() * 5 + "s, " + (1.8 + Math.random() * 2.4) + "s";
      firefly.style.animationDelay = -(Math.random() * 6) + "s, " + -(Math.random() * 3) + "s";
      elFirefliesLayer.appendChild(firefly);
    }
  }

  /* ------------------------------------------------------------------
   * Init
   * ------------------------------------------------------------------ */

  function init() {
    initPetals();
    initFireflies();

    elEnvelope.addEventListener("click", handleEnvelopeActivate);
    elEnvelope.addEventListener("keydown", handleEnvelopeKeydown);
    elContinueBtn.addEventListener("click", handleContinueClick);

    // NEW — start the looping background music.
    initBgMusic();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();