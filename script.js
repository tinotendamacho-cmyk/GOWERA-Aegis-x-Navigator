/* ==========================================================
   GOWERA AEGIS-X NAVIGATOR
   SCRIPT.JS PART 1
   CORE ENGINE + BOOT + LOGIN + PARTICLES + CARD MANAGER
========================================================== */

"use strict";

/* ==========================================================
   GLOBAL APP
========================================================== */

const APP = {
    offlineMode: false,
    initialized: false
};

/* ==========================================================
   HELPERS
========================================================== */

const $ = (id) => document.getElementById(id);

const random = (min, max) =>
    Math.random() * (max - min) + min;

/* ==========================================================
   BOOT SYSTEM
========================================================== */

class BootSystem {

    constructor() {

        this.percent = 0;

        this.messages = [
            "Initializing Neural Core...",
            "Loading GPS Module...",
            "Loading Driver Vision...",
            "Loading Safety Engine...",
            "Launching AEGIS-X..."
        ];

        this.currentMessage = 0;
    }

    start() {

        const percentEl = $("bootPercent");
        const msgEl = $("bootMessage");
        const bar = $("bootProgressBar");

        const timer = setInterval(() => {

            this.percent++;

            percentEl.textContent =
                this.percent + "%";

            bar.style.width =
                this.percent + "%";

            if (
                this.percent % 20 === 0 &&
                this.currentMessage <
                this.messages.length - 1
            ) {
                this.currentMessage++;
                msgEl.textContent =
                    this.messages[this.currentMessage];
            }

            if (this.percent >= 100) {

                clearInterval(timer);

                setTimeout(() => {

                    $("bootScreen").style.display =
                        "none";

                    $("loginScreen").style.display =
                        "flex";

                    loadRememberedUser();

                }, 700);
            }

        }, 45);

    }

}

/* ==========================================================
   LOGIN SYSTEM
========================================================== */

function loadRememberedUser() {

    const remembered =
        localStorage.getItem(
            "aegis_username"
        );

    if (remembered) {

        $("username").value =
            remembered;

        $("rememberMe").checked =
            true;
    }
}

function initializeLogin() {

    $("loginBtn")
        .addEventListener(
            "click",
            loginUser
        );
}

function loginUser() {

    const user =
        $("username").value.trim();

    const pass =
        $("password").value.trim();

    if (!user || !pass) {

        alert(
            "Please enter Driver ID and Access Key."
        );

        return;
    }

    if (
        $("rememberMe").checked
    ) {

        localStorage.setItem(
            "aegis_username",
            user
        );

    } else {

        localStorage.removeItem(
            "aegis_username"
        );
    }

    $("loginScreen").style.display =
        "none";

    $("dashboard").style.display =
        "block";

    document.body.animate(
        [
            {
                opacity: 0
            },
            {
                opacity: 1
            }
        ],
        {
            duration: 700
        }
    );

    APP.initialized = true;

    if (
        window.analyticsManager
    ) {
        analyticsManager.init();
    }

    if (
        window.cameraManager
    ) {
        cameraManager.start();
    }

    if (
        window.gpsManager
    ) {
        gpsManager.initialize();
    }

}

/* ==========================================================
   PARTICLE ENGINE
========================================================== */

class Particle {

    constructor(w, h) {

        this.reset(w, h);
    }

    reset(w, h) {

        this.x = random(0, w);
        this.y = random(0, h);

        this.vx = random(-0.4, 0.4);
        this.vy = random(-0.4, 0.4);

        this.radius =
            random(0.5, 2.4);

        this.depth =
            random(0.2, 1);
    }

}

class ShootingStar {

    constructor(w, h) {

        this.w = w;
        this.h = h;

        this.spawn();
    }

    spawn() {

        this.x =
            random(
                this.w * 0.5,
                this.w
            );

        this.y =
            random(
                0,
                this.h * 0.35
            );

        this.vx =
            random(-10, -6);

        this.vy =
            random(2, 4);

        this.life = 100;

    }

