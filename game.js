/* =========================================================
   MINI SUPER MARIO RUNNER
   JAVASCRIPT GAME ENGINE
========================================================= */


/* =========================================================
   CANVAS
========================================================= */

const canvas =
    document.getElementById("gameCanvas");

const ctx =
    canvas.getContext("2d");


/* =========================================================
   HTML ELEMENTS
========================================================= */

const scoreText =
    document.getElementById("score");

const timeText =
    document.getElementById("time");

const livesText =
    document.getElementById("lives");

const speedText =
    document.getElementById("speed");

const startBtn =
    document.getElementById("startBtn");

const jumpBtn =
    document.getElementById("jumpBtn");

const soundBtn =
    document.getElementById("soundBtn");

const gameMessage =
    document.getElementById("gameMessage");

const resultTitle =
    document.getElementById("resultTitle");

const resultDescription =
    document.getElementById("resultDescription");

const finalScore =
    document.getElementById("finalScore");

const resultWarning =
    document.getElementById("resultWarning");

const restartBtn =
    document.getElementById("restartBtn");


/* =========================================================
   GAME SETTINGS
========================================================= */

const GAME_TIME = 60;

const MAX_LIVES = 3;

let gameRunning = false;

let gameFinished = false;

let score = 0;

let lives = MAX_LIVES;

let remainingTime = GAME_TIME;

let gameStartTime = 0;

let lastFrameTime = 0;

let animationId = null;

let obstacleTimer = null;

let coinTimer = null;

let soundEnabled = true;


/* =========================================================
   AUDIO
========================================================= */

let audioContext = null;

let musicTimer = null;


/* =========================================================
   CREATE AUDIO
========================================================= */

function createAudio() {

    if (!audioContext) {

        audioContext =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

    }


    if (
        audioContext.state ===
        "suspended"
    ) {

        audioContext.resume();

    }

}


/* =========================================================
   SOUND EFFECT
========================================================= */

function playSound(type) {

    if (!soundEnabled) return;


    createAudio();


    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    let frequency = 400;

    let duration = 0.1;

    let wave = "square";


    if (type === "jump") {

        frequency = 550;

        duration = 0.12;

    }


    if (type === "coin") {

        frequency = 900;

        duration = 0.12;

        wave = "sine";

    }


    if (type === "hit") {

        frequency = 120;

        duration = 0.3;

        wave = "sawtooth";

    }


    if (type === "gameover") {

        frequency = 180;

        duration = 0.8;

        wave = "triangle";

    }


    if (type === "win") {

        frequency = 700;

        duration = 0.7;

        wave = "sine";

    }


    oscillator.type = wave;


    oscillator.frequency.setValueAtTime(
        frequency,
        audioContext.currentTime
    );


    gain.gain.setValueAtTime(
        0.07,
        audioContext.currentTime
    );


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
    );


    oscillator.start();


    oscillator.stop(
        audioContext.currentTime + duration
    );

}


/* =========================================================
   BACKGROUND MUSIC
========================================================= */

function startBackgroundMusic() {

    if (!soundEnabled) return;


    stopBackgroundMusic();


    createAudio();


    musicTimer =
        setInterval(() => {

            if (
                gameRunning &&
                soundEnabled
            ) {

                playMusicNote();

            }

        }, 700);

}


/* =========================================================
   MUSIC NOTE
========================================================= */

function playMusicNote() {

    if (!audioContext) return;


    const oscillator =
        audioContext.createOscillator();

    const gain =
        audioContext.createGain();


    oscillator.connect(gain);

    gain.connect(
        audioContext.destination
    );


    const notes = [

        261.63,
        329.63,
        392.00,
        523.25

    ];


    const note =
        notes[
            Math.floor(
                Math.random() *
                notes.length
            )
        ];


    oscillator.type =
        "triangle";

    oscillator.frequency.value =
        note;


    gain.gain.value =
        0.025;


    gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.3
    );


    oscillator.start();


    oscillator.stop(
        audioContext.currentTime + 0.3
    );

}


/* =========================================================
   STOP MUSIC
========================================================= */

function stopBackgroundMusic() {

    if (musicTimer) {

        clearInterval(musicTimer);

        musicTimer = null;

    }

}


/* =========================================================
   PLAYER
========================================================= */

const player = {

    x: 120,

    y: 362,

    width: 42,

    height: 58,

    velocityY: 0,

    gravity: 0.8,

    jumpPower: -16,

    onGround: true,

    invincible: false,

    invincibleTime: 0

};


