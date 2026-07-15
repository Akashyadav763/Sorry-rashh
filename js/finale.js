/* ===========================================================
   FINALE — One Last Thing...
   Modular vanilla JS. No dependencies.
   =========================================================== */

/** Small shared delay helper. */
function finaleWait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Tween a value 0 -> 1 over `duration` ms, calling onUpdate every frame. */
function finaleAnimateValue(duration, onUpdate) {
    return new Promise((resolve) => {
        const start = performance.now();
        const step = (now) => {
            const t = Math.min(1, (now - start) / duration);
            onUpdate(t);
            if (t < 1) {
                requestAnimationFrame(step);
            } else {
                resolve();
            }
        };
        requestAnimationFrame(step);
    });
}

// =============================================================
// FinaleStars — ambient twinkling starfield on a canvas
// =============================================================
class FinaleStars {
    constructor(canvasEl) {
        this.canvas = canvasEl;
        this.ctx = canvasEl.getContext('2d');
        this.stars = [];
        this.time = 0;
        this.alpha = 1;
        this.running = true;

        this.resize();
        window.addEventListener('resize', () => this.resize());

        requestAnimationFrame((ts) => this.loop(ts));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        const count = Math.round((window.innerWidth * window.innerHeight) / 9000);
        this.stars = Array.from({ length: count }, () => ({
            x: Math.random() * this.canvas.width,
            y: Math.random() * this.canvas.height,
            r: Math.random() * 1.5 + 0.3,
            phase: Math.random() * Math.PI * 2,
            speed: 0.4 + Math.random() * 1.4,
        }));
    }

    /** Smoothly fades the entire starfield out (used during the ending). */
    fadeOut(duration = 3200) {
        return finaleAnimateValue(duration, (t) => {
            this.alpha = 1 - t;
        });
    }

    loop(ts) {
        if (!this.running) return;
        this.time += 0.016;

        const ctx = this.ctx;
        const cw = this.canvas.width;
        const ch = this.canvas.height;
        ctx.clearRect(0, 0, cw, ch);

        if (this.alpha > 0.001) {
            ctx.save();
            ctx.globalAlpha = this.alpha;
            for (const s of this.stars) {
                const tw = 0.5 + 0.5 * Math.sin(this.time * s.speed + s.phase);
                ctx.fillStyle = `rgba(255,255,255,${0.2 + tw * 0.65})`;
                ctx.shadowBlur = 5;
                ctx.shadowColor = 'rgba(255,255,255,0.6)';
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        requestAnimationFrame((t2) => this.loop(t2));
    }
}

// =============================================================
// FinalePetals — soft floating petals, spawned continuously
// =============================================================
class FinalePetals {
    constructor(containerEl) {
        this.container = containerEl;
        this.spawning = true;
        this.intervalId = null;
        this.start();
    }

    start(rateMs = 650) {
        this.spawning = true;
        this.spawnLoop(rateMs);
    }

    spawnLoop(rateMs) {
        if (!this.spawning) return;
        this.spawnPetal();
        this.intervalId = setTimeout(() => this.spawnLoop(rateMs), rateMs);
    }

    spawnPetal() {
        const petal = document.createElement('div');
        petal.className = 'finale-petal';

        const startX = Math.random() * window.innerWidth;
        const drift = (Math.random() - 0.5) * 220;
        const duration = 9000 + Math.random() * 7000;
        const size = 8 + Math.random() * 8;

        petal.style.left = `${startX}px`;
        petal.style.width = `${size}px`;
        petal.style.height = `${size * 1.3}px`;
        petal.style.setProperty('--finale-petal-drift', `${drift}px`);
        petal.style.animationDuration = `${duration}ms`;

        petal.addEventListener('animationend', () => petal.remove());
        this.container.appendChild(petal);
    }

    /** Stops spawning new petals so the existing ones finish falling and the scene empties out. */
    stop() {
        this.spawning = false;
        if (this.intervalId) clearTimeout(this.intervalId);
    }

    /** A denser final flurry used for the "flowers slowly fall" ending beat. */
    burst(count = 26) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => this.spawnPetal(), i * 90);
        }
    }
}