    update() {

        this.x += this.vx;
        this.y += this.vy;

        this.life--;

        if (this.life <= 0) {

            this.spawn();
        }
    }

}

class ParticleEngine {

    constructor() {

        this.canvas =
            $("spaceCanvas");

        this.ctx =
            this.canvas.getContext(
                "2d"
            );

        this.particles = [];
        this.stars = [];

        this.mouse = {
            x: window.innerWidth / 2,
            y: window.innerHeight / 2
        };

        this.resize();

        window.addEventListener(
            "resize",
            () => this.resize()
        );

        window.addEventListener(
            "mousemove",
            (e) => {

                this.mouse.x = e.clientX;
                this.mouse.y = e.clientY;

            }
        );

        this.createParticles();

        this.animate();
    }

    resize() {

        this.width =
            window.innerWidth;

        this.height =
            window.innerHeight;

        this.canvas.width =
            this.width;

        this.canvas.height =
            this.height;
    }

    createParticles() {

        this.particles = [];

        for (
            let i = 0;
            i < 220;
            i++
        ) {

            this.particles.push(
                new Particle(
                    this.width,
                    this.height
                )
            );
        }

        for (
            let i = 0;
            i < 5;
            i++
        ) {

            this.stars.push(
                new ShootingStar(
                    this.width,
                    this.height
                )
            );
        }

    }

    drawConnections() {

        for (
            let a = 0;
            a < this.particles.length;
            a++
        ) {

            const p1 =
                this.particles[a];

            for (
                let b = a + 1;
                b < this.particles.length;
                b++
            ) {

                const p2 =
                    this.particles[b];

                const dx =
                    p1.x - p2.x;

                const dy =
                    p1.y - p2.y;

                const dist =
                    Math.sqrt(
                        dx * dx +
                        dy * dy
                    );

                if (
                    dist < 90
                ) {

                    this.ctx.strokeStyle =
                        `rgba(0,229,255,${
                            (1 - dist / 90) *
                            0.12
                        })`;

                    this.ctx.lineWidth = 1;

                    this.ctx.beginPath();

                    this.ctx.moveTo(
                        p1.x,
                        p1.y
                    );

                    this.ctx.lineTo(
                        p2.x,
                        p2.y
                    );

                    this.ctx.stroke();

                }

            }

        }

    }

    updateParticles() {

        for (
            const p of this.particles
        ) {

            p.x += p.vx;
            p.y += p.vy;

            const parallaxX =
                (
                    this.mouse.x -
                    this.width / 2
                ) *
                0.0002 *
                p.depth;

            const parallaxY =
                (
                    this.mouse.y -
                    this.height / 2
                ) *
                0.0002 *
                p.depth;

            p.x += parallaxX;
            p.y += parallaxY;

            if (
                p.x < 0 ||
                p.x > this.width
            ) {
                p.vx *= -1;
            }

            if (
                p.y < 0 ||
                p.y > this.height
            ) {
                p.vy *= -1;
            }

        }

    }

    drawParticles() {

        for (
            const p of this.particles
        ) {

            this.ctx.beginPath();

            this.ctx.fillStyle =
                "rgba(0,229,255,.9)";

            this.ctx.shadowBlur = 15;
            this.ctx.shadowColor =
                "#00e5ff";

            this.ctx.arc(
                p.x,
                p.y,
                p.radius,
                0,
                Math.PI * 2
            );

            this.ctx.fill();

        }

    }

    drawShootingStars() {

        for (
            const s of this.stars
        ) {

            s.update();

            const grad =
                this.ctx.createLinearGradient(
                    s.x,
                    s.y,
                    s.x + 120,
                    s.y - 30
                );

            grad.addColorStop(
                0,
                "rgba(255,255,255,1)"
            );

            grad.addColorStop(
                1,
                "rgba(0,229,255,0)"
            );

            this.ctx.strokeStyle =
                grad;

            this.ctx.lineWidth = 2;

            this.ctx.beginPath();

            this.ctx.moveTo(
                s.x,
                s.y
            );

            this.ctx.lineTo(
                s.x + 100,
                s.y - 25
            );

            this.ctx.stroke();

        }

    }

