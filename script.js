// CORE STATS
let xp = parseInt(localStorage.getItem("xp")) || 0;
let level = parseInt(localStorage.getItem("level")) || 1;
let xpNeeded = parseInt(localStorage.getItem("xpNeeded")) || 100;
let dailyProgress = parseInt(localStorage.getItem("dailyProgress")) || 0;
let bestJump = parseInt(localStorage.getItem("bestJump")) || 0;
let skillPoints = parseInt(localStorage.getItem("skillPoints")) || 0;
let jumpPower = parseInt(localStorage.getItem("jumpPower")) || 0;
let explosiveness = parseInt(localStorage.getItem("explosiveness")) || 0;

window.onload = function () {
    let name = localStorage.getItem("hunterName");
    if (name) {
        document.getElementById("displayName").innerText = name;
        document.getElementById("welcome").innerText = "Welcome, " + name;
    }

    document.getElementById("bestJump").innerText = bestJump;
    updateDisplay();
    updateRank();
};

// XP SYSTEM
function addXP(amount) {
    xp += amount;
    dailyProgress++;

    if (dailyProgress >= 5) {
        showEffect("⚔ DAILY QUEST COMPLETE ⚔");
        dailyProgress = 0;
    }

    while (xp >= xpNeeded) {
        xp -= xpNeeded;
        level++;
        xpNeeded += 50;
        skillPoints++;

        if (level >= 20) {
            document.body.classList.add("awakened");
        }

        showEffect("⚡ LEVEL UP ⚡");
    }

    saveProgress();
    updateRank();
    updateDisplay();
}

function updateDisplay() {
    document.getElementById("level").innerText = level;
    document.getElementById("xpText").innerText = xp + " / " + xpNeeded;
    document.getElementById("dailyProgress").innerText = dailyProgress;
    document.getElementById("skillPoints").innerText = skillPoints;
    document.getElementById("jumpPower").innerText = jumpPower;
    document.getElementById("explosiveness").innerText = explosiveness;

    let percent = (xp / xpNeeded) * 100;
    document.getElementById("xpFill").style.width = percent + "%";
}

function updateRank() {
    let rank = "E";
    if (level >= 5) rank = "D";
    if (level >= 10) rank = "C";
    if (level >= 15) rank = "B";
    if (level >= 20) rank = "A";
    if (level >= 25) rank = "S";
    if (level >= 35) rank = "SS";
    if (level >= 50) rank = "SSS";

    let rankElement = document.getElementById("rank");

    if (rankElement.innerText !== rank) {
        rankElement.classList.add("rank-evolve");
        setTimeout(() => {
            rankElement.classList.remove("rank-evolve");
        }, 1000);
    }

    rankElement.innerText = rank;
}

function saveProgress() {
    localStorage.setItem("xp", xp);
    localStorage.setItem("level", level);
    localStorage.setItem("xpNeeded", xpNeeded);
    localStorage.setItem("dailyProgress", dailyProgress);
    localStorage.setItem("skillPoints", skillPoints);
}

// SKILLS
function upgradeSkill(skill) {
    if (skillPoints <= 0) return;

    if (skill === "jumpPower") {
        jumpPower++;
        localStorage.setItem("jumpPower", jumpPower);
    }

    if (skill === "explosiveness") {
        explosiveness++;
        localStorage.setItem("explosiveness", explosiveness);
    }

    skillPoints--;
    localStorage.setItem("skillPoints", skillPoints);
    updateDisplay();
}

// JUMP TRACKER
function saveJump() {
    let jumpValue = parseInt(document.getElementById("jumpInput").value);
    if (!jumpValue) return;

    if (jumpValue > bestJump) {
        bestJump = jumpValue;
        localStorage.setItem("bestJump", bestJump);
        document.getElementById("bestJump").innerText = bestJump;
        showEffect("🏐 NEW PERSONAL RECORD 🏐");
    }
}

// EFFECTS
function showEffect(text) {
    let effect = document.getElementById("levelUpEffect");
    let flash = document.getElementById("lightningFlash");

    effect.innerText = text;
    effect.style.display = "block";

    flash.style.opacity = "0.8";
    setTimeout(() => flash.style.opacity = "0", 100);

    document.body.classList.add("shake");
    setTimeout(() => document.body.classList.remove("shake"), 400);

    triggerExplosion();
    playSound();

    setTimeout(() => effect.style.display = "none", 2000);
}

function playSound() {
    let sound = document.getElementById("levelSound");
    sound.currentTime = 0;
    sound.play();
}

// PARTICLES
const canvas = document.getElementById("particles");
const ctx = canvas.getContext("2d");
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let particlesArray = [];
class Particle {
    constructor() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedY = Math.random() * 1 + 0.5;
    }
    update() {
        this.y -= this.speedY;
        if (this.y < 0) {
            this.y = canvas.height;
            this.x = Math.random() * canvas.width;
        }
    }
    draw() {
        ctx.fillStyle = "#00f2ff";
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
    }
}

function initParticles() {
    for (let i = 0; i < 80; i++) {
        particlesArray.push(new Particle());
    }
}

function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particlesArray.forEach(p => {
        p.update();
        p.draw();
    });
    requestAnimationFrame(animateParticles);
}

initParticles();
animateParticles();

// EXPLOSION
const explosionCanvas = document.getElementById("explosionCanvas");
const explosionCtx = explosionCanvas.getContext("2d");
explosionCanvas.width = window.innerWidth;
explosionCanvas.height = window.innerHeight;

function triggerExplosion() {
    let particles = [];

    for (let i = 0; i < 60; i++) {
        particles.push({
            x: explosionCanvas.width / 2,
            y: explosionCanvas.height / 2,
            radius: Math.random() * 4 + 2,
            angle: Math.random() * Math.PI * 2,
            speed: Math.random() * 6 + 2,
            alpha: 1
        });
    }

    function animate() {
        explosionCtx.clearRect(0, 0, explosionCanvas.width, explosionCanvas.height);

        particles.forEach(p => {
            p.x += Math.cos(p.angle) * p.speed;
            p.y += Math.sin(p.angle) * p.speed;
            p.alpha -= 0.02;

            explosionCtx.fillStyle = `rgba(0,242,255,${p.alpha})`;
            explosionCtx.beginPath();
            explosionCtx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            explosionCtx.fill();
        });

        particles = particles.filter(p => p.alpha > 0);

        if (particles.length > 0) requestAnimationFrame(animate);
    }

    animate();
}