// =============================================================
// FinaleTypewriter — fade + typewriter text sequencing
//
// Behavior: lines within a group are TYPED and then STAY on screen
// (stacked one under another). Nothing fades to blank between lines.
// The container is only cleared when a brand new group starts.
// =============================================================
class FinaleTypewriter {
    constructor(containerEl, scrollEl = null) {
        this.container = containerEl;
        // The nearest scrollable ancestor (the card). As lines stack up
        // and the card grows taller than its max-height, we scroll this
        // to keep the newest line (and anything after it) in view.
        this.scrollEl = scrollEl;
    }

    scrollToBottom() {
        if (this.scrollEl) {
            this.scrollEl.scrollTop = this.scrollEl.scrollHeight;
        }
    }

    /** Types a single line and appends it below whatever is already shown. */
    async typeLine(text, speed = 38) {
        const line = document.createElement('p');
        line.className = 'finale-line';
        this.container.appendChild(line);
        this.scrollToBottom();

        const chars = Array.from(text);
        for (let i = 0; i < chars.length; i++) {
            line.textContent += chars[i];
            await finaleWait(speed);
        }
        line.classList.add('finale-line--typed');
        this.scrollToBottom();
        return line;
    }

    /**
     * Types each line in `lines` one at a time. Every finished line
     * remains visible (stacked) instead of fading out. The container
     * is cleared once at the start of the group so the previous
     * group's text doesn't linger forever.
     */
    async playGroup(lines, { pause = 1500, speed = 38 } = {}) {
        this.container.innerHTML = '';
        for (const text of lines) {
            await this.typeLine(text, speed);
            await finaleWait(pause);
        }
        // Lines stay on screen — no fade-out, no clearing here.
    }
}

// =============================================================
// FinaleApp — orchestrates the entire page sequence
// =============================================================
class FinaleApp {
    constructor() {
        // DOM references — original scenes
        this.pageEl = document.getElementById('finalePage');
        this.flowerStageEl = document.getElementById('finaleFlowerStage');
        this.cardEl = document.getElementById('finaleCard');
        this.textEl = document.getElementById('finaleText');
        this.questionOneEl = document.getElementById('finaleQuestionOne');
        this.questionTwoEl = document.getElementById('finaleQuestionTwo');
        this.videoStageEl = document.getElementById('finaleVideoStage');
        this.videoEl = document.getElementById('finalVideo');
        this.endingEl = document.getElementById('finaleEnding');
        this.endingTextEl = document.getElementById('finaleEndingText');
        this.blackoutEl = document.getElementById('finaleBlackout');
        this.starsCanvas = document.getElementById('finaleStars');
        this.petalsContainer = document.getElementById('finalePetals');

        // DOM references — new scenes
        this.questionThreeEl = document.getElementById('finaleQuestionThree');

        this.celebrationEl = document.getElementById('finaleCelebration');
        this.confettiLayerEl = document.getElementById('finaleConfettiLayer');
        this.heartsLayerEl = document.getElementById('finaleHeartsLayer');

        this.loadingStageEl = document.getElementById('finaleLoadingStage');
        this.loadingLabelEl = document.getElementById('finaleLoadingLabel');
        this.loadingSpinnerEl = document.getElementById('finaleLoadingSpinner');
        this.progressTrackEl = document.getElementById('finaleProgressTrack');
        this.progressFillEl = document.getElementById('finaleProgressFill');
        this.progressPercentEl = document.getElementById('finaleProgressPercent');
        this.accessGrantedEl = document.getElementById('finaleAccessGranted');

        this.secretVideoStageEl = document.getElementById('finaleSecretVideoStage');
        this.secretVideoEl = document.getElementById('finaleSecretVideo');

        this.reactionVideoStageEl = document.getElementById('finaleReactionVideoStage');
        this.reactionVideoEl = document.getElementById('finaleReactionVideo');

        // NEW — one last complete video, played after every other video
        this.finalVideoStageEl = document.getElementById('finaleFinalVideoStage');
        this.finalVideoEl = document.getElementById('finaleFinalVideo');

        this.terminalStageEl = document.getElementById('finaleTerminalStage');
        this.terminalLinesEl = document.getElementById('finaleTerminalLines');
        this.crackOverlayEl = document.getElementById('finaleCrackOverlay');

        this.bgMusicEl = document.getElementById('finaleBgMusic');
        this.pianoMusicEl = document.getElementById('finalePianoMusic');
        this.endingMusicEl = document.getElementById('finaleEndingMusic');

        // Modules
        this.typewriter = new FinaleTypewriter(this.textEl, this.cardEl);
        this.stars = new FinaleStars(this.starsCanvas);
        this.petals = new FinalePetals(this.petalsContainer);

        // Some browsers (Safari in particular) only allow audio.play() to
        // succeed when it's called synchronously inside the raw gesture
        // event itself — not after an awaited promise resolves, even if
        // that's still "close" to the click. Listening at the document
        // level on the very first pointerdown/click/keydown anywhere on
        // the page is the most reliable way to catch that gesture as
        // early and as directly as possible.
        this.audioUnlocked = false;
        const unlockAudio = () => {
            if (this.audioUnlocked) return;
            this.audioUnlocked = true;
            this.playAudioFadeIn(this.bgMusicEl, 0.32, 1800);
            document.removeEventListener('pointerdown', unlockAudio);
            document.removeEventListener('click', unlockAudio);
            document.removeEventListener('keydown', unlockAudio);
        };
        document.addEventListener('pointerdown', unlockAudio, { once: true });
        document.addEventListener('click', unlockAudio, { once: true });
        document.addEventListener('keydown', unlockAudio, { once: true });

        this.run();
    }