    animate() {

        this.ctx.clearRect(
            0,
            0,
            this.width,
            this.height
        );

        this.updateParticles();

        this.drawConnections();

        this.drawParticles();

        this.drawShootingStars();

        requestAnimationFrame(
            () => this.animate()
        );

    }

}

/* ==========================================================
   NETFLIX CARD MANAGER
========================================================== */

class CardManager {

    constructor() {

        this.cards =
            document.querySelectorAll(
                ".feature-card"
            );

        this.backdrop =
            $("cardBackdrop");

        this.activeCard =
            null;

        this.initialize();
    }

    initialize() {

        this.cards.forEach(
            (card) => {

                card.addEventListener(
                    "click",
                    (e) => {

                        if (
                            e.target.classList.contains(
                                "close-card"
                            )
                        ) {
                            return;
                        }

                        if (
                            card.classList.contains(
                                "active"
                            )
                        ) {
                            return;
                        }

                        this.expand(card);

                    }
                );

            }
        );

        document
            .querySelectorAll(
                ".close-card"
            )
            .forEach(
                (btn) => {

                    btn.addEventListener(
                        "click",
                        (e) => {

                            e.stopPropagation();

                            this.collapse();

                        }
                    );

                }
            );

        this.backdrop.addEventListener(
            "click",
            () => {

                this.collapse();

            }
        );

    }

    expand(card) {

        this.activeCard =
            card;

        this.backdrop.classList.add(
            "show"
        );

        this.cards.forEach(
            (c) => {

                if (c !== card) {

                    c.classList.add(
                        "dimmed"
                    );
                }

            }
        );

        card.classList.add(
            "active"
        );

    }

    collapse() {

        if (
            !this.activeCard
        ) {
            return;
        }

        this.activeCard.classList.remove(
            "active"
        );

        this.cards.forEach(
            (c) => {

                c.classList.remove(
                    "dimmed"
                );

            }
        );

        this.backdrop.classList.remove(
            "show"
        );

        this.activeCard =
            null;
    }

}

/* ==========================================================
   START CORE
========================================================== */

window.addEventListener(
    "load",
    () => {

        window.bootSystem =
            new BootSystem();

        window.particleEngine =
            new ParticleEngine();

        window.cardManager =
            new CardManager();

        initializeLogin();

        bootSystem.start();

    }
);
/* ==========================================================
   GOWERA AEGIS-X NAVIGATOR
   SCRIPT.JS PART 2
   CAMERA + GPS + TIMER + WARNING SYSTEM
========================================================== */

"use strict";

/* ==========================================================
   CAMERA MANAGER
========================================================== */

class CameraManager {

    constructor() {

        this.video = $("cameraFeed");
        this.canvas = $("visionCanvas");
        this.ctx = this.canvas.getContext("2d");

        this.stream = null;

        this.simulationMode = false;

        this.eyeOpen = true;

        this.fatigue = 0;

        this.animationId = null;
    }

    async start() {

        if (APP.offlineMode) return;

        try {

            this.stream =
                await navigator.mediaDevices.getUserMedia({
                    video: {
                        facingMode: "user"
                    },
                    audio: false
                });

            this.video.srcObject =
                this.stream;

            $("cameraMode").textContent =
                "Camera";

            this.video.onloadedmetadata = () => {

                this.resizeCanvas();

                this.startVisionLoop();
            };

        } catch (err) {

            console.warn(
                "Camera unavailable. Entering simulation mode."
            );

            this.enableSimulation();

        }

    }

    resizeCanvas() {

        this.canvas.width =
            this.video.videoWidth || 640;

        this.canvas.height =
            this.video.videoHeight || 480;

    }

    enableSimulation() {

        this.simulationMode = true;

        $("cameraMode").textContent =
            "Simulation";

        this.startSimulationLoop();
    }

