
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreDisplay = document.getElementById("score");
const energyDisplay = document.getElementById("energy");
const timerDisplay = document.getElementById("timer");
const levelDisplay = document.getElementById("level");

const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const message = document.getElementById("message");

let level = 1;
let score = 0;
let energy = 100;
let time = 0;
let lives = 3;

let gameRunning = false;
let gameWon = false;
let gameOver = false;

const keys = {};

const player = {
    x: 50,
    y: 410,
    width: 30,
    height: 40,
    speed: 4.5,
    velocityY: 0,
    jumping: false,
    dashCooldown: 0,
    facing: 1
};

const gravity = 0.45;
const jumpPower = -14;
const dashCost = 15;

let platforms = [];
let cells = [];
let hazards = [];
let switches = [];

let exit = {
    x: 830,
    y: 405,
    width: 45,
    height: 60
};

const stars = [];

for (let i = 0; i < 65; i++) {
    stars.push({
        x: (i * 137) % 900,
        y: (i * 79) % 440,
        size: (i % 3) + 1
    });
}

// LEVEL SETUP
function loadLevel(number) {

    level = number;

    player.x = 50;
    player.y = 410;
    player.velocityY = 0;
    player.jumping = false;
    player.dashCooldown = 0;

    energy = 100;
    time = 0;

    if (number === 1) {

        platforms = [
            { x: 0, y: 465, width: 900, height: 35 },
            { x: 150, y: 390, width: 170, height: 15 },
            { x: 370, y: 325, width: 170, height: 15 },
            { x: 610, y: 390, width: 180, height: 15 }
        ];

        cells = [
            { x: 210, y: 350, collected: false },
            { x: 430, y: 285, collected: false },
            { x: 680, y: 350, collected: false }
        ];

        hazards = [
            {
                x: 390, y: 445,
                width: 35, height: 20,
                baseX: 390,
                range: 35,
                speed: 0.8,
                phase: 0
            }
        ];

        switches = [];

    } else {

        platforms = [
            { x: 0, y: 465, width: 900, height: 35 },
            { x: 120, y: 390, width: 180, height: 15 },
            { x: 350, y: 320, width: 190, height: 15 },
            { x: 620, y: 390, width: 180, height: 15 }
        ];

        cells = [
            { x: 180, y: 350, collected: false },
            { x: 420, y: 280, collected: false },
            { x: 680, y: 350, collected: false },
            { x: 800, y: 435, collected: false }
        ];

        hazards = [
            {
                x: 320, y: 445,
                width: 35, height: 20,
                baseX: 320,
                range: 45,
                speed: 1,
                phase: 0
            },
            {
                x: 570, y: 445,
                width: 35, height: 20,
                baseX: 570,
                range: 40,
                speed: 0.8,
                phase: 2
            }
        ];

        switches = [
            { x: 260, y: 435, active: false },
            { x: 700, y: 435, active: false }
        ];
    }

    exit = {
        x: 830,
        y: 405,
        width: 45,
        height: 60
    };

    gameRunning = true;
    gameWon = false;
    gameOver = false;

    levelDisplay.textContent = level;
    message.textContent =
        number === 1
        ? "Level 1: Collect crystals and reach the reactor door!"
        : "Level 2: Activate both switches and escape!";
}

// COLLISION
function collision(a, b) {

    return (
        a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
    );
}

// RESPAWN
function respawn() {

    lives--;

    if (lives <= 0) {
        gameOver = true;
        gameRunning = false;
        message.textContent = "GAME OVER! Press R to try again.";
        return;
    }

    player.x = 50;
    player.y = 410;
    player.velocityY = 0;
    player.jumping = false;

    energy = Math.max(50, energy);
}