    // ---------------------------------------------------------
    // Scene data — kept separate from playback logic (Open/Closed:
    // add new lines/questions here without touching the player code)
    // ---------------------------------------------------------
    static STORY_GROUPS = [
        ['One Final Message 🌸', 'Aa flower lane...', 'Nee smile ni kuda chudalaney...', 'Ee website create chesa rashh!.'],
        ['Nijamga...', 'Sorry Rashh.', '🥺'],
        ['Konchem...', 'Navvochu ga...', 'Please...', '😊'],
        ['Endukante...', 'Aa smile ey...', 'Naaku kavalsindhi.', 'Aa smile kosam emaina chesta❤️!'],
        ['Nuvvu navvithe...', 'Nenu kuda happy aipotaa.', 'Simple.'],
        ['Inni rojulu...', 'Ee website meedha pettina efforts...', 'Appude worth anipisthayi.', '😊'],
        ['Oka clarification...', 'Ee website create chesindhi...', 'Ninnu impress cheyyadaniki kaadhu.', '🤭'],
        ['Impress cheyyali ante...', 'Adi vere story. 😂', 'Princess treatment untadhi.', 'Appudu chuse efforts tho compare chesthe...', 'Ivi...', '1% kuda kaadhu.'],
        ['Ivi anni...', 'Oka smile kosam.', 'Anthe.', '❤️'],
    ];

    static AFTER_QUESTION_ONE = ['Hehe...', 'vachestadi lee...', 'Nen unna ga teppinchadaniki ❤️'];

    static AFTER_QUESTION_TWO = ['Parledhu...', 'Taggipotadi lee..', 'Actual ga kopam lo cute untav. Anduke kopam teppistunta🤭', '😊'];

    static THANK_YOU_GROUPS = [
        ['Thanks Rashh...', 'Ee website complete ga chusinanduku...', 'Chaala thanks.', '❤️'],
        ['Inkaa...', 'Smile ni...', ' ala maintain cheyyi rashh', 'Thats good enough', '😊🌸'],
    ];

    static SURPRISE_INTRO = ['😂', 'Wait waitt rashh...', 'One last surprise...', 'Akash reaction chuddama nee smile chusaka.......Lets gooo..'];

    static AFTER_VIDEO_GROUPS = [
        ['😂😂😂', 'Ippudu kuda navvakapothe...', 'Na daggara inka options ayipoyayi.', '🤭'],
    ];

    // New scene data ------------------------------------------------

    static SECRET_GROUP = [
        'One small secret...',
        'You never knew this... 🤫',
        'Whenever you walked into college...',
        'My eyes automatically searched for one person...',
        'You ❤️',
        'I never had enough courage to come and talk...',
        'So...',
        'I just used to steal a few innocent glances... 👀😂',
    ];

    static REACTION_INTRO = [
        'Oops...',
        '😂',
        'So now you know my biggest secret...',
        'But wait...',
        'Akash reaction chuddama ninnu chusaaaaka...',
    ];

    // NEW — short lead-in typed before the final video plays
    static FINAL_VIDEO_INTRO = [
        'One more thing...',
        'Before we end this...',
        '❤️',
    ];

