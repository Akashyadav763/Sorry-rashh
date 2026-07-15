/**
 * Cute Verification — questions.js
 * Vanilla JS, modular, no globals leaked outside this IIFE.
 */

(function questionsModule() {
  "use strict";

  /* ------------------------------------------------------------------
   * Config
   * ------------------------------------------------------------------ */

  var CONFIG = {
    autoAdvanceMs: 1500,
    sequenceLineMs: 800,
    fadeTransitionMs: 350,
    nextPageUrl: "letter.html",
    fadeOutMs: 900,
    heartIntervalMs: 2200,
    musicVolume: 0.5,
    musicFadeStepMs: 50,
  };

  /* ------------------------------------------------------------------
   * Question data
   * ------------------------------------------------------------------ */

  var QUESTIONS = [
    {
      title: "Cute Verification",
      lines: [
        "Kopam lo kuda...",
        "Ee bhoomi meedha intha cute ga unde only creature...",
        "Nuvve kadha...? 🥺❤️",
      ],
      options: ["Obviously 😌", "Maybe 🤭", "Kaadhu 🙄"],
      response: ["System says:", "Correct Answer:", "Nuvve. ❤️"],
    },
    {
      title: "Smile Verification",
      lines: [
        "Oka doubt...",
        "Nee smile ki license undha...? 👀",
        "Leka permission lekunda hearts steal chesthundha...? ❤️😂",
      ],
      options: ["Licensed 😎", "Illegal 😌", "Secret 🤫"],
      response: ["Evidence already collected.", "Fine charged!!Hearts stolen successfully. ❤️"],
    },
    {
      title: "Mukku Investigation",
      lines: [
        "Ee chinna cute mukku...",
        "Factory setting aa...? 😂",
        "Leka Limited Edition aa...? 🌸",
      ],
      options: ["Factory Setting 😂", "Limited Edition ✨", "Secret 🤭"],
      response: ["Result:", "One of one.", "No duplicates found. 😂"],
    },
    {
      title: "Eye Examination",
      lines: [
        "Nee kallu...Normal eyes ey na",
        "...? 👀",
        "Leka Heart Stealing Machine aa...? ❤️",
      ],
      options: ["Normal", "Dangerous", "Classified"],
      response: ["Heart stealing confirmed. 😂"],
    },
    {
      title: "Smile Network Test",
      lines: [
        "Warning...",
        "Nuvvu navvithe...",
        "Network signal kuda weak aipothundanta...",
        "True aa...? 😂",
      ],
      options: ["True", "Very True", "Extremely True"],
      response: ["5G Lost.", "Reason:", "Rashh smiled. 😂"],
    },
    {
      title: "Cute Mystery",
      lines: [
        "One serious question...",
        "Intha cute ga undadam...",
        "Daily practice chesthava...? 😌",
      ],
      options: ["Daily", "Born Like This", "Secret"],
      response: ["Investigation says:", "Born Like This. ❤️"],
    },
    {
      title: "Attitude Check",
      lines: [
        "Konchem attitude undhi...",
        "Kaani...",
        "Cute kabatti forgive chesestham. 😂❤️",
        "Agree aa...?",
      ],
      options: ["Agree", "Strongly Agree", "Very Strongly Agree"],
      response: ["Agreement Accepted. 😌"],
    },
    {
      title: "Sweetness Test",
      lines: [
        "Oka small request Rashh... 🥺",
        "Old people tho ekkuva matladaku...",
        "Endukante...",
        "Nee sweetness ekkuva aipoyi...",
        "Vallaki sugar vachesthundemo... 🍬😂",
      ],
      options: ["Oops", "Sorry Tata", "Sweetness Can't Be Reduced"],
      response: ["Doctor's Advice:", "Sweetness level exceeds safe limit. 😂❤️"],
    },
    {
      title: "Complaint Box",
      lines: ["Akash meedha biggest complaint enti...? 🤨"],
      options: [
        "😤 Chala Kovvu",
        "😒 Nannu Full Irritate Chestadu",
        "🥺 Chala Overaction",
        "😂 Everything Above",
      ],
      // Q9 plays a short animated sequence instead of an instant response.
      sequence: [
        "Complaint Registered...",
        "Connecting...",
        "Sending complaint to Akash's Brain...",
        "ERROR",
        "Brain not responding.",
        "Possible Reason:",
        "Busy thinking about Rashh 24×7. 😂❤️",
      ],
    },
    {
      title: "Final Verification",
      lines: ["One last question...", "Ready aa...", "Konchem smile cheyyadaniki...? 😊🌸"],
      options: ["Already Smiling", "Trying My Best", "Maybe"],
      response: ["Mission Successful ❤️", "Smile Detected."],
    },
  ];

  /* ------------------------------------------------------------------
   * DOM references
   * ------------------------------------------------------------------ */

  var elBody = document.body;
  var elCard = document.getElementById("questionCard");
  var elEyebrow = document.getElementById("questionEyebrow");
  var elTitle = document.getElementById("questionTitle");
  var elText = document.getElementById("questionText");
  var elOptions = document.getElementById("questionOptions");
  var elResponse = document.getElementById("questionResponse");
  var elProgressFill = document.getElementById("questionProgressFill");
  var elProgressLabel = document.getElementById("questionProgressLabel");
  var elSuccessCard = document.getElementById("questionSuccessCard");
  var elChecklist = document.getElementById("questionChecklist");
  var elContinueBtn = document.getElementById("questionContinueBtn");
  var elHeartsLayer = document.getElementById("questionHeartsLayer");
  var elBgMusic = document.getElementById("questionBgMusic");
  var canvas = document.getElementById("question-stars-canvas");

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var currentIndex = 0;
  var totalQuestions = QUESTIONS.length;
  var musicStarted = false;

  /* ------------------------------------------------------------------
   * Utilities
   * ------------------------------------------------------------------ */

  function sleep(ms) {
    return new Promise(function (resolve) {
      window.setTimeout(resolve, ms);
    });
  }

  function clearElement(el) {
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }
  }

  /**
   * Creates a paragraph line with a staggered fade-in delay.
   */
  function createFadeLine(text, className, index) {
    var line = document.createElement("p");
    line.className = className;
    line.textContent = text;
    line.style.animationDelay = index * 0.12 + "s";
    return line;
  }

  /* ------------------------------------------------------------------
   * Background music
   * ------------------------------------------------------------------ */

  function startMusicOnce() {
    if (musicStarted || !elBgMusic) {
      return;
    }
    musicStarted = true;
    elBgMusic.volume = CONFIG.musicVolume;

    var playPromise = elBgMusic.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () {
        // Autoplay was blocked; allow a retry on the next interaction.
        musicStarted = false;
      });
    }
  }

  function fadeOutMusic(durationMs) {
    if (!elBgMusic || elBgMusic.paused) {
      return;
    }

    var steps = Math.max(1, Math.floor(durationMs / CONFIG.musicFadeStepMs));
    var stepAmount = elBgMusic.volume / steps;

    var fadeInterval = window.setInterval(function () {
      var nextVolume = elBgMusic.volume - stepAmount;
      if (nextVolume <= 0.02) {
        elBgMusic.volume = 0;
        elBgMusic.pause();
        window.clearInterval(fadeInterval);
      } else {
        elBgMusic.volume = nextVolume;
      }
    }, CONFIG.musicFadeStepMs);
  }

  /* ------------------------------------------------------------------
   * Progress
   * ------------------------------------------------------------------ */

  function updateProgress(index) {
    var current = index + 1;
    var percent = (current / totalQuestions) * 100;
    elProgressFill.style.width = percent + "%";
    elProgressLabel.textContent = "Question " + current + " of " + totalQuestions;
  }

  /* ------------------------------------------------------------------
   * Rendering a question
   * ------------------------------------------------------------------ */

  function renderQuestion(index) {
    var question = QUESTIONS[index];

    updateProgress(index);

    elEyebrow.textContent = "Case File #" + String(index + 1).padStart(2, "0");
    elTitle.textContent = question.title;

    clearElement(elText);
    question.lines.forEach(function (line, i) {
      elText.appendChild(createFadeLine(line, "question-text-line", i));
    });

    elResponse.hidden = true;
    clearElement(elResponse);

    clearElement(elOptions);
    elOptions.hidden = false;
    question.options.forEach(function (label) {
      elOptions.appendChild(createOptionButton(label, question));
    });
  }

  function createOptionButton(label, question) {
    var button = document.createElement("button");
    button.type = "button";
    button.className = "question-option";
    button.textContent = label;

    button.addEventListener("click", function (event) {
      spawnRipple(button, event);
      handleOptionSelected(button, question);
    });

    return button;
  }

  function spawnRipple(button, event) {
    if (prefersReducedMotion) {
      return;
    }

    var rect = button.getBoundingClientRect();
    var ripple = document.createElement("span");
    var size = Math.max(rect.width, rect.height);
    var x = (event.clientX || rect.left + rect.width / 2) - rect.left - size / 2;
    var y = (event.clientY || rect.top + rect.height / 2) - rect.top - size / 2;

    ripple.className = "question-option-ripple";
    ripple.style.width = size + "px";
    ripple.style.height = size + "px";
    ripple.style.left = x + "px";
    ripple.style.top = y + "px";

    button.appendChild(ripple);
    window.setTimeout(function () {
      ripple.remove();
    }, 650);
  }

  /* ------------------------------------------------------------------
   * Handling an answer
   * ------------------------------------------------------------------ */

  function handleOptionSelected(selectedButton, question) {
    startMusicOnce();

    var allButtons = elOptions.querySelectorAll(".question-option");
    allButtons.forEach(function (btn) {
      btn.classList.add("question-option--disabled");
    });
    selectedButton.classList.add("question-option--selected");

    if (question.sequence) {
      playSequence(question.sequence).then(advance);
    } else {
      showResponse(question.response).then(function () {
        return sleep(CONFIG.autoAdvanceMs);
      }).then(advance);
    }
  }

  function showResponse(lines) {
    return new Promise(function (resolve) {
      window.setTimeout(function () {
        elOptions.hidden = true;
        clearElement(elText);
        clearElement(elResponse);
        elResponse.hidden = false;

        lines.forEach(function (line, i) {
          elResponse.appendChild(createFadeLine(line, "question-response-line", i));
        });

        resolve();
      }, 250);
    });
  }

  /**
   * Plays the mini animated sequence used for the "Complaint Box" question:
   * lines appear one at a time, replacing the previous line.
   */
  function playSequence(lines) {
    return new Promise(function (resolve) {
      window.setTimeout(function () {
        elOptions.hidden = true;
        clearElement(elText);
        elResponse.hidden = false;

        var index = 0;

        function showNextLine() {
          clearElement(elResponse);
          var isDim = lines[index] === "Connecting..." || lines[index] === "Possible Reason:";
          var line = document.createElement("p");
          line.className = "question-response-line" + (isDim ? " question-response-line--dim" : "");
          line.textContent = lines[index];
          elResponse.appendChild(line);

          index += 1;
          if (index < lines.length) {
            window.setTimeout(showNextLine, CONFIG.sequenceLineMs);
          } else {
            window.setTimeout(resolve, CONFIG.autoAdvanceMs);
          }
        }

        showNextLine();
      }, 250);
    });
  }

  /* ------------------------------------------------------------------
   * Advancing between questions
   * ------------------------------------------------------------------ */

  function advance() {
    currentIndex += 1;

    if (currentIndex >= totalQuestions) {
      transitionToEnding();
      return;
    }

    transitionCard(function () {
      renderQuestion(currentIndex);
    });
  }

  function transitionCard(updateFn) {
    elCard.classList.add("question-card--transition");
    elCard.classList.remove("question-card--visible");

    window.setTimeout(function () {
      updateFn();
      // Force reflow so the visible class re-triggers the transition.
      void elCard.offsetWidth;
      elCard.classList.add("question-card--visible");
    }, CONFIG.fadeTransitionMs);
  }

  /* ------------------------------------------------------------------
   * Ending sequence
   * ------------------------------------------------------------------ */

  function transitionToEnding() {
    elCard.classList.add("question-card--transition");
    elCard.classList.remove("question-card--visible");

    window.setTimeout(function () {
      elCard.hidden = true;
      elSuccessCard.hidden = false;
      elSuccessCard.classList.add("question-success-card--visible");
      revealChecklist();
    }, CONFIG.fadeTransitionMs);
  }

  function revealChecklist() {
    var items = elChecklist.querySelectorAll(".question-checklist-item");
    items.forEach(function (item, i) {
      window.setTimeout(function () {
        item.classList.add("question-checklist-item--visible");
      }, i * 350);
    });

    window.setTimeout(function () {
      elContinueBtn.classList.add("question-continue-button--visible");
    }, items.length * 350 + 400);
  }

  /* ------------------------------------------------------------------
   * Leaving the page — smooth cinematic transition to the letter page
   * ------------------------------------------------------------------ */

  function handleContinueClick() {
    elContinueBtn.classList.add("question-continue-button--leaving");
    elSuccessCard.classList.add("question-success-card--leaving");

    fadeOutMusic(CONFIG.fadeOutMs);

    window.setTimeout(function () {
      elBody.classList.add("question-page--fade-out");
    }, 150);

    window.setTimeout(function () {
      window.location.href = CONFIG.nextPageUrl;
    }, CONFIG.fadeOutMs + 150);
  }

  /* ------------------------------------------------------------------
   * Floating hearts
   * ------------------------------------------------------------------ */

  function spawnHeart() {
    if (!elHeartsLayer) {
      return;
    }

    var heart = document.createElement("span");
    var symbols = ["💗", "💖", "❤️", "💕"];
    heart.className = "question-heart";
    heart.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    heart.style.left = Math.random() * 90 + 5 + "%";
    heart.style.setProperty("--q-heart-drift", Math.random() * 60 - 30 + "px");
    heart.style.animationDuration = 5 + Math.random() * 3 + "s";

    elHeartsLayer.appendChild(heart);

    window.setTimeout(function () {
      heart.remove();
    }, 9000);
  }

  function initHearts() {
    if (prefersReducedMotion) {
      return;
    }
    window.setInterval(spawnHeart, CONFIG.heartIntervalMs);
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

      window.requestAnimationFrame(draw);
    }

    resize();
    createStars();
    window.requestAnimationFrame(draw);

    window.addEventListener("resize", function () {
      resize();
      createStars();
    });
  }

  /* ------------------------------------------------------------------
   * Init
   * ------------------------------------------------------------------ */

  function init() {
    initStarfield();
    initHearts();
    renderQuestion(currentIndex);
    elCard.classList.add("question-card--visible");
    elContinueBtn.addEventListener("click", handleContinueClick);

    // Fallback: start music on the very first tap/click anywhere,
    // in case the browser blocks the option-click autoplay attempt.
    document.addEventListener("click", startMusicOnce, { once: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();