/* =========================================================
   WORLD
========================================================= */

const ground = {

    y: 420,

    height: 80

};


let clouds = [];

let birds = [];

let obstacles = [];

let coins = [];


/* =========================================================
   FUNCTION #1
   RANDOM OBSTACLE TIME
========================================================= */

/*
    สุ่มเวลาสร้างอุปสรรค

    ทุกครั้งจะสุ่มใหม่
    ตั้งแต่ 700 - 2200 milliseconds
*/

function getRandomObstacleTime() {

    const minimum = 700;

    const maximum = 2200;


    return Math.floor(

        Math.random() *
        (maximum - minimum + 1)
        + minimum

    );

}


/* =========================================================
   SCHEDULE OBSTACLE
========================================================= */

function scheduleNextObstacle() {

    if (!gameRunning) return;


    const randomTime =
        getRandomObstacleTime();


    obstacleTimer =
        setTimeout(() => {

            if (!gameRunning)
                return;


            createRandomObstacle();


            scheduleNextObstacle();


        }, randomTime);

}


/* =========================================================
   CREATE RANDOM OBSTACLE
========================================================= */

function createRandomObstacle() {

    const types = [

        "pipe",
        "rock",
        "enemy",
        "bird"

    ];


    const type =
        types[
            Math.floor(
                Math.random() *
                types.length
            )
        ];


    const obstacle = {

        type: type,

        x: canvas.width + 50,

        y: 0,

        width: 45,

        height: 45

    };


    if (type === "pipe") {

        obstacle.width = 48;

        obstacle.height = 65;

        obstacle.y =
            ground.y -
            obstacle.height;

    }


    else if (type === "rock") {

        obstacle.width = 48;

        obstacle.height = 42;

        obstacle.y =
            ground.y -
            obstacle.height;

    }


    else if (type === "enemy") {

        obstacle.width = 45;

        obstacle.height = 45;

        obstacle.y =
            ground.y -
            obstacle.height;

    }


    else if (type === "bird") {

        obstacle.width = 52;

        obstacle.height = 32;

        obstacle.y =
            250 +
            Math.random() * 80;

    }


    obstacles.push(
        obstacle
    );

}


/* =========================================================
   CREATE COIN
========================================================= */

function createCoin() {

    coins.push({

        x: canvas.width + 30,

        y:
            220 +
            Math.random() * 140,

        radius: 12

    });

}


/* =========================================================
   SCHEDULE COIN
========================================================= */

function scheduleCoin() {

    if (!gameRunning) return;


    const randomTime =
        900 +
        Math.random() * 1200;


    coinTimer =
        setTimeout(() => {

            if (!gameRunning)
                return;


            createCoin();

            scheduleCoin();

        }, randomTime);

}


/* =========================================================
   CREATE CLOUDS
========================================================= */

function createClouds() {

    clouds = [];


    for (
        let i = 0;
        i < 8;
        i++
    ) {

        clouds.push({

            x:
                i * 160 +
                Math.random() * 100,

            y:
                50 +
                Math.random() * 130,

            size:
                0.7 +
                Math.random() * 0.7,

            speed:
                0.2 +
                Math.random() * 0.3

        });

    }

}


/* =========================================================
   CREATE BIRDS
========================================================= */

function createBirds() {

    birds = [];


    for (
        let i = 0;
        i < 3;
        i++
    ) {

        birds.push({

            x:
                300 +
                i * 350,

            y:
                100 +
                Math.random() * 150,

            speed:
                0.8 +
                Math.random(),

            wing: 0

        });

    }

}


/* =========================================================
   JUMP
========================================================= */

function jump() {

    if (!gameRunning)
        return;


    if (player.onGround) {

        player.velocityY =
            player.jumpPower;

        player.onGround =
            false;

        playSound("jump");

    }

}


/* =========================================================
   KEYBOARD
========================================================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (
            event.code === "Space" ||
            event.code === "ArrowUp"
        ) {

            event.preventDefault();

            jump();

        }

    }
);


/* =========================================================
   JUMP BUTTON
========================================================= */

jumpBtn.addEventListener(
    "click",
    jump
);


/* =========================================================
   PLAYER UPDATE
========================================================= */