    static FINAL_MESSAGE_GROUP = [
        'Thank you...',
        'For giving this little website your time.',
        'Maybe I made mistakes.',
        "Maybe I couldn't express everything perfectly.",
        'But every page...',
        'Every flower...',
        'Every animation...',
        'Every line...',
        'Was made with genuine intentions.',
        'I never wanted to force anything.',
        'I never wanted to change your decision.',
        'I only wanted to see one smile.',
        'If this website gave you even one genuine smile...',
        'Then my mission is complete.',
        'Thank you...',
        'For every memory.',
        'Keep smiling...',
        'Stay happy...',
        'And I genuinely wish you all the very best for everything ahead.',
        '❤️ — Akash',
    ];

    // ---------------------------------------------------------
    // Playback
    // ---------------------------------------------------------
    async run() {
        await this.playOpeningFlower();
        await this.playStory();
        await this.playQuestionOne();
        await this.playQuestionTwo();
        await this.playQuestionThree();
        await this.playCelebration();
        await this.playFunnySurprise();
        await this.playAfterVideo();
        await this.playSecretScene();
        await this.playReactionScene();
        await this.playFinalVideo();
        await this.playEnding();
    }

    async playOpeningFlower() {
        // Let the single flower fully bloom before anything else happens.
        await finaleWait(2400);
        this.flowerStageEl.classList.add('finale-flower-stage--hidden');
        this.cardEl.classList.add('finale-card--show');
        await finaleWait(800);
    }

    async playStory() {
        for (const group of FinaleApp.STORY_GROUPS) {
            await this.typewriter.playGroup(group);
        }
    }

    /** Generic reusable question runner — used for Question 1, 2 and 3. */
    askQuestion(sectionEl) {
        return new Promise((resolve) => {
            sectionEl.hidden = false;
            requestAnimationFrame(() => {
                sectionEl.classList.add('finale-choices--show');
                this.cardEl.scrollTop = this.cardEl.scrollHeight;
            });

            const buttons = Array.from(sectionEl.querySelectorAll('.finale-button'));
            buttons.forEach((btn) => {
                btn.addEventListener(
                    'click',
                    () => {
                        buttons.forEach((b) => { b.disabled = true; });
                        btn.classList.add('finale-button--selected');
                        resolve(btn.dataset.answer);
                    },
                    { once: true }
                );
            });
        });
    }

    async hideQuestion(sectionEl) {
        sectionEl.classList.add('finale-choices--fade-out');
        sectionEl.classList.remove('finale-choices--show');
        await finaleWait(700);
        sectionEl.hidden = true;
        sectionEl.classList.remove('finale-choices--fade-out');
    }

    async playQuestionOne() {
        await this.askQuestion(this.questionOneEl);
        await finaleWait(500);
        await this.hideQuestion(this.questionOneEl);
        await this.typewriter.playGroup(FinaleApp.AFTER_QUESTION_ONE);
    }

    async playQuestionTwo() {
        await this.askQuestion(this.questionTwoEl);
        await finaleWait(500);
        await this.hideQuestion(this.questionTwoEl);
        await this.typewriter.playGroup(FinaleApp.AFTER_QUESTION_TWO);
    }

    async playQuestionThree() {
        await this.askQuestion(this.questionThreeEl);
        await finaleWait(500);
        await this.hideQuestion(this.questionThreeEl);
    }

    async playThankYou() {
        for (const group of FinaleApp.THANK_YOU_GROUPS) {
            await this.typewriter.playGroup(group);
        }
    }

    async fadeToBlack(duration = 1600) {
        this.blackoutEl.classList.add('finale-blackout--show');
        await finaleWait(duration);
    }

    async fadeFromBlack(duration = 1600) {
        this.blackoutEl.classList.remove('finale-blackout--show');
        await finaleWait(duration);
    }

    // ---------------------------------------------------------
    // NEW — friendship celebration (confetti / hearts / sparkles)
    // ---------------------------------------------------------
    async playCelebration() {
        this.celebrationEl.hidden = false;
        requestAnimationFrame(() => this.celebrationEl.classList.add('finale-celebration--show'));

        this.spawnConfettiBurst(34);
        this.spawnHeartsBurst(14);
        this.spawnSparkles(10);

        await finaleWait(2600);

        this.celebrationEl.classList.remove('finale-celebration--show');
        await finaleWait(900);
        this.celebrationEl.hidden = true;
        this.confettiLayerEl.innerHTML = '';
        this.heartsLayerEl.innerHTML = '';
    }

