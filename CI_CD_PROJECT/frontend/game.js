// --- Main Menu Navigation ---
const mainMenu = document.getElementById('main-menu');
const gameContainer = document.getElementById('game-container');
const leaderboardContainer = document.getElementById('leaderboard-container');
const startBtn = document.getElementById('start-btn');
const leaderboardBtn = document.getElementById('leaderboard-btn');
const backMenuBtn = document.getElementById('back-menu-btn');
const backMenuBtnLeaderboard = document.getElementById('back-menu-btn-leaderboard');
const gameOverDiv = document.getElementById('game-over');
const scoreForm = document.getElementById('score-form');
const playerNameInput = document.getElementById('player-name');
const leaderboardList = document.getElementById('leaderboard-list');

let score = 0;
let gameActive = false;
let animationId;

startBtn.onclick = () => {
    mainMenu.style.display = 'none';
    leaderboardContainer.style.display = 'none';
    gameContainer.style.display = '';
    gameOverDiv.style.display = 'none';
    startGame();
};
leaderboardBtn.onclick = () => {
    mainMenu.style.display = 'none';
    gameContainer.style.display = 'none';
    leaderboardContainer.style.display = '';
    fetchLeaderboard();
};
if (backMenuBtn) backMenuBtn.onclick = () => {
    gameContainer.style.display = 'none';
    mainMenu.style.display = '';
};
if (backMenuBtnLeaderboard) backMenuBtnLeaderboard.onclick = () => {
    leaderboardContainer.style.display = 'none';
    mainMenu.style.display = '';
};

// --- Game Logic (Football Flappy Bird) ---
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');

// Reduced difficulty
const GRAVITY = 0.32; // Lower gravity
const JUMP = -7;      // Slightly less jump
const BALL_RADIUS = 20;
const GAP = 200;      // Wider gap
const OBSTACLE_WIDTH = 70; // Wider obstacles (goalposts)
const OBSTACLE_SPEED = 1.7; // Slower speed

let ball, obstacles;

function startGame() {
    score = 0;
    ball = { x: 80, y: canvas.height / 2, vy: 0 };
    obstacles = [];
    gameActive = true;
    document.onkeydown = (e) => {
        if (e.code === 'Space' && gameActive) ball.vy = JUMP;
    };
    canvas.onclick = () => { if (gameActive) ball.vy = JUMP; };
    loop();
}

function drawFootball(x, y, r) {
    // Draw football (soccer ball)
    ctx.save();
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fillStyle = '#fff';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = '#222';
    ctx.stroke();
    ctx.closePath();
    // Draw pentagons (simple pattern)
    ctx.beginPath();
    ctx.arc(x, y, r * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = '#222';
    ctx.fill();
    ctx.closePath();
    ctx.restore();
}

function drawGoalpost(x, top, gap, width) {
    // Draw top post
    ctx.fillStyle = '#e0e0e0';
    ctx.fillRect(x, 0, width, top);
    // Draw bottom post
    ctx.fillRect(x, top + gap, width, canvas.height - top - gap);
    // Draw crossbars (top and bottom)
    ctx.fillStyle = '#bdbdbd';
    ctx.fillRect(x - 5, top - 10, width + 10, 10); // Top crossbar
    ctx.fillRect(x - 5, top + gap, width + 10, 10); // Bottom crossbar
}

function loop() {
    animationId = requestAnimationFrame(loop);
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    // Draw background (football field)
    drawFootballField();
    // Draw football (player)
    drawFootball(ball.x, ball.y, BALL_RADIUS);
    // Ball physics
    ball.vy += GRAVITY;
    ball.y += ball.vy;
    // Obstacles (goalposts)
    if (obstacles.length === 0 || obstacles[obstacles.length - 1].x < canvas.width - 220) {
        const top = Math.random() * (canvas.height - GAP - 120) + 40;
        obstacles.push({ x: canvas.width, top, scored: false });
    }
    for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        o.x -= OBSTACLE_SPEED;
        drawGoalpost(o.x, o.top, GAP, OBSTACLE_WIDTH);
        // Score: increment only once when the football passes the obstacle
        if (!o.scored && o.x + OBSTACLE_WIDTH < ball.x - BALL_RADIUS) {
            score++;
            o.scored = true;
        }
        // Collision
        if (
            ball.x + BALL_RADIUS > o.x && ball.x - BALL_RADIUS < o.x + OBSTACLE_WIDTH &&
            (ball.y - BALL_RADIUS < o.top || ball.y + BALL_RADIUS > o.top + GAP)
        ) {
            endGame();
        }
    }
    // Remove off-screen obstacles
    if (obstacles.length && obstacles[0].x < -OBSTACLE_WIDTH) obstacles.shift();
    // Draw score
    ctx.font = '32px Arial';
    ctx.fillStyle = '#ff0000';
    ctx.fillText(score, canvas.width / 2 - 10, 50);
    // Ground/ceiling collision
    if (ball.y + BALL_RADIUS > canvas.height || ball.y - BALL_RADIUS < 0) {
        endGame();
    }
}

function endGame() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    gameOverDiv.style.display = '';
}

// --- Score Submission ---
scoreForm.onsubmit = async (e) => {
    e.preventDefault();
    const playerName = playerNameInput.value.trim();
    if (!playerName) return;
    await fetch('http://localhost:8000/submit_score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ player_name: playerName, score })
    });
    playerNameInput.value = '';
    gameOverDiv.style.display = 'none';
    mainMenu.style.display = '';
};

// --- Leaderboard Fetching ---
async function fetchLeaderboard() {
    leaderboardList.innerHTML = '<li>Loading...</li>';
    const res = await fetch('http://localhost:8000/leaderboard');
    const data = await res.json();
    leaderboardList.innerHTML = '';
    data.forEach((entry, idx) => {
        leaderboardList.innerHTML += `<li><b>${entry.player_name}</b> - ${entry.score}</li>`;
    });
}

// --- Football Field Background ---
function drawFootballField() {
    // Green field
    ctx.fillStyle = '#388e3c';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    // Center circle
    ctx.beginPath();
    ctx.arc(canvas.width / 2, canvas.height / 2, 60, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.closePath();
    // Mid line
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.closePath();
    // Penalty boxes
    ctx.strokeRect(0, canvas.height / 2 - 80, 60, 160);
    ctx.strokeRect(canvas.width - 60, canvas.height / 2 - 80, 60, 160);
} 