function updatePlayer(deltaTime) {

    player.velocityY +=
        player.gravity;


    player.y +=
        player.velocityY;


    if (
        player.y +
        player.height >=
        ground.y
    ) {

        player.y =
            ground.y -
            player.height;

        player.velocityY =
            0;

        player.onGround =
            true;

    }


    if (player.invincible) {

        player.invincibleTime -=
            deltaTime;


        if (
            player.invincibleTime <= 0
        ) {

            player.invincible =
                false;

        }

    }

}


/* =========================================================
   UPDATE OBSTACLES
========================================================= */

function updateObstacles() {

    const speed =
        6 +
        (GAME_TIME -
            remainingTime) *
        0.08;


    obstacles.forEach(
        obstacle => {

            obstacle.x -=
                speed;

        }
    );


    obstacles =
        obstacles.filter(
            obstacle =>
                obstacle.x > -100
        );

}


/* =========================================================
   UPDATE COINS
========================================================= */

function updateCoins() {

    const speed =
        6 +
        (GAME_TIME -
            remainingTime) *
        0.08;


    coins.forEach(
        coin => {

            coin.x -= speed;

        }
    );


    coins =
        coins.filter(
            coin =>
                coin.x > -50
        );

}


/* =========================================================
   UPDATE CLOUDS
========================================================= */

function updateClouds() {

    clouds.forEach(
        cloud => {

            cloud.x -=
                cloud.speed;


            if (
                cloud.x < -150
            ) {

                cloud.x =
                    canvas.width + 100;

            }

        }
    );

}


/* =========================================================
   UPDATE BIRDS
========================================================= */

function updateBirds() {

    birds.forEach(
        bird => {

            bird.x -=
                bird.speed;

            bird.wing +=
                0.1;


            if (
                bird.x < -100
            ) {

                bird.x =
                    canvas.width + 100;

                bird.y =
                    100 +
                    Math.random() * 150;

            }

        }
    );

}


/* =========================================================
   COLLISION
========================================================= */

function isColliding(a, b) {

    return (

        a.x <
        b.x + b.width &&

        a.x + a.width >
        b.x &&

        a.y <
        b.y + b.height &&

        a.y + a.height >
        b.y

    );

}


/* =========================================================
   OBSTACLE COLLISION
========================================================= */

function checkObstacleCollision() {

    if (player.invincible)
        return;


    for (
        let i = 0;
        i < obstacles.length;
        i++
    ) {

        const obstacle =
            obstacles[i];


        if (
            isColliding(
                player,
                obstacle
            )
        ) {

            loseLife();

            obstacles.splice(
                i,
                1
            );

            return;

        }

    }

}


/* =========================================================
   COIN COLLISION
========================================================= */

function checkCoinCollision() {

    for (
        let i = coins.length - 1;
        i >= 0;
        i--
    ) {

        const coin =
            coins[i];


        const dx =
            player.x +
            player.width / 2 -
            coin.x;


        const dy =
            player.y +
            player.height / 2 -
            coin.y;


        const distance =
            Math.sqrt(
                dx * dx +
                dy * dy
            );


        if (
            distance <
            coin.radius + 25
        ) {

            score += 100;

            coins.splice(
                i,
                1
            );

            playSound("coin");

        }

    }

}


/* =========================================================
   FUNCTION #3
   LIFE SYSTEM
========================================================= */

function loseLife() {

    lives--;


    playSound("hit");


    updateHUD();


    if (lives <= 0) {

        gameOver(

            "💀 GAME OVER",

            "คุณใช้ชีวิตครบทั้ง 3 ครั้งแล้ว"

        );

        return;

    }


    /*
        ทำให้ผู้เล่นกระพริบ
        และป้องกันการชนซ้ำ
    */

    player.invincible =
        true;

    player.invincibleTime =
        1200;

}


/* =========================================================
   FUNCTION #2
   60 SECOND TIMER
========================================================= */

function updateTimer() {

    const elapsed =
        Math.floor(

            (
                performance.now() -
                gameStartTime
            ) / 1000

        );


    remainingTime =
        Math.max(
            0,
            GAME_TIME - elapsed
        );


    timeText.textContent =
        remainingTime;


    if (
        remainingTime <= 0
    ) {

        gameWin();

    }

}


/* =========================================================
   GAME WIN
========================================================= */

function gameWin() {

    if (!gameRunning)
        return;


    gameRunning =
        false;

    gameFinished =
        true;


    clearTimeout(
        obstacleTimer
    );

    clearTimeout(
        coinTimer
    );


    stopBackgroundMusic();


    playSound("win");


    score =
        Math.floor(score) +
        500;


    showResult(

        "🎉 YOU WIN!",

        "สุดยอด! คุณอยู่รอดครบ 60 วินาที",

        "โบนัสสำหรับการอยู่รอดครบเวลา +500 คะแนน"

    );

}