    spawnConfettiBurst(count = 30) {
        const colors = ['var(--finale-pink)', 'var(--finale-purple)', 'var(--finale-gold)', 'var(--finale-pink-soft)', 'var(--finale-purple-soft)'];
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const piece = document.createElement('div');
                piece.className = 'finale-confetti-piece';
                const startX = Math.random() * window.innerWidth;
                const drift = (Math.random() - 0.5) * 260;
                const duration = 2600 + Math.random() * 1800;
                piece.style.left = `${startX}px`;
                piece.style.background = colors[Math.floor(Math.random() * colors.length)];
                piece.style.setProperty('--finale-confetti-drift', `${drift}px`);
                piece.style.animationDuration = `${duration}ms`;
                piece.addEventListener('animationend', () => piece.remove());
                this.confettiLayerEl.appendChild(piece);
            }, i * 40);
        }
    }

    spawnHeartsBurst(count = 14) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.className = 'finale-floating-heart';
                heart.textContent = '❤️';
                const startX = Math.random() * window.innerWidth;
                const drift = (Math.random() - 0.5) * 140;
                const duration = 2800 + Math.random() * 1600;
                heart.style.left = `${startX}px`;
                heart.style.setProperty('--finale-heart-drift', `${drift}px`);
                heart.style.animationDuration = `${duration}ms`;
                heart.addEventListener('animationend', () => heart.remove());
                this.heartsLayerEl.appendChild(heart);
            }, i * 90);
        }
    }

    spawnSparkles(count = 10) {
        for (let i = 0; i < count; i++) {
            setTimeout(() => {
                const sparkle = document.createElement('div');
                sparkle.className = 'finale-sparkle';
                sparkle.style.left = `${20 + Math.random() * 60}%`;
                sparkle.style.top = `${20 + Math.random() * 60}%`;
                sparkle.addEventListener('animationend', () => sparkle.remove());
                this.heartsLayerEl.appendChild(sparkle);
            }, i * 130);
        }
    }

    // ---------------------------------------------------------
    // NEW — reusable loading stage. Used, unmodified, both before
    // the funny video ("Loading Rashh Exclusive Content...") and
    // during the secret scene ("Recovering Precious Memories...").
    // ---------------------------------------------------------
    async playLoadingStage({ label, withProgress = false, showAccessGranted = false, duration = 1800 } = {}) {
        this.loadingLabelEl.textContent = label;
        this.loadingSpinnerEl.hidden = false;
        this.progressTrackEl.hidden = !withProgress;
        this.progressPercentEl.hidden = !withProgress;
        this.progressFillEl.style.width = '0%';
        this.progressPercentEl.textContent = '0%';
        this.accessGrantedEl.classList.remove('finale-access-granted--show');
        this.accessGrantedEl.style.visibility = showAccessGranted ? 'visible' : 'hidden';

        this.loadingStageEl.hidden = false;
        requestAnimationFrame(() => this.loadingStageEl.classList.add('finale-loading-stage--show'));

        if (withProgress) {
            const steps = [10, 35, 67, 92, 100];
            for (const pct of steps) {
                await finaleWait(duration / steps.length);
                this.progressFillEl.style.width = `${pct}%`;
                this.progressPercentEl.textContent = `${pct}%`;
            }
        } else {
            await finaleWait(duration);
        }

        if (showAccessGranted) {
            this.loadingSpinnerEl.hidden = true;
            await finaleWait(300);
            this.accessGrantedEl.classList.add('finale-access-granted--show');
            await finaleWait(1400);
        }

        this.loadingStageEl.classList.remove('finale-loading-stage--show');
        await finaleWait(900);
        this.loadingStageEl.hidden = true;
    }

    // ---------------------------------------------------------
    // Video playback — generalized so the funny video, the secret
    // video, the reaction video, and the final video all share one
    // implementation.
    // ---------------------------------------------------------
    playVideoOn(videoEl, stageEl) {
        return new Promise((resolve) => {
            // Defensive guard: if the HTML for this scene wasn't added
            // (missing ids, typo, etc.) videoEl/stageEl will be null.
            // Skip the scene instead of throwing and silently killing
            // the rest of the sequence (which was leaving bg music
            // paused forever with no way to recover).
            if (!videoEl || !stageEl) {
                console.warn('[finale] playVideoOn called with a missing video/stage element — skipping this scene.');
                resolve();
                return;
            }
            stageEl.hidden = false;
            requestAnimationFrame(() => stageEl.classList.add('finale-video-stage--show'));

            let finished = false;
            let hasStartedPlaying = false;

            const finish = async () => {
                if (finished) return;
                finished = true;
                stageEl.classList.remove('finale-video-stage--show');
                await finaleWait(900);
                stageEl.hidden = true;
                resolve();
            };

            // Once real playback begins, the only thing that should end
            // this scene is the video actually finishing (or erroring
            // out) — never a generic timer, no matter how long the clip
            // runs.
            videoEl.addEventListener('playing', () => { hasStartedPlaying = true; }, { once: true });

            videoEl.addEventListener('ended', finish, { once: true });

            // If the video file is missing/broken (e.g. placeholder never
            // replaced), the browser fires 'error' instead of 'ended' or
            // 'loadedmetadata' — without this, the whole sequence would
            // hang forever on a black screen waiting for a video that
            // will never play.
            videoEl.addEventListener('error', () => {
                console.warn(`[finale] video failed to load/play: ${videoEl.currentSrc || videoEl.id}`, videoEl.error);
                finish();
            }, { once: true });

            // Attempt autoplay with sound (allowed in most browsers after the
            // earlier button-click interactions); gracefully fall back to muted.
            videoEl.muted = false;
            const playAttempt = videoEl.play();
            if (playAttempt && typeof playAttempt.catch === 'function') {
                playAttempt.catch(() => {
                    videoEl.muted = true;
                    videoEl.play().catch(() => {
                        // If the placeholder video source can't play at all,
                        // don't block the experience — move on automatically.
                        finaleWait(4000).then(finish);
                    });
                });
            }

            // Safety net in case the placeholder video has no real duration.
            videoEl.addEventListener(
                'loadedmetadata',
                () => {
                    if (!isFinite(videoEl.duration) || videoEl.duration === 0) {
                        finaleWait(4000).then(finish);
                    }
                },
                { once: true }
            );

            // Grace-period fallback: only fires if the video NEVER actually
            // started playing (missing file, unsupported format, stalled
            // load). Once 'playing' has fired, this is a no-op — a real
            // clip is free to run for as long as it actually is.
            finaleWait(8000).then(() => {
                if (!hasStartedPlaying) finish();
            });
        });
    }

    playVideo() {
        return this.playVideoOn(this.videoEl, this.videoStageEl);
    }

    async playFunnySurprise() {
        this.cardEl.classList.remove('finale-card--show');
        await finaleWait(300);
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(FinaleApp.SURPRISE_INTRO, { pause: 1100, speed: 46 });
        await this.fadeToBlack();
        this.cardEl.classList.remove('finale-card--show');

        // Reveal a quick loading beat before the clip itself.
        await this.fadeFromBlack(900);
        await this.playLoadingStage({ label: 'Loading Rashh Exclusive Content...', duration: 1800 });
        await this.fadeToBlack(900);

        // Background music pauses only for the video itself so its own
        // audio is clean, then picks back up right after — the music
        // otherwise runs continuously across the whole page.
        await this.pauseAudioFadeOut(this.bgMusicEl, 700);

        // Start the video (mounts the video stage + calls .play()) but
        // do NOT await it yet — if we wait for it to finish before ever
        // pulling the black overlay away, the whole clip plays hidden
        // behind the blackout and the viewer only ever sees black.
        const videoPromise = this.playVideo();

        // Give the video stage a beat to mount and the play() call to
        // actually start producing frames, then reveal it by fading
        // the blackout away.
        await finaleWait(400);
        await this.fadeFromBlack();

        // Now it's safe to wait for the video to actually finish.
        await videoPromise;

        // Video's over — bring the background music back in.
        this.playAudioFadeIn(this.bgMusicEl, 0.32, 1500);
    }

    async playAfterVideo() {
        this.cardEl.classList.add('finale-card--show');
        for (const group of FinaleApp.AFTER_VIDEO_GROUPS) {
            await this.typewriter.playGroup(group);
        }
    }

    // ---------------------------------------------------------
    // NEW — "Akash's Little Secret" cinematic scene, then the
    // secret-watch video.
    // ---------------------------------------------------------
    async playSecretScene() {
        this.cardEl.classList.remove('finale-card--show');
        await this.fadeToBlack();

        await this.fadeFromBlack(1200);
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(FinaleApp.SECRET_GROUP, { pause: 1600, speed: 42 });

        await finaleWait(600);
        this.cardEl.classList.remove('finale-card--show');
        await finaleWait(400);

        await this.playLoadingStage({
            label: 'Recovering Precious Memories...',
            withProgress: true,
            showAccessGranted: true,
            duration: 2600,
        });

        // Background music pauses only for the video itself, same as
        // every other clip, then picks back up right after.
        await this.pauseAudioFadeOut(this.bgMusicEl, 700);

        await this.fadeToBlack(900);
        const videoPromise = this.playVideoOn(this.secretVideoEl, this.secretVideoStageEl);
        await finaleWait(400);
        await this.fadeFromBlack();
        await videoPromise;

        this.playAudioFadeIn(this.bgMusicEl, 0.32, 1500);
    }

    // ---------------------------------------------------------
    // NEW — Akash's reaction video.
    // ---------------------------------------------------------
    async playReactionScene() {
        await this.fadeToBlack();
        this.cardEl.classList.remove('finale-card--show');

        await this.fadeFromBlack(1000);
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(FinaleApp.REACTION_INTRO, { pause: 1300, speed: 44 });

        await this.fadeToBlack();
        this.cardEl.classList.remove('finale-card--show');

        await this.pauseAudioFadeOut(this.bgMusicEl, 700);

        const videoPromise = this.playVideoOn(this.reactionVideoEl, this.reactionVideoStageEl);
        await finaleWait(400);
        await this.fadeFromBlack();
        await videoPromise;

        // Music picks back up and carries through to the next scene.
        this.playAudioFadeIn(this.bgMusicEl, 0.32, 2200);
    }

    // ---------------------------------------------------------
    // NEW — one last complete video, played after every other
    // video in the sequence (funny, secret, reaction) has finished,
    // and before the ending sequence begins. Mirrors the same
    // fade-to-black -> lead-in line -> fade-to-black -> video ->
    // fade-back-in pattern used by the other three video scenes.
    // ---------------------------------------------------------
    async playFinalVideo() {
        await this.fadeToBlack();
        this.cardEl.classList.remove('finale-card--show');

        await this.fadeFromBlack(1000);
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(FinaleApp.FINAL_VIDEO_INTRO, { pause: 1200, speed: 44 });

        await this.fadeToBlack();
        this.cardEl.classList.remove('finale-card--show');

        // Background music pauses only for the video itself, same as
        // every other clip, then picks back up right after for the
        // ending sequence. Wrapped in try/finally so that even if the
        // video scene throws (e.g. missing HTML elements), the music
        // is guaranteed to fade back in instead of staying silent.
        await this.pauseAudioFadeOut(this.bgMusicEl, 700);
        try {
            const videoPromise = this.playVideoOn(this.finalVideoEl, this.finalVideoStageEl);
            await finaleWait(400);
            await this.fadeFromBlack();
            await videoPromise;
        } catch (err) {
            console.warn('[finale] final video scene failed, continuing anyway:', err);
        } finally {
            this.playAudioFadeIn(this.bgMusicEl, 0.32, 2200);
        }
    }

    // ---------------------------------------------------------
    // Audio helpers — smooth fades in/out, never abrupt. Every
    // playback attempt is guarded so a missing/blocked audio file
    // never blocks the cinematic sequence.
    // ---------------------------------------------------------
    async fadeAudioTo(audioEl, targetVolume, duration = 1500) {
        if (!audioEl) return;
        const startVolume = audioEl.volume;
        await finaleAnimateValue(duration, (t) => {
            audioEl.volume = startVolume + (targetVolume - startVolume) * t;
        });
        if (targetVolume <= 0.001) {
            audioEl.pause();
        }
    }

    async playAudioFadeIn(audioEl, targetVolume = 0.4, duration = 1500) {
        if (!audioEl) return;
        try {
            audioEl.volume = 0;
            await audioEl.play();
        } catch (err) {
            // Surface this instead of swallowing it silently — the two
            // most common causes are (1) the browser blocked autoplay
            // because this wasn't called synchronously inside a user
            // gesture, or (2) assets/music/bg.mp3 is missing/empty/invalid.
            console.warn('[finale] background music did not start:', err);
            return;
        }
        await this.fadeAudioTo(audioEl, targetVolume, duration);
    }

    async pauseAudioFadeOut(audioEl, duration = 900) {
        if (!audioEl || audioEl.paused) return;
        await this.fadeAudioTo(audioEl, 0, duration);
    }

    // ---------------------------------------------------------
    // Ending — full emotional message (typed), the existing flower
    // animation, "THE END", and the post-credit scene.
    // ---------------------------------------------------------
    async playEnding() {
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(FinaleApp.FINAL_MESSAGE_GROUP, { pause: 1250, speed: 34 });
        await finaleWait(1800);
        this.cardEl.classList.remove('finale-card--show');
        await finaleWait(600);

        // Flowers slowly fall — a final flurry, then spawning stops for good.
        this.petals.burst(30);
        await finaleWait(1200);
        this.petals.stop();

        // Stars slowly disappear.
        const starsFade = this.stars.fadeOut(3200);

        // One flower remains.
        this.endingEl.hidden = false;
        await finaleWait(400);
        this.endingEl.classList.add('finale-ending--show');

        await starsFade;
        await finaleWait(4000);

        // "THE END"
        await this.fadeToBlack(2000);
        this.endingEl.classList.remove('finale-ending--show');
        this.endingEl.hidden = true;

        await this.fadeFromBlack(1200);
        this.cardEl.classList.add('finale-card--show');
        await this.typewriter.playGroup(['THE END'], { pause: 2200, speed: 60 });
        await this.fadeToBlack(1800);
        this.cardEl.classList.remove('finale-card--show');

        await this.playPostCredit();
    }

    // ---------------------------------------------------------
    // NEW — post-credit scene: cinematic terminal + "system crash".
    // ---------------------------------------------------------
    addTerminalLine(text, isError = false) {
        const line = document.createElement('p');
        line.className = 'finale-terminal-line' + (isError ? ' finale-terminal-line--error' : '');
        line.textContent = text;
        this.terminalLinesEl.appendChild(line);
        return line;
    }

    async playPostCredit() {
        await finaleWait(500);
        this.terminalLinesEl.innerHTML = '';
        this.terminalStageEl.hidden = false;
        requestAnimationFrame(() => this.terminalStageEl.classList.add('finale-terminal-stage--show'));

        this.addTerminalLine('Initializing Love Meter...');
        await finaleWait(500);
        for (const pct of ['10%', '35%', '67%', '92%', '100%']) {
            this.addTerminalLine(pct);
            await finaleWait(420);
        }

        await finaleWait(500);
        this.addTerminalLine("Calculating Akash's Feelings...");
        await finaleWait(1400);

        this.addTerminalLine('ERROR', true);
        this.addTerminalLine('Love value exceeds measurable limits.', true);

        // Screen shake + glass cracks.
        this.pageEl.classList.add('finale-shake');
        this.crackOverlayEl.classList.add('finale-crack-overlay--show');
        await finaleWait(600);
        this.pageEl.classList.remove('finale-shake');

        await finaleWait(400);
        this.addTerminalLine('😂');
        this.addTerminalLine('SYSTEM CRASH', true);
        this.addTerminalLine('Reason:');
        this.addTerminalLine('Too much affection detected for Rashh.');
        await finaleWait(500);
        this.addTerminalLine('Developer Note:');
        this.addTerminalLine('Please restart Akash.exe');

        await finaleWait(5000);

        // Fade everything away, leave only one glowing flower.
        this.terminalStageEl.classList.remove('finale-terminal-stage--show');
        this.crackOverlayEl.classList.remove('finale-crack-overlay--show');
        await finaleWait(900);
        this.terminalStageEl.hidden = true;

        this.endingTextEl.style.transition = 'opacity 1.2s ease';
        this.endingTextEl.style.opacity = '0';
        this.endingEl.hidden = false;
        requestAnimationFrame(() => this.endingEl.classList.add('finale-ending--show'));

        await this.pauseAudioFadeOut(this.bgMusicEl, 3000);

        await finaleWait(1500);
        await this.fadeToBlack(2600);
    }
}

// =============================================================
// BOOT
// =============================================================
window.addEventListener('DOMContentLoaded', () => {
    new FinaleApp();
});