// UPDATE GAME
function update() {

    if (!gameRunning || gameWon || gameOver) return;

    time += 1 / 60;

    // LEFT AND RIGHT MOVEMENT
    if (keys["arrowright"]) {
        player.x += player.speed;
        player.facing = 1;
    }

    if (keys["arrowleft"]) {
        player.x -= player.speed;
        player.facing = -1;
    }

    player.x = Math.max(
        0,
        Math.min(canvas.width - player.width, player.x)
    );

    // GRAVITY AND JUMP
    const previousBottom = player.y + player.height;

    player.velocityY += gravity;

    if (keys["arrowdown"] && player.velocityY > 0) {
        player.velocityY += 0.35;
    }

    player.velocityY = Math.min(player.velocityY, 12);
    player.y += player.velocityY;

    player.jumping = true;

    // PLATFORM COLLISION
    for (const platform of platforms) {

        if (
            player.velocityY >= 0 &&
            previousBottom <= platform.y &&
            player.y + player.height >= platform.y &&
            player.x + player.width > platform.x &&
            player.x < platform.x + platform.width
        ) {

            player.y = platform.y - player.height;
            player.velocityY = 0;
            player.jumping = false;
        }
    }

    // FALLING
    if (player.y > canvas.height) {
        respawn();
    }

    if (!gameRunning) return;

    // ENERGY COLLECTION
    for (const cell of cells) {

        if (
            !cell.collected &&
            collision(player, {
                x: cell.x,
                y: cell.y,
                width: 20,
                height: 20
            })
        ) {

            cell.collected = true;
            energy = Math.min(100, energy + 40);
            score += 100;
        }
    }

    // ENERGY RECHARGE
    energy = Math.min(100, energy + 0.15);

    // MOVING LASERS
    for (const hazard of hazards) {

        hazard.x =
            hazard.baseX +
            Math.sin(time * hazard.speed + hazard.phase)
            * hazard.range;

        if (collision(player, hazard)) {
            respawn();
        }
    }

    if (!gameRunning) return;

    // SWITCHES
    for (const sw of switches) {

        if (
            collision(player, {
                x: sw.x,
                y: sw.y,
                width: 30,
                height: 30
            })
        ) {
            sw.active = true;
        }
    }

    // EXIT CHECK
    const allSwitchesActive =
        switches.every(sw => sw.active);

    if (
        collision(player, exit) &&
        (level === 1 || allSwitchesActive)
    ) {

        if (level === 1) {

            score += 300;
            loadLevel(2);

            message.textContent =
                "LEVEL 1 COMPLETE! Welcome to Level 2!";

        } else {

            score += 500;
            gameWon = true;
            gameRunning = false;

            message.textContent =
                "Congratulations! Reactor successfully activated!";
        }
    }

    // HUD
    scoreDisplay.textContent = score;
    energyDisplay.textContent = Math.floor(energy);
    timerDisplay.textContent = Math.floor(time);
}

// DRAW BACKGROUND
function drawBackground() {

    const gradient = ctx.createLinearGradient(
        0, 0, 0, canvas.height
    );

    gradient.addColorStop(0, "#07152f");
    gradient.addColorStop(1, "#101c40");

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 900, 500);

    // STARS
    ctx.fillStyle = "#b5eaff";

    for (const star of stars) {

        ctx.globalAlpha =
            0.4 + Math.sin(Date.now() / 500 + star.x) * 0.3;

        ctx.fillRect(
            star.x,
            star.y,
            star.size,
            star.size
        );
    }

    ctx.globalAlpha = 1;

    // FLOOR GLOW LINES
    ctx.strokeStyle = "#164c7d";
    ctx.lineWidth = 1;

    for (let x = 0; x < 900; x += 50) {
        ctx.beginPath();
        ctx.moveTo(x, 465);
        ctx.lineTo(x, 500);
        ctx.stroke();
    }
}

// DRAW ROBOT
function drawRobot() {

    ctx.save();

    ctx.shadowColor = "#00eaff";
    ctx.shadowBlur = 20;

    // BODY
    ctx.fillStyle = "#00bce8";

    ctx.fillRect(
        player.x + 3,
        player.y + 13,
        24,
        24
    );

    // HEAD
    ctx.fillStyle = "#d9faff";

    ctx.fillRect(
        player.x + 2,
        player.y,
        26,
        17
    );

    // EYES
    ctx.fillStyle = "#006cff";

    ctx.fillRect(
        player.x + 7,
        player.y + 5,
        5,
        5
    );

    ctx.fillRect(
        player.x + 19,
        player.y + 5,
        5,
        5
    );

    // LEGS
    ctx.fillStyle = "#00eaff";

    ctx.fillRect(
        player.x + 5,
        player.y + 36,
        7,
        5
    );

    ctx.fillRect(
        player.x + 19,
        player.y + 36,
        7,
        5
    );

    // ANTENNA
    ctx.strokeStyle = "#00eaff";
    ctx.lineWidth = 3;

    ctx.beginPath();
    ctx.moveTo(player.x + 15, player.y);
    ctx.lineTo(player.x + 15, player.y - 7);
    ctx.stroke();

    ctx.restore();
}

