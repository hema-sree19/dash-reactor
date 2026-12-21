const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreText = document.getElementById("score");
const energyText = document.getElementById("energy");
const timerText = document.getElementById("timer");
const message = document.getElementById("message");

let score = 0;
let energy = 100;
let time = 0;
let level = 1;
let running = false;
let gameOver = false;
let timerInterval;

const keys = {};

const player = {
    x: 50,
    y: 400,
    width: 30,
    height: 40,
    speed: 5,
    velocityY: 0,
    jumping: false,
    dashCooldown: false
};

let platforms = [];
let cells = [];
let hazards = [];
let switches = [];
let exit = {};

function loadLevel(n) {

    level = n;

    player.x = 50;
    player.y = 400;
    player.velocityY = 0;

    energy = 100;

    if (level === 1) {

        platforms = [
            {x: 0, y: 460, w: 900, h: 40},
            {x: 180, y: 370, w: 140, h: 15},
            {x: 400, y: 300, w: 140, h: 15},
            {x: 620, y: 370, w: 140, h: 15}
        ];

        cells = [
            {x: 220, y: 335},
            {x: 440, y: 265},
            {x: 670, y: 335},
            {x: 820, y: 420}
        ];

        hazards = [
            {x: 340, y: 445, w: 45, h: 15},
            {x: 550, y: 445, w: 45, h: 15}
        ];

        switches = [];

        exit = {x: 830, y: 400, w: 40, h: 60};

    } else {

        platforms = [
            {x: 0, y: 460, w: 900, h: 40},
            {x: 120, y: 370, w: 120, h: 15},
            {x: 320, y: 300, w: 120, h: 15},
            {x: 530, y: 370, w: 120, h: 15},
            {x: 730, y: 300, w: 150, h: 15}
        ];

        cells = [
            {x: 160, y: 335},
            {x: 360, y: 265},
            {x: 570, y: 335},
            {x: 780, y: 265},
            {x: 450, y: 420}
        ];

        hazards = [
            {x: 250, y: 445, w: 50, h: 15},
            {x: 460, y: 445, w: 50, h: 15},
            {x: 670, y: 445, w: 50, h: 15}
        ];

        switches = [
            {x: 350, y: 260, active: false},
            {x: 780, y: 260, active: false}
        ];

        exit = {x: 830, y: 400, w: 40, h: 60};
    }

    updateHUD();
}

function updateHUD() {
    scoreText.textContent = score;
    energyText.textContent = energy;
    timerText.textContent = time;
}

function collision(a, b) {
    return a.x < b.x + b.w &&
           a.x + a.width > b.x &&
           a.y < b.y + b.h &&
           a.y + a.height > b.y;
}

function jump() {
    if (player.y + player.height >= 460 && running) {
        player.velocityY = -14;
    }
}

function dash() {
    if (energy >= 25 && !player.dashCooldown && running) {

        energy -= 25;

        player.x += keys.ArrowLeft || keys.a ? -130 : 130;

        player.x = Math.max(0, Math.min(870, player.x));

        player.dashCooldown = true;

        setTimeout(() => {
            player.dashCooldown = false;
        }, 400);

        updateHUD();
    }
}

function update() {

    if (!running || gameOver) return;

    if (keys.ArrowLeft || keys.a) {
        player.x -= player.speed;
    }

    if (keys.ArrowRight || keys.d) {
        player.x += player.speed;
    }

    player.x = Math.max(0, Math.min(870, player.x));

    player.velocityY += 0.6;
    player.y += player.velocityY;

    let grounded = false;

    platforms.forEach(p => {

        if (
            player.x + player.width > p.x &&
            player.x < p.x + p.w &&
            player.y + player.height >= p.y &&
            player.y + player.height <= p.y + 20 &&
            player.velocityY >= 0
        ) {
            player.y = p.y - player.height;
            player.velocityY = 0;
            grounded = true;
        }

    });

    if (player.y > 500) {
        resetPlayer();
    }

    cells = cells.filter(cell => {

        let hit =
            player.x < cell.x + 12 &&
            player.x + player.width > cell.x - 12 &&
            player.y < cell.y + 12 &&
            player.y + player.height > cell.y - 12;

        if (hit) {
            energy = Math.min(100, energy + 35);
            score += 100;
            updateHUD();
            return false;
        }

        return true;
    });

    hazards.forEach(h => {

        if (collision(player, {
            x: h.x,
            y: h.y,
            width: h.w,
            height: h.h
        })) {
            resetPlayer();
        }

    });

    switches.forEach(s => {

        if (!s.active && collision(player, {
            x: s.x,
            y: s.y,
            width: 25,
            height: 30
        })) {
            s.active = true;
            score += 150;
            updateHUD();
        }

    });

    let switchesReady = switches.every(s => s.active);

    if (
        collision(player, {
            x: exit.x,
            y: exit.y,
            width: exit.w,
            height: exit.h
        }) &&
        switchesReady
    ) {
        completeLevel();
    }

    updateHUD();
}