/* =========================================================
   GAME OVER
========================================================= */

function gameOver(
    title,
    description
) {

    gameRunning =
        false;

    gameFinished =
        true;


    clearTimeout(
        obstacleTimer
    );

    clearTimeout(
        coinTimer
    );


    stopBackgroundMusic();


    playSound("gameover");


    score =
        Math.floor(score);


    showResult(

        title,

        description,

        "กดปุ่ม 🔄 เล่นเกมอีกครั้ง เพื่อเริ่มรอบใหม่"

    );

}


/* =========================================================
   RESULT SCREEN
========================================================= */

function showResult(
    title,
    description,
    warning
) {

    resultTitle.textContent =
        title;


    resultDescription.textContent =
        description;


    finalScore.textContent =
        score;


    resultWarning.textContent =
        warning;


    gameMessage.style.display =
        "flex";

}


/* =========================================================
   RESET GAME
========================================================= */

function resetGame() {

    score = 0;

    lives = MAX_LIVES;

    remainingTime =
        GAME_TIME;


    obstacles = [];

    coins = [];


    player.x = 120;

    player.y =
        ground.y -
        player.height;

    player.velocityY =
        0;

    player.onGround =
        true;

    player.invincible =
        false;

    player.invincibleTime =
        0;


    clearTimeout(
        obstacleTimer
    );

    clearTimeout(
        coinTimer
    );


    gameFinished =
        false;

}


/* =========================================================
   START GAME
   เล่นซ้ำได้ไม่จำกัด
========================================================= */

function startGame() {

    createAudio();


    /*
        Reset ทุกอย่าง
        ทุกครั้งที่เริ่มเกม
    */

    resetGame();


    gameRunning =
        true;


    gameStartTime =
        performance.now();


    lastFrameTime =
        performance.now();


    gameMessage.style.display =
        "none";


    updateHUD();


    startBackgroundMusic();


    /*
        สร้างอุปสรรคแรก
    */

    createRandomObstacle();


    /*
        เริ่มระบบสุ่มอุปสรรค
    */

    scheduleNextObstacle();


    /*
        เริ่มระบบสุ่มเหรียญ
    */

    scheduleCoin();


    /*
        เริ่ม Game Loop
    */

    cancelAnimationFrame(
        animationId
    );


    animationId =
        requestAnimationFrame(
            gameLoop
        );

}


/* =========================================================
   HUD
========================================================= */

function updateHUD() {

    scoreText.textContent =
        Math.floor(score);


    timeText.textContent =
        remainingTime;


    livesText.textContent =

        "❤️".repeat(lives) +

        "🖤".repeat(
            MAX_LIVES - lives
        );


    const speed =

        (
            1 +
            (GAME_TIME -
                remainingTime) /
            120
        ).toFixed(1);


    speedText.textContent =
        speed + "x";

}


/* =========================================================
   DRAW BACKGROUND
========================================================= */

function drawBackground() {

    /*
        Sky
    */

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            canvas.height
        );


    gradient.addColorStop(
        0,
        "#4dabf7"
    );


    gradient.addColorStop(
        1,
        "#d0ebff"
    );


    ctx.fillStyle =
        gradient;


    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    /*
        Sun
    */

    ctx.beginPath();


    ctx.arc(
        820,
        80,
        45,
        0,
        Math.PI * 2
    );


    ctx.fillStyle =
        "#ffd43b";


    ctx.fill();


    /*
        Mountains
    */

    ctx.fillStyle =
        "#74c69d";


    ctx.beginPath();


    ctx.moveTo(
        0,
        420
    );


    ctx.lineTo(
        150,
        280
    );


    ctx.lineTo(
        300,
        420
    );


    ctx.lineTo(
        440,
        260
    );


    ctx.lineTo(
        650,
        420
    );


    ctx.lineTo(
        800,
        290
    );


    ctx.lineTo(
        1000,
        420
    );


    ctx.closePath();


    ctx.fill();


    /*
        Grass
    */

    ctx.fillStyle =
        "#52b788";


    ctx.fillRect(
        0,
        ground.y - 12,
        canvas.width,
        12
    );


    /*
        Ground
    */

    ctx.fillStyle =
        "#8d5524";


    ctx.fillRect(
        0,
        ground.y,
        canvas.width,
        ground.height
    );


    /*
        Ground Pattern
    */

    for (
        let x = 0;
        x < canvas.width;
        x += 40
    ) {

        ctx.fillStyle =
            x % 80 === 0
                ? "#a66a35"
                : "#7a461f";


        ctx.fillRect(
            x,
            ground.y + 18,
            20,
            8
        );

    }

}