    startVisionLoop() {

        const loop = () => {

            if (APP.offlineMode) return;

            this.ctx.clearRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

            const boxWidth = 220;
            const boxHeight = 260;

            const x =
                (this.canvas.width / 2) -
                (boxWidth / 2);

            const y =
                (this.canvas.height / 2) -
                (boxHeight / 2);

            this.ctx.strokeStyle =
                "#00e5ff";

            this.ctx.lineWidth = 3;

            this.ctx.strokeRect(
                x,
                y,
                boxWidth,
                boxHeight
            );

            this.eyeOpen =
                Math.random() > 0.1;

            $("eyeStatus").textContent =
                this.eyeOpen
                    ? "Eyes Open"
                    : "Blinking";

            this.fatigue =
                Math.max(
                    0,
                    Math.min(
                        100,
                        this.fatigue +
                        random(-2, 3)
                    )
                );

            $("fatigueLevel").textContent =
                this.fatigue.toFixed(0) + "%";

            this.animationId =
                requestAnimationFrame(loop);

        };

        loop();
    }

    startSimulationLoop() {

        const loop = () => {

            if (APP.offlineMode) return;

            this.resizeSimulationCanvas();

            this.ctx.clearRect(
                0,
                0,
                this.canvas.width,
                this.canvas.height
            );

            const faceX =
                this.canvas.width / 2 - 110;

            const faceY =
                this.canvas.height / 2 - 120;

            this.ctx.strokeStyle =
                "#00e5ff";

            this.ctx.lineWidth = 3;

            this.ctx.strokeRect(
                faceX,
                faceY,
                220,
                240
            );

            const blink =
                Math.random() > 0.92;

            $("eyeStatus").textContent =
                blink
                    ? "Blinking"
                    : "Eyes Open";

            this.fatigue =
                Math.max(
                    0,
                    Math.min(
                        100,
                        this.fatigue +
                        random(-1, 2)
                    )
                );

            $("fatigueLevel").textContent =
                this.fatigue.toFixed(0) + "%";

            this.animationId =
                requestAnimationFrame(loop);

        };

        loop();
    }

    resizeSimulationCanvas() {

        this.canvas.width =
            this.canvas.offsetWidth;

        this.canvas.height =
            this.canvas.offsetHeight;
    }

    stop() {

        if (this.stream) {

            this.stream
                .getTracks()
                .forEach(track => track.stop());

        }

        cancelAnimationFrame(
            this.animationId
        );

    }

}

/* ==========================================================
   GPS MANAGER
========================================================== */

class GPSManager {

    constructor() {

        this.map = null;

        this.marker = null;

        this.path = [];

        this.polyline = null;

        this.watchId = null;
    }

    initialize() {

        if (APP.offlineMode) return;

        if (
            typeof L === "undefined"
        ) {
            return;
        }

        if (this.map) return;

        this.map =
            L.map("map").setView(
                [-17.8252, 31.0335],
                13
            );

        L.tileLayer(
            "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                attribution:
                    "&copy; OpenStreetMap"
            }
        ).addTo(this.map);

        this.polyline =
            L.polyline([], {
                color: "#00e5ff",
                weight: 4
            }).addTo(this.map);

        this.startTracking();
    }

    startTracking() {

        if (
            !navigator.geolocation
        ) {

            $("gpsAccuracy").textContent =
                "Unsupported";

            return;
        }

        this.watchId =
            navigator.geolocation.watchPosition(

                pos => {

                    const lat =
                        pos.coords.latitude;

                    const lng =
                        pos.coords.longitude;

                    const speed =
                        pos.coords.speed || 0;

                    const heading =
                        pos.coords.heading || 0;

                    const accuracy =
                        pos.coords.accuracy;

                    $("gpsSpeed").textContent =
                        (
                            speed * 3.6
                        ).toFixed(1) +
                        " km/h";

                    $("gpsAccuracy").textContent =
                        accuracy.toFixed(0) +
                        " m";

                    $("gpsHeading").textContent =
                        heading.toFixed(0) +
                        "°";

                    const point =
                        [lat, lng];

                    this.path.push(point);

                    if (!this.marker) {

                        this.marker =
                            L.marker(point)
                            .addTo(this.map);

                    } else {

                        this.marker.setLatLng(
                            point
                        );

                    }

                    this.polyline.setLatLngs(
                        this.path
                    );

                    this.map.setView(
                        point,
                        this.map.getZoom()
                    );

                },

                err => {

                    $("gpsAccuracy").textContent =
                        "Permission Denied";

                    console.warn(err);

                },

                {
                    enableHighAccuracy: true,
                    maximumAge: 1000,
                    timeout: 10000
                }

            );

    }

    stop() {

        if (
            this.watchId !== null
        ) {

            navigator.geolocation
                .clearWatch(
                    this.watchId
                );

        }

    }

}