function resetPlayer() {
    player.x = 50;
    player.y = 400;
    player.velocityY = 0;
    energy = Math.max(35, energy - 15);
    updateHUD();
}

function completeLevel() {

    running = false;

    if (level === 1) {

        message.textContent = "LEVEL 1 COMPLETED! Start Level 2.";

        document.getElementById("startBtn").textContent =
            "START LEVEL 2";

        level = 1;

    } else {

        message.textContent =
            "CONGRATULATIONS! YOU COMPLETED DASH REACTOR!";

        gameOver = true;

        document.getElementById("startBtn").textContent =
            "PLAY AGAIN";
    }
}

function draw() {

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.fillStyle = "#0b1930";
    ctx.fillRect(0, 0, 900, 500);

    // Platforms
    platforms.forEach(p => {

        ctx.fillStyle = "#42617f";
        ctx.fillRect(p.x, p.y, p.w, p.h);

        ctx.fillStyle = "#00eaff";
        ctx.fillRect(p.x, p.y, p.w, 4);

    });

    // Energy cells
    cells.forEach(c => {

        ctx.fillStyle = "#65ffb8";
        ctx.shadowColor = "#65ffb8";
        ctx.shadowBlur = 15;

        ctx.beginPath();
        ctx.arc(c.x, c.y, 10, 0, Math.PI * 2);
        ctx.fill();

        ctx.shadowBlur = 0;

    });

    // Hazards
    hazards.forEach(h => {

        ctx.fillStyle = "#ff477e";
        ctx.fillRect(h.x, h.y, h.w, h.h);

    });

    // Switches
    switches.forEach(s => {

        ctx.fillStyle = s.active ? "#65ffb8" : "#ffca55";
        ctx.fillRect(s.x, s.y, 25, 30);

    });

    // Exit
    ctx.strokeStyle = "#a58bff";
    ctx.lineWidth = 5;
    ctx.strokeRect(exit.x, exit.y, exit.w, exit.h);

    // Player
    ctx.fillStyle = "#00eaff";
    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 15;

    ctx.fillRect(
        player.x,
        player.y,
        player.width,
        player.height
    );

    ctx.shadowBlur = 0;

    ctx.fillStyle = "white";
    ctx.fillRect(player.x + 6, player.y + 8, 5, 5);
    ctx.fillRect(player.x + 19, player.y + 8, 5, 5);

    ctx.fillStyle = "white";
    ctx.font = "16px Arial";

    ctx.fillText("LEVEL " + level, 20, 30);
    ctx.fillText("DASH REACTOR", 380, 30);
}

function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}

function startGame() {

    if (gameOver) {
        score = 0;
        time = 0;
        gameOver = false;
        loadLevel(1);
    } else if (level === 1 && message.textContent.includes("LEVEL 1 COMPLETED")) {
        loadLevel(2);
    }

    running = true;
    message.textContent = "Collect energy cells and reach the exit!";
}

function restartGame() {
    running = false;
    gameOver = false;
    score = 0;
    time = 0;
    loadLevel(1);
    message.textContent = "Game restarted!";
}

document.addEventListener("keydown", e => {

    keys[e.key] = true;
    keys[e.key.toLowerCase()] = true;

    if (e.code === "Space" || e.key === "ArrowUp") {
        jump();
    }

    if (e.key === "Shift") {
        dash();
    }

    if (e.key.toLowerCase() === "r") {
        restartGame();
    }

});

document.addEventListener("keyup", e => {
    keys[e.key] = false;
    keys[e.key.toLowerCase()] = false;
});

document.getElementById("startBtn").onclick = startGame;
document.getElementById("restartBtn").onclick = restartGame;

setInterval(() => {
    if (running) {
        time++;
        updateHUD();
    }
}, 1000);

loadLevel(1);
gameLoop();