/* =========================================================
   DRAW CLOUD
========================================================= */

function drawCloud(cloud) {

    ctx.save();


    ctx.translate(
        cloud.x,
        cloud.y
    );


    ctx.scale(
        cloud.size,
        cloud.size
    );


    ctx.fillStyle =
        "rgba(255,255,255,.85)";


    ctx.beginPath();


    ctx.arc(
        30,
        30,
        25,
        0,
        Math.PI * 2
    );


    ctx.arc(
        60,
        20,
        35,
        0,
        Math.PI * 2
    );


    ctx.arc(
        95,
        32,
        27,
        0,
        Math.PI * 2
    );


    ctx.fillRect(
        25,
        30,
        80,
        30
    );


    ctx.fill();


    ctx.restore();

}


/* =========================================================
   DRAW BIRD
========================================================= */

function drawBird(bird) {

    ctx.strokeStyle =
        "#343a40";


    ctx.lineWidth =
        4;


    ctx.beginPath();


    const wing =
        Math.sin(
            bird.wing
        ) * 8;


    ctx.moveTo(
        bird.x,
        bird.y
    );


    ctx.quadraticCurveTo(

        bird.x + 10,

        bird.y + wing,

        bird.x + 20,

        bird.y

    );


    ctx.moveTo(
        bird.x + 20,
        bird.y
    );


    ctx.quadraticCurveTo(

        bird.x + 30,

        bird.y + wing,

        bird.x + 40,

        bird.y

    );


    ctx.stroke();

}


/* =========================================================
   DRAW PLAYER
========================================================= */

function drawPlayer() {

    /*
        กระพริบเมื่อโดนชน
    */

    if (

        player.invincible &&

        Math.floor(
            performance.now() / 100
        ) % 2 === 0

    ) {

        return;

    }


    const x =
        player.x;

    const y =
        player.y;


    /*
        หมวก
    */

    ctx.fillStyle =
        "#e03131";


    ctx.fillRect(
        x + 7,
        y,
        30,
        12
    );


    ctx.fillRect(
        x + 2,
        y + 9,
        38,
        8
    );


    /*
        หน้า
    */

    ctx.fillStyle =
        "#ffd8a8";


    ctx.fillRect(
        x + 9,
        y + 17,
        25,
        22
    );


    /*
        เสื้อ
    */

    ctx.fillStyle =
        "#e03131";


    ctx.fillRect(
        x + 6,
        y + 37,
        31,
        14
    );


    /*
        เอี๊ยม
    */

    ctx.fillStyle =
        "#1971c2";


    ctx.fillRect(
        x + 10,
        y + 43,
        24,
        10
    );


    /*
        ขา
    */

    ctx.fillStyle =
        "#7950f2";


    ctx.fillRect(
        x + 7,
        y + 52,
        12,
        6
    );


    ctx.fillRect(
        x + 26,
        y + 52,
        12,
        6
    );


    /*
        ตา
    */

    ctx.fillStyle =
        "#212529";


    ctx.fillRect(
        x + 25,
        y + 23,
        4,
        6
    );

}


/* =========================================================
   DRAW OBSTACLE
========================================================= */