/* ==========================================================
   TRIP TIMER
========================================================== */

class TripTimer {

    constructor() {

        this.elapsed = 0;

        this.running = false;

        this.interval = null;

        this.loadState();

        this.bindEvents();

        this.render();
    }

    bindEvents() {

        $("startTrip")
            .addEventListener(
                "click",
                () => this.start()
            );

        $("pauseTrip")
            .addEventListener(
                "click",
                () => this.pause()
            );

        $("resumeTrip")
            .addEventListener(
                "click",
                () => this.resume()
            );

        $("stopTrip")
            .addEventListener(
                "click",
                () => this.stop()
            );

        $("resetTrip")
            .addEventListener(
                "click",
                () => this.reset()
            );
    }

    start() {

        if (this.running) return;

        this.running = true;

        this.interval =
            setInterval(() => {

                this.elapsed++;

                this.render();

                this.saveState();

            }, 1000);
    }

    pause() {

        this.running = false;

        clearInterval(
            this.interval
        );

        this.saveState();
    }

    resume() {

        if (this.running) return;

        this.start();
    }

    stop() {

        this.pause();
    }

    reset() {

        this.pause();

        this.elapsed = 0;

        this.render();

        this.saveState();
    }

    render() {

        const hrs =
            String(
                Math.floor(
                    this.elapsed / 3600
                )
            ).padStart(2, "0");

        const mins =
            String(
                Math.floor(
                    (this.elapsed % 3600) / 60
                )
            ).padStart(2, "0");

        const secs =
            String(
                this.elapsed % 60
            ).padStart(2, "0");

        $("tripDisplay").textContent =
            `${hrs}:${mins}:${secs}`;
    }

    saveState() {

        localStorage.setItem(
            "tripTimer",
            JSON.stringify({
                elapsed:
                    this.elapsed
            })
        );
    }

    loadState() {

        const data =
            localStorage.getItem(
                "tripTimer"
            );

        if (!data) return;

        const parsed =
            JSON.parse(data);

        this.elapsed =
            parsed.elapsed || 0;
    }

}

/* ==========================================================
   WARNING SYSTEM
========================================================== */

class WarningSystem {

    constructor() {

        this.active = false;

        this.motionEnabled = false;

        this.audioContext = null;

        this.oscillator = null;

        this.bindEvents();
    }

    bindEvents() {

        $("manualWarning")
            .addEventListener(
                "click",
                () =>
                    this.activateWarning()
            );

        $("stopAlarmBtn")
            .addEventListener(
                "click",
                () =>
                    this.stopWarning()
            );

        $("motionEnable")
            .addEventListener(
                "click",
                () =>
                    this.enableMotion()
            );
    }

    enableMotion() {

        this.motionEnabled = true;

        $("warningState").textContent =
            "Motion Detection Enabled";

        window.addEventListener(
            "devicemotion",
            e => {

                if (
                    !this.motionEnabled
                ) return;

                const acc =
                    e.accelerationIncludingGravity;

                if (!acc) return;

                const magnitude =
                    Math.abs(acc.x) +
                    Math.abs(acc.y) +
                    Math.abs(acc.z);

                if (
                    magnitude > 40
                ) {

                    this.activateWarning();
                }

            }
        );
    }