// DRAW GAME
function draw() {

    drawBackground();

    // PLATFORMS
    for (const platform of platforms) {

        ctx.fillStyle = "#174d83";
        ctx.shadowColor = "#00eaff";
        ctx.shadowBlur = 10;

        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            platform.height
        );

        ctx.shadowBlur = 0;

        ctx.fillStyle = "#00eaff";
        ctx.fillRect(
            platform.x,
            platform.y,
            platform.width,
            3
        );
    }

    // ENERGY CRYSTALS
    for (const cell of cells) {

        if (!cell.collected) {

            ctx.save();

            ctx.shadowColor = "#ffcc33";
            ctx.shadowBlur = 20;

            ctx.fillStyle = "#ffcc33";

            ctx.translate(
                cell.x + 10,
                cell.y + 10
            );

            ctx.rotate(Date.now() / 600);

            ctx.fillRect(-7, -7, 14, 14);

            ctx.restore();
        }
    }

    // LASERS
    for (const hazard of hazards) {

        ctx.save();

        ctx.shadowColor = "#ff1744";
        ctx.shadowBlur = 18;

        ctx.fillStyle = "#ff1744";

        ctx.fillRect(
            hazard.x,
            hazard.y,
            hazard.width,
            hazard.height
        );

        ctx.restore();
    }

    // SWITCHES
    for (const sw of switches) {

        ctx.save();

        ctx.shadowColor =
            sw.active ? "#35ff80" : "#ff9933";

        ctx.shadowBlur = 15;

        ctx.fillStyle =
            sw.active ? "#35ff80" : "#ff9933";

        ctx.fillRect(sw.x, sw.y, 30, 30);

        ctx.restore();
    }

    // REACTOR EXIT
    const doorOpen =
        level === 1 ||
        switches.every(sw => sw.active);

    ctx.save();

    ctx.shadowColor = doorOpen ? "#35ff80" : "#ff3355";
    ctx.shadowBlur = 25;

    ctx.fillStyle = doorOpen ? "#35ff80" : "#ff3355";

    ctx.fillRect(
        exit.x,
        exit.y,
        exit.width,
        exit.height
    );

    ctx.fillStyle = "#07152f";

    ctx.fillRect(
        exit.x + 10,
        exit.y + 10,
        25,
        40
    );

    ctx.restore();

    // ROBOT
    drawRobot();

    // LEVEL AND LIVES
    ctx.fillStyle = "white";
    ctx.font = "bold 20px Arial";

    ctx.fillText("LEVEL " + level, 25, 35);
    ctx.fillText("DIFFICULTY: HARD", 25, 65);
    ctx.fillText("LIVES: " + lives, 25, 95);

    if (level === 2) {

        const activeCount =
            switches.filter(sw => sw.active).length;

        ctx.fillText(
            "SWITCHES: " + activeCount + "/2",
            25,
            125
        );
    }

    // WIN SCREEN
    if (gameWon) {

        drawOverlay();

        ctx.fillStyle = "#35ff80";
        ctx.font = "bold 48px Arial";
        ctx.fillText("YOU WIN!", 350, 230);

        ctx.fillStyle = "white";
        ctx.font = "23px Arial";
        ctx.fillText(
            "REACTOR SUCCESSFULLY ACTIVATED!",
            230,
            280
        );

        ctx.fillText(
            "FINAL SCORE: " + score,
            345,
            325
        );
    }

    // GAME OVER SCREEN
    if (gameOver) {

        drawOverlay();

        ctx.fillStyle = "#ff3355";
        ctx.font = "bold 48px Arial";
        ctx.fillText("GAME OVER", 320, 230);

        ctx.fillStyle = "white";
        ctx.font = "22px Arial";
        ctx.fillText(
            "Press R to try again",
            345,
            285
        );
    }

    requestAnimationFrame(draw);
}

function drawOverlay() {

    ctx.fillStyle = "rgba(0,0,0,0.82)";
    ctx.fillRect(0, 0, 900, 500);
}

// KEYBOARD CONTROLS
document.addEventListener("keydown", function(event) {

    const key = event.key.toLowerCase();

    if (
        ["arrowleft", "arrowright", "arrowup", "arrowdown", " "]
        .includes(key)
    ) {
        event.preventDefault();
    }

    if (keys[key]) return;

    keys[key] = true;

    if (!gameRunning) {

        if (key === "r") {
            restartGame();
        }

        return;
    }

    // JUMP
    if (
        key === "arrowup" &&
        !player.jumping
    ) {

        player.velocityY = jumpPower;
        player.jumping = true;
    }

    // DASH
    if (
        key === "shift" &&
        energy >= dashCost &&
        player.dashCooldown <= 0
    ) {

        player.x += player.facing * 110;

        player.x = Math.max(
            0,
            Math.min(
                canvas.width - player.width,
                player.x
            )
        );

        energy -= dashCost;
        player.dashCooldown = 20;
    }
});

document.addEventListener("keyup", function(event) {

    keys[event.key.toLowerCase()] = false;
});

// START GAME
startBtn.addEventListener("click", function() {

    if (!gameRunning) {
        if (gameWon || gameOver) {
            restartGame();
        } else {
            gameRunning = true;
            message.textContent =
                "Game started! Collect crystals and reach the exit!";
        }
    }
});

// RESTART GAME
function restartGame() {

    score = 0;
    lives = 3;

    loadLevel(1);

    scoreDisplay.textContent = score;
    energyDisplay.textContent = energy;
    timerDisplay.textContent = 0;
}

// RESTART BUTTON
restartBtn.addEventListener("click", restartGame);

// INITIALIZE
loadLevel(1);

gameRunning = false;

message.textContent =
    "Press START GAME to begin your mission!";

draw();

setInterval(update, 1000 / 60);