function drawObstacle(obstacle) {

    const x =
        obstacle.x;

    const y =
        obstacle.y;


    /* PIPE */

    if (
        obstacle.type === "pipe"
    ) {

        ctx.fillStyle =
            "#2f9e44";


        ctx.fillRect(
            x + 7,
            y + 10,
            34,
            55
        );


        ctx.fillRect(
            x,
            y,
            48,
            16
        );


        ctx.fillStyle =
            "#40c057";


        ctx.fillRect(
            x + 5,
            y + 3,
            12,
            55
        );

    }


    /* ROCK */

    else if (
        obstacle.type === "rock"
    ) {

        ctx.fillStyle =
            "#868e96";


        ctx.beginPath();


        ctx.moveTo(
            x,
            ground.y
        );


        ctx.lineTo(
            x + 10,
            y + 10
        );


        ctx.lineTo(
            x + 32,
            y
        );


        ctx.lineTo(
            x + 48,
            ground.y
        );


        ctx.closePath();


        ctx.fill();

    }


    /* ENEMY */

    else if (
        obstacle.type === "enemy"
    ) {

        ctx.fillStyle =
            "#8d3c2f";


        ctx.beginPath();


        ctx.arc(
            x + 22,
            y + 22,
            22,
            0,
            Math.PI * 2
        );


        ctx.fill();


        ctx.fillStyle =
            "white";


        ctx.fillRect(
            x + 10,
            y + 15,
            7,
            8
        );


        ctx.fillRect(
            x + 28,
            y + 15,
            7,
            8
        );


        ctx.fillStyle =
            "#212529";


        ctx.fillRect(
            x + 13,
            y + 18,
            4,
            4
        );


        ctx.fillRect(
            x + 28,
            y + 18,
            4,
            4
        );

    }


    /* BIRD */

    else if (
        obstacle.type === "bird"
    ) {

        ctx.fillStyle =
            "#343a40";


        ctx.beginPath();


        ctx.arc(
            x + 25,
            y + 15,
            12,
            0,
            Math.PI * 2
        );


        ctx.fill();


        ctx.strokeStyle =
            "#212529";


        ctx.lineWidth =
            5;


        ctx.beginPath();


        ctx.moveTo(
            x + 20,
            y + 15
        );


        ctx.lineTo(
            x,
            y + 5
        );


        ctx.moveTo(
            x + 30,
            y + 15
        );


        ctx.lineTo(
            x + 50,
            y + 5
        );


        ctx.stroke();

    }

}


/* =========================================================
   DRAW COIN
========================================================= */

function drawCoin(coin) {

    ctx.beginPath();


    ctx.arc(
        coin.x,
        coin.y,
        coin.radius,
        0,
        Math.PI * 2
    );


    ctx.fillStyle =
        "#ffd43b";


    ctx.fill();


    ctx.strokeStyle =
        "#f08c00";


    ctx.lineWidth =
        3;


    ctx.stroke();


    ctx.fillStyle =
        "#fff3bf";


    ctx.fillRect(
        coin.x - 3,
        coin.y - 7,
        6,
        14
    );

}


/* =========================================================
   DRAW GAME
========================================================= */

function drawGame() {

    drawBackground();


    clouds.forEach(
        drawCloud
    );


    birds.forEach(
        drawBird
    );


    coins.forEach(
        drawCoin
    );


    obstacles.forEach(
        drawObstacle
    );


    drawPlayer();

}


/* =========================================================
   SCORE
========================================================= */

function updateScore() {

    if (!gameRunning)
        return;


    /*
        คะแนนจากการอยู่รอด
    */

    score += 0.15;


    scoreText.textContent =
        Math.floor(score);

}


/* =========================================================
   MAIN GAME LOOP
========================================================= */

function gameLoop(currentTime) {

    if (!gameRunning) {

        drawGame();

        return;

    }


    const deltaTime =
        currentTime -
        lastFrameTime;


    lastFrameTime =
        currentTime;


    /*
        Update Game
    */

    updateTimer();

    updatePlayer(
        deltaTime
    );

    updateObstacles();

    updateCoins();

    updateClouds();

    updateBirds();


    /*
        Collision
    */

    checkObstacleCollision();

    checkCoinCollision();


    /*
        Score
    */

    updateScore();


    /*
        HUD
    */

    updateHUD();


    /*
        Draw
    */

    drawGame();


    /*
        Continue
    */

    if (gameRunning) {

        animationId =
            requestAnimationFrame(
                gameLoop
            );

    }

}


/* =========================================================
   START BUTTON
========================================================= */

startBtn.addEventListener(
    "click",
    startGame
);


/* =========================================================
   RESTART BUTTON
========================================================= */

restartBtn.addEventListener(
    "click",
    startGame
);


/* =========================================================
   SOUND BUTTON
========================================================= */

soundBtn.addEventListener(
    "click",
    function() {

        soundEnabled =
            !soundEnabled;


        if (soundEnabled) {

            soundBtn.textContent =
                "🔊 เสียง: เปิด";


            if (gameRunning) {

                startBackgroundMusic();

            }

        }

        else {

            soundBtn.textContent =
                "🔇 เสียง: ปิด";


            stopBackgroundMusic();

        }

    }
);


/* =========================================================
   INITIALIZE
========================================================= */

createClouds();

createBirds();

updateHUD();

drawGame();


/* =========================================================
   END
========================================================= */