    activateWarning() {

        if (this.active) return;

        this.active = true;

        $("dangerOverlay")
            .classList.add(
                "active"
            );

        $("warningState").textContent =
            "ALERT ACTIVE";

        document.body.animate(
            [
                {
                    transform:
                        "scale(1)"
                },
                {
                    transform:
                        "scale(1.01)"
                },
                {
                    transform:
                        "scale(1)"
                }
            ],
            {
                duration: 500,
                iterations:
                    Infinity
            }
        );

        if (
            navigator.vibrate
        ) {

            navigator.vibrate([
                300,
                150,
                300,
                150,
                300
            ]);
        }

        this.playAlarm();

        if (
            "speechSynthesis" in window
        ) {

            speechSynthesis.speak(
                new SpeechSynthesisUtterance(
                    "Warning. Driver fatigue detected. Please take a break immediately."
                )
            );

        }

    }

    playAlarm() {

        try {

            this.audioContext =
                new (
                    window.AudioContext ||
                    window.webkitAudioContext
                )();

            this.oscillator =
                this.audioContext
                .createOscillator();

            const gain =
                this.audioContext
                .createGain();

            this.oscillator.type =
                "square";

            this.oscillator.frequency
                .setValueAtTime(
                    880,
                    this.audioContext.currentTime
                );

            gain.gain.value =
                0.1;

            this.oscillator.connect(
                gain
            );

            gain.connect(
                this.audioContext.destination
            );

            this.oscillator.start();

        } catch (err) {

            console.warn(err);

        }

    }

    stopWarning() {

        this.active = false;

        $("dangerOverlay")
            .classList.remove(
                "active"
            );

        $("warningState").textContent =
            "Monitoring";

        if (
            this.oscillator
        ) {

            this.oscillator.stop();

        }

        if (
            navigator.vibrate
        ) {

            navigator.vibrate(0);

        }

        speechSynthesis.cancel();

    }

}

/* ==========================================================
   GLOBAL INSTANCES
========================================================== */

window.cameraManager =
    new CameraManager();

window.gpsManager =
    new GPSManager();

window.tripTimer =
    new TripTimer();

window.warningSystem =
    new WarningSystem();
    /* ==========================================================
   GOWERA AEGIS-X NAVIGATOR
   SCRIPT.JS PART 3
   MOTION AVATAR + VOICE ASSISTANT
   ANALYTICS + PITCH DECK + OFFLINE MODE
========================================================== */

"use strict";

/* ==========================================================
   MOTION AVATAR
========================================================== */

class MotionAvatar {

    constructor() {

        this.head =
            $("avatarHead");

        this.body =
            $("avatarBody");

        this.alertnessFill =
            $("alertnessFill");

        this.status =
            $("avatarStatus");

        this.alertness = 92;

        this.simulationMode = true;

        this.initialize();
    }

    async initialize() {

        if (
            typeof DeviceMotionEvent !==
            "undefined"
        ) {

            this.status.textContent =
                "Motion Sensors Active";

            window.addEventListener(
                "deviceorientation",
                (e) => {

                    const beta =
                        e.beta || 0;

                    const gamma =
                        e.gamma || 0;

                    this.updateAvatar(
                        beta,
                        gamma
                    );

                }
            );

        } else {

            this.startSimulation();

        }

    }

    updateAvatar(beta, gamma) {

        const tiltX =
            Math.max(
                -25,
                Math.min(
                    25,
                    gamma
                )
            );

        const tiltY =
            Math.max(
                -15,
                Math.min(
                    15,
                    beta / 4
                )
            );

        this.head.style.transform =
            `translateX(${tiltX}px)
             rotate(${tiltX}deg)`;

        this.body.style.transform =
            `rotate(${tiltX / 3}deg)
             translateY(${tiltY}px)`;

        this.alertness =
            Math.max(
                40,
                Math.min(
                    100,
                    100 -
                    Math.abs(tiltX)
                )
            );

        this.alertnessFill.style.width =
            this.alertness + "%";
    }

    startSimulation() {

        this.status.textContent =
            "Simulation Active";

        setInterval(() => {

            const tilt =
                Math.sin(
                    Date.now() / 1000
                ) * 12;

            this.head.style.transform =
                `translateX(${tilt}px)
                 rotate(${tilt}deg)`;

            this.body.style.transform =
                `rotate(${tilt / 2}deg)`;

            this.alertness =
                80 +
                Math.sin(
                    Date.now() / 1200
                ) * 15;

            this.alertnessFill.style.width =
                this.alertness + "%";

        }, 40);

    }

}

/* ==========================================================
   VOICE ASSISTANT
========================================================== */

class VoiceAssistant {

    constructor() {

        this.buttons =
            document.querySelectorAll(
                "[data-voice]"
            );

        this.initialize();
    }

    initialize() {

        this.buttons.forEach(
            btn => {

                btn.addEventListener(
                    "click",
                    () => {

                        const command =
                            btn.dataset.voice;

                        this.speak(
                            command
                        );

                    }
                );

            }
        );

    }

    speak(text) {

        if (
            !(
                "speechSynthesis"
                in window
            )
        ) {
            return;
        }

        speechSynthesis.cancel();

        const utterance =
            new SpeechSynthesisUtterance(
                text
            );

        utterance.rate = 1;
        utterance.pitch = 1;
        utterance.volume = 1;

        speechSynthesis.speak(
            utterance
        );

    }

}

/* ==========================================================
   ANALYTICS MANAGER
========================================================== */

class AnalyticsManager {

    constructor() {

        this.initialized =
            false;
    }

    init() {

        if (
            this.initialized
        ) return;

        this.initialized =
            true;

        this.createAlertnessChart();
        this.createFatigueChart();
        this.createTripChart();
        this.createScoreChart();
    }

    createAlertnessChart() {

        const ctx =
            $("alertnessChart");

        if (!ctx) return;

        new Chart(ctx, {

            type: "line",

            data: {

                labels: [
                    "08",
                    "09",
                    "10",
                    "11",
                    "12",
                    "13",
                    "14"
                ],

                datasets: [{

                    label:
                        "Alertness",

                    data: [
                        95,
                        93,
                        91,
                        88,
                        92,
                        90,
                        94
                    ],

                    borderColor:
                        "#00e5ff",

                    backgroundColor:
                        "rgba(0,229,255,.2)",

                    tension: 0.4,

                    fill: true

                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio:
                    false

            }

        });

    }

    createFatigueChart() {

        const ctx =
            $("fatigueChart");

        if (!ctx) return;

        new Chart(ctx, {

            type: "bar",

            data: {

                labels: [
                    "Mon",
                    "Tue",
                    "Wed",
                    "Thu",
                    "Fri",
                    "Sat"
                ],

                datasets: [{

                    label:
                        "Fatigue",

                    data: [
                        15,
                        20,
                        12,
                        25,
                        18,
                        14
                    ],

                    backgroundColor:
                        "#1b5cff"

                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio:
                    false

            }

        });

    }

    createTripChart() {

        const ctx =
            $("tripChart");

        if (!ctx) return;

        new Chart(ctx, {

            type: "radar",

            data: {

                labels: [
                    "Focus",
                    "Speed",
                    "Braking",
                    "Awareness",
                    "Reaction"
                ],

                datasets: [{

                    label:
                        "Driving Profile",

                    data: [
                        90,
                        82,
                        87,
                        95,
                        88
                    ],

                    borderColor:
                        "#00e5ff",

                    backgroundColor:
                        "rgba(0,229,255,.15)"

                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio:
                    false

            }

        });

    }

    createScoreChart() {

        const ctx =
            $("scoreChart");

        if (!ctx) return;

        new Chart(ctx, {

            type: "doughnut",

            data: {

                labels: [
                    "Score",
                    "Remaining"
                ],

                datasets: [{

                    data: [
                        91,
                        9
                    ],

                    backgroundColor: [
                        "#00e5ff",
                        "#132030"
                    ]

                }]
            },

            options: {

                responsive: true,

                maintainAspectRatio:
                    false

            }

        });

    }

}

/* ==========================================================
   PITCH DECK
========================================================== */

class PitchDeck {

    constructor() {

        this.index = 0;

        this.slides = [

            {
                title:
                    "Problem",

                text:
                    "Road accidents continue to increase due to fatigue, distraction and poor driver monitoring."
            },

            {
                title:
                    "Solution",

                text:
                    "AEGIS-X uses AI vision, GPS intelligence and driver behavior monitoring."
            },

            {
                title:
                    "Technology",

                text:
                    "Computer Vision, Sensor Fusion, Analytics, Geolocation and Predictive Safety Systems."
            },

            {
                title:
                    "Impact",

                text:
                    "Reduce fatigue-related accidents and improve driver safety awareness."
            },

            {
                title:
                    "Market",

                text:
                    "Schools, fleets, buses, logistics companies and smart mobility sectors."
            },

            {
                title:
                    "Future Vision",

                text:
                    "Autonomous AI safety ecosystem integrated into every vehicle."
            }

        ];

        this.bindEvents();

        this.render();
    }

    bindEvents() {

        $("nextSlide")
            .addEventListener(
                "click",
                () => {

                    this.index++;

                    if (
                        this.index >=
                        this.slides.length
                    ) {

                        this.index = 0;

                    }

                    this.render();

                }
            );

        $("prevSlide")
            .addEventListener(
                "click",
                () => {

                    this.index--;

                    if (
                        this.index < 0
                    ) {

                        this.index =
                            this.slides.length - 1;

                    }

                    this.render();

                }
            );

    }

    render() {

        const slide =
            this.slides[
                this.index
            ];

        $("slideContent")
            .innerHTML = `

            <h3>${slide.title}</h3>

            <p style="
            margin-top:20px;
            line-height:1.9;">
            ${slide.text}
            </p>

        `;

        $("slideContent")
            .animate(

                [
                    {
                        opacity: 0,
                        transform:
                        "translateX(20px)"
                    },

                    {
                        opacity: 1,
                        transform:
                        "translateX(0)"
                    }

                ],

                {
                    duration: 450
                }

            );

    }

}

/* ==========================================================
   OFFLINE MODE MANAGER
========================================================== */

class OfflineManager {

    constructor() {

        this.toggle =
            $("offlineToggle");

        this.initialize();
    }

    initialize() {

        if (!this.toggle)
            return;

        this.toggle.addEventListener(
            "change",
            () => {

                APP.offlineMode =
                    this.toggle.checked;

                this.applyState();

            }
        );

    }

    applyState() {

        if (
            APP.offlineMode
        ) {

            document.body
                .classList.add(
                    "offline"
                );

            $("offlineStatus")
                .textContent =
                "OFFLINE";

            $("offlineStatus")
                .classList.add(
                    "off"
                );

            if (
                window.cameraManager
            ) {

                cameraManager.stop();

            }

            if (
                window.gpsManager
            ) {

                gpsManager.stop();

            }

        } else {

            document.body
                .classList.remove(
                    "offline"
                );

            $("offlineStatus")
                .textContent =
                "ONLINE";

            $("offlineStatus")
                .classList.remove(
                    "off"
                );

            if (
                window.cameraManager
            ) {

                cameraManager.start();

            }

            if (
                window.gpsManager
            ) {

                gpsManager.initialize();

            }

        }

    }

}

/* ==========================================================
   INITIALIZE FINAL MODULES
========================================================== */

window.motionAvatar =
    new MotionAvatar();

window.voiceAssistant =
    new VoiceAssistant();

window.analyticsManager =
    new AnalyticsManager();

window.pitchDeck =
    new PitchDeck();

window.offlineManager =
    new OfflineManager();

/* ==========================================================
   AEGIS-X READY
========================================================== */

console.log(
    "%cAEGIS-X Navigator && Ready",
    "color:#00e5ff;font-size:18px;font-weight:bold;"
);