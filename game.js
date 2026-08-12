// ============================================================
// FLAPPY BEE
// Cute 3D Cartoon Edition
// ============================================================

// ============================================================
// CANVAS
// ============================================================

const canvas = document.getElementById("gameCanvas");

if (!canvas) {
    throw new Error("gameCanvas was not found in index.html");
}

const ctx = canvas.getContext("2d");

canvas.width = 450;
canvas.height = 800;


// ============================================================
// GAME STATES
// ============================================================

const GAME_STATE = {
    START: "start",
    PLAYING: "playing",
    PAUSED: "paused",
    GAME_OVER: "gameover"
};

let gameState = GAME_STATE.START;


// ============================================================
// SCORE
// ============================================================

let score = 0;

let highScore =
    Number(localStorage.getItem("flappyBeeHighScore")) || 0;


// ============================================================
// GAME SETTINGS
// ============================================================

const groundHeight = 70;

const groundY =
    canvas.height - groundHeight;

const branchWidth = 92;

const gap = 230;

const branchSpeed = 3;


// ============================================================
// BEE
// ============================================================

const bee = {

    x: 120,

    y: 390,

    radius: 20,

    velocity: 0,

    gravity: 0.48,

    lift: -8.8,

    rotation: 0,

    wingTime: 0
};


// ============================================================
// BRANCHES
// ============================================================

const branches = [];


// ============================================================
// HONEY
// ============================================================

const honeys = [];

const honeySize = 42;


// ============================================================
// CLOUDS
// ============================================================

const clouds = [

    {
        x: 40,
        y: 145,
        scale: 1,
        speed: 0.25
    },

    {
        x: 300,
        y: 220,
        scale: 0.8,
        speed: 0.18
    },

    {
        x: 190,
        y: 340,
        scale: 0.65,
        speed: 0.15
    },

    {
        x: 410,
        y: 90,
        scale: 0.75,
        speed: 0.2
    }
];


// ============================================================
// SOUNDS
// ============================================================

const flapSound =
    new Audio("assets/sounds/flap.mp3");

const scoreSound =
    new Audio("assets/sounds/score.mp3");

const gameOverSound =
    new Audio("assets/sounds/gameover.mp3");

const honeySound =
    new Audio("assets/sounds/honey.mp3");


function playSound(sound) {

    if (!sound) {
        return;
    }

    sound.currentTime = 0;

    sound.play().catch(() => {});
}


let gameOverSoundPlayed = false;


// ============================================================
// RANDOM HELPER
// ============================================================

function random(min, max) {

    return Math.random() * (max - min) + min;
}


// ============================================================
// ROUND RECTANGLE
// ============================================================

function roundedRect(
    ctx,
    x,
    y,
    width,
    height,
    radius
) {

    const r =
        Math.min(
            radius,
            width / 2,
            height / 2
        );

    ctx.beginPath();

    ctx.moveTo(x + r, y);

    ctx.lineTo(x + width - r, y);

    ctx.quadraticCurveTo(
        x + width,
        y,
        x + width,
        y + r
    );

    ctx.lineTo(
        x + width,
        y + height - r
    );

    ctx.quadraticCurveTo(
        x + width,
        y + height,
        x + width - r,
        y + height
    );

    ctx.lineTo(x + r, y + height);

    ctx.quadraticCurveTo(
        x,
        y + height,
        x,
        y + height - r
    );

    ctx.lineTo(x, y + r);

    ctx.quadraticCurveTo(
        x,
        y,
        x + r,
        y
    );

    ctx.closePath();
}


// ============================================================
// FLAP
// ============================================================

function flap() {

    if (gameState === GAME_STATE.GAME_OVER) {
        return;
    }

    if (gameState === GAME_STATE.PAUSED) {
        return;
    }

    if (gameState === GAME_STATE.START) {

        gameState =
            GAME_STATE.PLAYING;

        score = 0;

        branches.length = 0;

        honeys.length = 0;
    }

    bee.velocity =
        bee.lift;

    playSound(flapSound);
}


// ============================================================
// PAUSE
// ============================================================

function togglePause() {

    if (
        gameState === GAME_STATE.PLAYING
    ) {

        gameState =
            GAME_STATE.PAUSED;

    }

    else if (
        gameState === GAME_STATE.PAUSED
    ) {

        gameState =
            GAME_STATE.PLAYING;
    }
}


// ============================================================
// KEYBOARD
// ============================================================

document.addEventListener(
    "keydown",
    function (event) {

        if (event.code === "Space") {

            event.preventDefault();

            if (
                gameState ===
                GAME_STATE.GAME_OVER
            ) {

                restartGame();

                return;
            }

            flap();
        }


        if (event.code === "KeyP") {

            togglePause();
        }
    }
);


// ============================================================
// POINTER / TOUCH
// ============================================================

canvas.addEventListener(
    "pointerdown",
    function (event) {

        event.preventDefault();

        const rect =
            canvas.getBoundingClientRect();

        const scaleX =
            canvas.width / rect.width;

        const scaleY =
            canvas.height / rect.height;

        const x =
            (event.clientX - rect.left) *
            scaleX;

        const y =
            (event.clientY - rect.top) *
            scaleY;


        // Pause button
        if (
            x >= 375 &&
            x <= 430 &&
            y >= 28 &&
            y <= 83
        ) {

            if (
                gameState ===
                GAME_STATE.PLAYING ||
                gameState ===
                GAME_STATE.PAUSED
            ) {

                togglePause();

                return;
            }
        }


        // Game over
        if (
            gameState ===
            GAME_STATE.GAME_OVER
        ) {

            restartGame();

            return;
        }


        flap();
    }
);


// ============================================================
// CREATE BRANCH
// ============================================================

function createBranch() {

    const minTop = 110;

    const maxTop = 350;

    const topHeight =
        random(
            minTop,
            maxTop
        );


    const branch = {

        x: canvas.width + 30,

        topHeight: topHeight,

        scored: false,

        flowerSide:
            Math.random() > 0.5
                ? 1
                : -1
    };


    branches.push(branch);


    createHoney(branch);
}


// ============================================================
// CREATE HONEY
// ============================================================

function createHoney(branch) {

    const gapTop =
        branch.topHeight;

    const gapBottom =
        branch.topHeight + gap;


    const minY =
        gapTop + 45;

    const maxY =
        gapBottom - 45;


    if (maxY <= minY) {
        return;
    }


    honeys.push({

        x:
            branch.x +
            branchWidth / 2,

        y:
            random(minY, maxY),

        collected: false,

        rotation: 0
    });
}


// ============================================================
// GAME OVER
// ============================================================

function triggerGameOver() {

    if (
        gameState ===
        GAME_STATE.GAME_OVER
    ) {

        return;
    }


    gameState =
        GAME_STATE.GAME_OVER;


    if (!gameOverSoundPlayed) {

        playSound(
            gameOverSound
        );

        gameOverSoundPlayed = true;
    }
}


// ============================================================
// HONEY COLLISION
// ============================================================

function checkHoneyCollision(honey) {

    const dx =
        bee.x - honey.x;

    const dy =
        bee.y - honey.y;

    const distance =
        Math.sqrt(
            dx * dx +
            dy * dy
        );


    return (
        distance <
        bee.radius +
        honeySize / 2
    );
}


// ============================================================
// BRANCH COLLISION
// ============================================================

function checkBranchCollision(branch) {

    const horizontal =
        bee.x + bee.radius >
            branch.x &&
        bee.x - bee.radius <
            branch.x + branchWidth;


    const hitTop =
        bee.y - bee.radius <
        branch.topHeight;


    const hitBottom =
        bee.y + bee.radius >
        branch.topHeight + gap;


    return (
        horizontal &&
        (hitTop || hitBottom)
    );
}


// ============================================================
// UPDATE
// ============================================================

function update() {

    if (
        gameState !==
        GAME_STATE.PLAYING
    ) {

        return;
    }


    // --------------------------------------------------------
    // CLOUDS
    // --------------------------------------------------------

    clouds.forEach(
        function (cloud) {

            cloud.x -=
                cloud.speed;


            if (
                cloud.x <
                -100
            ) {

                cloud.x =
                    canvas.width + 80;
            }
        }
    );


    // --------------------------------------------------------
    // BEE PHYSICS
    // --------------------------------------------------------

    bee.velocity +=
        bee.gravity;

    bee.y +=
        bee.velocity;


    bee.rotation =
        bee.velocity * 0.045;


    bee.rotation =
        Math.max(
            -0.35,
            Math.min(
                0.55,
                bee.rotation
            )
        );


    bee.wingTime += 0.25;


    // --------------------------------------------------------
    // CEILING
    // --------------------------------------------------------

    if (
        bee.y - bee.radius < 0
    ) {

        bee.y =
            bee.radius;

        bee.velocity = 0;
    }


    // --------------------------------------------------------
    // GROUND
    // --------------------------------------------------------

    if (
        bee.y + bee.radius >
        groundY
    ) {

        bee.y =
            groundY -
            bee.radius;

        triggerGameOver();

        return;
    }


    // --------------------------------------------------------
    // CREATE BRANCH
    // --------------------------------------------------------

    if (
        branches.length === 0 ||
        branches[
            branches.length - 1
        ].x <
        canvas.width - 230
    ) {

        createBranch();
    }


    // --------------------------------------------------------
    // MOVE BRANCHES
    // --------------------------------------------------------

    branches.forEach(
        function (branch) {

            branch.x -=
                branchSpeed;


            // Score
            if (
                !branch.scored &&
                branch.x +
                branchWidth <
                bee.x
            ) {

                branch.scored = true;

                score++;

                playSound(
                    scoreSound
                );


                updateHighScore();
            }


            // Collision
            if (
                checkBranchCollision(
                    branch
                )
            ) {

                triggerGameOver();
            }
        }
    );


    // --------------------------------------------------------
    // REMOVE BRANCHES
    // --------------------------------------------------------

    while (
        branches.length > 0 &&
        branches[0].x <
        -branchWidth - 30
    ) {

        branches.shift();
    }


    // --------------------------------------------------------
    // HONEY
    // --------------------------------------------------------

    honeys.forEach(
        function (honey) {

            honey.x -=
                branchSpeed;

            honey.rotation +=
                0.04;


            if (
                !honey.collected &&
                checkHoneyCollision(
                    honey
                )
            ) {

                honey.collected = true;

                score += 5;

                playSound(
                    honeySound
                );

                updateHighScore();
            }
        }
    );


    // --------------------------------------------------------
    // REMOVE HONEY
    // --------------------------------------------------------

    for (
        let i =
        honeys.length - 1;
        i >= 0;
        i--
    ) {

        if (
            honeys[i].collected ||
            honeys[i].x <
            -honeySize
        ) {

            honeys.splice(i, 1);
        }
    }
}


// ============================================================
// HIGH SCORE
// ============================================================

function updateHighScore() {

    if (score > highScore) {

        highScore =
            score;

        localStorage.setItem(
            "flappyBeeHighScore",
            highScore
        );
    }
}


// ============================================================
// DRAW SKY
// ============================================================

function drawSky() {

    const gradient =
        ctx.createLinearGradient(
            0,
            0,
            0,
            canvas.height
        );


    gradient.addColorStop(
        0,
        "#38bff2"
    );

    gradient.addColorStop(
        0.55,
        "#78d9f2"
    );

    gradient.addColorStop(
        1,
        "#c8f0ed"
    );


    ctx.fillStyle =
        gradient;

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );
}


// ============================================================
// DRAW CLOUD
// ============================================================

function drawCloud(
    x,
    y,
    scale
) {

    ctx.save();

    ctx.translate(
        x,
        y
    );

    ctx.scale(
        scale,
        scale
    );


    ctx.shadowColor =
        "rgba(70,130,160,0.18)";

    ctx.shadowBlur = 10;

    ctx.shadowOffsetY = 5;


    const gradient =
        ctx.createLinearGradient(
            0,
            -30,
            0,
            30
        );


    gradient.addColorStop(
        0,
        "#ffffff"
    );

    gradient.addColorStop(
        1,
        "#dff7ff"
    );


    ctx.fillStyle =
        gradient;


    ctx.beginPath();

    ctx.arc(
        -35,
        10,
        22,
        0,
        Math.PI * 2
    );

    ctx.arc(
        -10,
        -5,
        30,
        0,
        Math.PI * 2
    );

    ctx.arc(
        20,
        2,
        25,
        0,
        Math.PI * 2
    );

    ctx.arc(
        42,
        12,
        18,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.restore();
}


// ============================================================
// DRAW CLOUDS
// ============================================================

function drawClouds() {

    clouds.forEach(
        function (cloud) {

            drawCloud(
                cloud.x,
                cloud.y,
                cloud.scale
            );
        }
    );
}


// ============================================================
// DRAW DISTANT HILLS
// ============================================================

function drawHills() {

    // Back hills

    ctx.fillStyle =
        "#70c98a";

    ctx.beginPath();

    ctx.moveTo(
        0,
        650
    );

    ctx.quadraticCurveTo(
        80,
        560,
        160,
        640
    );

    ctx.quadraticCurveTo(
        250,
        535,
        340,
        630
    );

    ctx.quadraticCurveTo(
        400,
        560,
        450,
        610
    );

    ctx.lineTo(
        450,
        800
    );

    ctx.lineTo(
        0,
        800
    );

    ctx.closePath();

    ctx.fill();


    // Front hills

    ctx.fillStyle =
        "#4caf72";

    ctx.beginPath();

    ctx.moveTo(
        0,
        700
    );

    ctx.quadraticCurveTo(
        90,
        600,
        190,
        685
    );

    ctx.quadraticCurveTo(
        290,
        590,
        450,
        680
    );

    ctx.lineTo(
        450,
        800
    );

    ctx.lineTo(
        0,
        800
    );

    ctx.closePath();

    ctx.fill();
}


// ============================================================
// DRAW TREE
// ============================================================

function drawTree(
    x,
    y,
    scale
) {

    ctx.save();

    ctx.translate(
        x,
        y
    );

    ctx.scale(
        scale,
        scale
    );


    // Shadow

    ctx.fillStyle =
        "rgba(0,0,0,0.12)";

    ctx.beginPath();

    ctx.ellipse(
        0,
        5,
        42,
        10,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Trunk

    const trunkGradient =
        ctx.createLinearGradient(
            -14,
            0,
            14,
            0
        );

    trunkGradient.addColorStop(
        0,
        "#6f3c20"
    );

    trunkGradient.addColorStop(
        0.45,
        "#a96330"
    );

    trunkGradient.addColorStop(
        1,
        "#6c391d"
    );


    ctx.fillStyle =
        trunkGradient;

    roundedRect(
        ctx,
        -13,
        -65,
        26,
        70,
        8
    );

    ctx.fill();


    // Leaves

    const leafGradient =
        ctx.createLinearGradient(
            0,
            -120,
            0,
            -40
        );

    leafGradient.addColorStop(
        0,
        "#8ed64b"
    );

    leafGradient.addColorStop(
        1,
        "#348f3b"
    );


    ctx.fillStyle =
        leafGradient;


    const circles = [

        [-35, -70, 28],

        [-15, -90, 30],

        [10, -100, 34],

        [35, -75, 28],

        [0, -60, 35]
    ];


    circles.forEach(
        function (item) {

            ctx.beginPath();

            ctx.arc(
                item[0],
                item[1],
                item[2],
                0,
                Math.PI * 2
            );

            ctx.fill();
        }
    );


    ctx.restore();
}


// ============================================================
// DRAW BACKGROUND TREES
// ============================================================

function drawTrees() {

    drawTree(
        45,
        670,
        0.85
    );

    drawTree(
        410,
        675,
        0.9
    );

    drawTree(
        260,
        690,
        0.65
    );
}


// ============================================================
// DRAW FLOWER
// ============================================================

function drawFlower(
    x,
    y,
    size,
    petalColor
) {

    // Stem

    ctx.strokeStyle =
        "#3c9c3b";

    ctx.lineWidth =
        Math.max(
            2,
            size * 0.12
        );

    ctx.beginPath();

    ctx.moveTo(
        x,
        y + size
    );

    ctx.quadraticCurveTo(
        x - 4,
        y + size / 2,
        x,
        y
    );

    ctx.stroke();


    // Leaf

    ctx.fillStyle =
        "#43a63d";

    ctx.beginPath();

    ctx.ellipse(
        x - size * 0.4,
        y + size * 0.55,
        size * 0.35,
        size * 0.15,
        -0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Petals

    ctx.fillStyle =
        petalColor;


    const petalRadius =
        size * 0.28;


    for (
        let i = 0;
        i < 5;
        i++
    ) {

        const angle =
            i *
            Math.PI *
            2 /
            5;


        ctx.beginPath();

        ctx.arc(
            x +
            Math.cos(angle) *
            petalRadius,

            y +
            Math.sin(angle) *
            petalRadius,

            petalRadius,

            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    // Center

    ctx.fillStyle =
        "#ffd43b";

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        size * 0.2,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// ============================================================
// DRAW FLOWERS
// ============================================================

function drawFlowers() {

    const flowers = [

        [25, 735, 18, "#ffffff"],
        [65, 750, 22, "#ff78a5"],
        [105, 730, 16, "#ffd34d"],
        [145, 750, 24, "#b56cff"],
        [185, 730, 17, "#ff668f"],
        [220, 752, 21, "#ffffff"],
        [260, 728, 18, "#ffbf38"],
        [300, 750, 24, "#ff719f"],
        [340, 730, 18, "#9c6cff"],
        [380, 750, 22, "#ffffff"],
        [425, 730, 19, "#ffcf3c"]
    ];


    flowers.forEach(
        function (flower) {

            drawFlower(
                flower[0],
                flower[1],
                flower[2],
                flower[3]
            );
        }
    );
}


// ============================================================
// DRAW GROUND
// ============================================================

function drawGround() {

    // Grass top

    const grassGradient =
        ctx.createLinearGradient(
            0,
            groundY,
            0,
            canvas.height
        );


    grassGradient.addColorStop(
        0,
        "#76d448"
    );

    grassGradient.addColorStop(
        1,
        "#399e3e"
    );


    ctx.fillStyle =
        grassGradient;

    ctx.fillRect(
        0,
        groundY,
        canvas.width,
        groundHeight
    );


    // Dirt

    ctx.fillStyle =
        "#8b522b";

    ctx.fillRect(
        0,
        groundY + 42,
        canvas.width,
        28
    );


    // Grass circles

    ctx.fillStyle =
        "#69c940";


    for (
        let x = 0;
        x < canvas.width;
        x += 24
    ) {

        ctx.beginPath();

        ctx.arc(
            x,
            groundY + 4,
            15,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    drawFlowers();
}


// ============================================================
// DRAW BRANCH
// ============================================================

function drawBranchBody(
    x,
    y,
    width,
    height
) {

    if (height <= 0) {
        return;
    }


    ctx.save();


    // Shadow

    ctx.shadowColor =
        "rgba(65,35,10,0.28)";

    ctx.shadowBlur = 10;

    ctx.shadowOffsetX = 4;

    ctx.shadowOffsetY = 5;


    // Wood gradient

    const wood =
        ctx.createLinearGradient(
            x,
            0,
            x + width,
            0
        );


    wood.addColorStop(
        0,
        "#633719"
    );

    wood.addColorStop(
        0.18,
        "#9c5c2b"
    );

    wood.addColorStop(
        0.42,
        "#bd7133"
    );

    wood.addColorStop(
        0.65,
        "#995625"
    );

    wood.addColorStop(
        1,
        "#5e3218"
    );


    ctx.fillStyle =
        wood;


    roundedRect(
        ctx,
        x,
        y,
        width,
        height,
        8
    );

    ctx.fill();


    ctx.shadowColor =
        "transparent";


    // Wood lines

    ctx.strokeStyle =
        "rgba(70,35,15,0.35)";

    ctx.lineWidth = 3;


    for (
        let i = 12;
        i < width;
        i += 22
    ) {

        ctx.beginPath();

        ctx.moveTo(
            x + i,
            y + 5
        );

        ctx.quadraticCurveTo(
            x + i - 4,
            y + height / 2,
            x + i + 2,
            y + height - 5
        );

        ctx.stroke();
    }


    ctx.restore();
}


// ============================================================
// DRAW LEAFY TOP
// ============================================================

function drawLeafyTop(
    x,
    y,
    width
) {

    const leafGradient =
        ctx.createLinearGradient(
            0,
            y,
            0,
            y + 32
        );


    leafGradient.addColorStop(
        0,
        "#a6e64d"
    );

    leafGradient.addColorStop(
        0.5,
        "#69c83d"
    );

    leafGradient.addColorStop(
        1,
        "#318e39"
    );


    ctx.fillStyle =
        leafGradient;


    const count =
        Math.ceil(width / 20);


    for (
        let i = 0;
        i < count;
        i++
    ) {

        ctx.beginPath();

        ctx.arc(
            x + i * 20 + 10,
            y + 10,
            18,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    // Small leaves

    for (
        let i = 0;
        i < 4;
        i++
    ) {

        ctx.fillStyle =
            "#4cae39";

        ctx.beginPath();

        ctx.ellipse(
            x +
            random(10, width - 10),

            y +
            random(-5, 18),

            9,
            5,

            random(-0.8, 0.8),

            0,
            Math.PI * 2
        );

        ctx.fill();
    }
}


// ============================================================
// FLOWER ON BRANCH
// ============================================================

function drawBranchFlower(
    x,
    y
) {

    ctx.fillStyle =
        "#ff6f91";


    for (
        let i = 0;
        i < 5;
        i++
    ) {

        const angle =
            i *
            Math.PI *
            2 /
            5;


        ctx.beginPath();

        ctx.arc(
            x +
            Math.cos(angle) * 9,

            y +
            Math.sin(angle) * 9,

            7,

            0,
            Math.PI * 2
        );

        ctx.fill();
    }


    ctx.fillStyle =
        "#ffd34d";

    ctx.beginPath();

    ctx.arc(
        x,
        y,
        5,
        0,
        Math.PI * 2
    );

    ctx.fill();
}


// ============================================================
// DRAW ONE BRANCH
// ============================================================

function drawBranch(
    branch
) {

    const x =
        branch.x;

    const topHeight =
        branch.topHeight;


    // Top branch

    drawBranchBody(
        x,
        0,
        branchWidth,
        topHeight
    );


    drawLeafyTop(
        x - 4,
        topHeight - 20,
        branchWidth + 8
    );


    // Bottom branch

    const bottomY =
        topHeight + gap;

    const bottomHeight =
        groundY -
        bottomY;


    drawBranchBody(
        x,
        bottomY,
        branchWidth,
        bottomHeight
    );


    drawLeafyTop(
        x - 4,
        bottomY - 5,
        branchWidth + 8
    );


    // Decorative leaves

    ctx.fillStyle =
        "#5fba3d";


    ctx.beginPath();

    ctx.ellipse(
        x + 12,
        topHeight - 35,
        12,
        7,
        -0.5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.beginPath();

    ctx.ellipse(
        x + branchWidth - 10,
        bottomY + 45,
        12,
        7,
        0.5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Flowers

    if (
        branch.flowerSide === 1
    ) {

        drawBranchFlower(
            x + 20,
            topHeight - 50
        );

        drawBranchFlower(
            x + branchWidth - 20,
            bottomY + 60
        );

    } else {

        drawBranchFlower(
            x + branchWidth - 20,
            topHeight - 50
        );

        drawBranchFlower(
            x + 20,
            bottomY + 60
        );
    }
}


// ============================================================
// DRAW BRANCHES
// ============================================================

function drawBranches() {

    branches.forEach(
        function (branch) {

            drawBranch(
                branch
            );
        }
    );
}


// ============================================================
// DRAW HONEY JAR
// ============================================================

function drawHoney(
    honey
) {

    if (
        honey.collected
    ) {

        return;
    }


    ctx.save();


    ctx.translate(
        honey.x,
        honey.y
    );


    ctx.rotate(
        Math.sin(
            honey.rotation
        ) * 0.08
    );


    // Glow

    ctx.shadowColor =
        "rgba(255,195,30,0.9)";

    ctx.shadowBlur = 18;


    // Jar

    const jarGradient =
        ctx.createLinearGradient(
            -18,
            -20,
            18,
            25
        );


    jarGradient.addColorStop(
        0,
        "#fff06a"
    );

    jarGradient.addColorStop(
        0.45,
        "#ffc928"
    );

    jarGradient.addColorStop(
        1,
        "#ee9b00"
    );


    ctx.fillStyle =
        jarGradient;


    roundedRect(
        ctx,
        -17,
        -12,
        34,
        36,
        8
    );

    ctx.fill();


    // Lid

    ctx.fillStyle =
        "#f2a400";

    roundedRect(
        ctx,
        -20,
        -19,
        40,
        9,
        3
    );

    ctx.fill();


    // Honey highlight

    ctx.fillStyle =
        "rgba(255,255,255,0.55)";

    ctx.beginPath();

    ctx.arc(
        -7,
        1,
        5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Flower logo

    ctx.shadowColor =
        "transparent";

    ctx.strokeStyle =
        "#fff0a0";

    ctx.lineWidth = 3;


    ctx.beginPath();

    ctx.arc(
        0,
        9,
        5,
        0,
        Math.PI * 2
    );

    ctx.stroke();


    ctx.restore();
}


// ============================================================
// DRAW BEE
// ============================================================

function drawBee() {

    ctx.save();


    ctx.translate(
        bee.x,
        bee.y
    );


    ctx.rotate(
        bee.rotation
    );


    // Shadow

    ctx.shadowColor =
        "rgba(50,50,20,0.25)";

    ctx.shadowBlur = 8;

    ctx.shadowOffsetY = 5;


    // Wings

    const wingFlap =
        Math.sin(
            bee.wingTime
        ) * 0.12;


    ctx.save();

    ctx.rotate(
        -0.45 + wingFlap
    );


    const wingGradient =
        ctx.createLinearGradient(
            0,
            -25,
            0,
            5
        );


    wingGradient.addColorStop(
        0,
        "#ffffff"
    );

    wingGradient.addColorStop(
        1,
        "#bdefff"
    );


    ctx.fillStyle =
        wingGradient;


    ctx.beginPath();

    ctx.ellipse(
        -10,
        -18,
        11,
        19,
        -0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.restore();


    ctx.save();

    ctx.rotate(
        0.45 - wingFlap
    );


    ctx.fillStyle =
        "#d9f7ff";


    ctx.beginPath();

    ctx.ellipse(
        8,
        -18,
        11,
        19,
        0.4,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.restore();


    ctx.shadowColor =
        "transparent";


    // Bee body

    const bodyGradient =
        ctx.createRadialGradient(
            -5,
            -7,
            2,
            0,
            0,
            28
        );


    bodyGradient.addColorStop(
        0,
        "#fff06a"
    );

    bodyGradient.addColorStop(
        0.6,
        "#ffc928"
    );

    bodyGradient.addColorStop(
        1,
        "#e79b00"
    );


    ctx.fillStyle =
        bodyGradient;


    ctx.beginPath();

    ctx.ellipse(
        0,
        0,
        28,
        21,
        0,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Black stripes

    ctx.strokeStyle =
        "#382313";

    ctx.lineWidth = 7;


    ctx.beginPath();

    ctx.moveTo(
        -8,
        -18
    );

    ctx.quadraticCurveTo(
        -2,
        0,
        -8,
        18
    );

    ctx.stroke();


    ctx.beginPath();

    ctx.moveTo(
        7,
        -18
    );

    ctx.quadraticCurveTo(
        13,
        0,
        7,
        18
    );

    ctx.stroke();


    // Head

    ctx.fillStyle =
        "#ffd735";


    ctx.beginPath();

    ctx.arc(
        21,
        -3,
        15,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Eye

    ctx.fillStyle =
        "#21170f";


    ctx.beginPath();

    ctx.arc(
        25,
        -7,
        4.5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Eye shine

    ctx.fillStyle =
        "#ffffff";


    ctx.beginPath();

    ctx.arc(
        26.5,
        -8.5,
        1.5,
        0,
        Math.PI * 2
    );

    ctx.fill();


    // Smile

    ctx.strokeStyle =
        "#6b351c";

    ctx.lineWidth = 2;


    ctx.beginPath();

    ctx.arc(
        24,
        -1,
        5,
        0,
        Math.PI
    );

    ctx.stroke();


    // Antenna

    ctx.strokeStyle =
        "#2c1b10";

    ctx.lineWidth = 2;


    ctx.beginPath();

    ctx.moveTo(
        20,
        -16
    );

    ctx.lineTo(
        16,
        -27
    );

    ctx.stroke();


    ctx.beginPath();

    ctx.moveTo(
        28,
        -16
    );

    ctx.lineTo(
        32,
        -26
    );

    ctx.stroke();


    // Antenna tips

    ctx.fillStyle =
        "#2c1b10";


    ctx.beginPath();

    ctx.arc(
        16,
        -28,
        3,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.beginPath();

    ctx.arc(
        33,
        -27,
        3,
        0,
        Math.PI * 2
    );

    ctx.fill();


    ctx.restore();
}


// ============================================================
// SCORE
// ============================================================

function drawScore() {

    ctx.textAlign =
        "center";


    // Score shadow

    ctx.fillStyle =
        "rgba(40,90,110,0.35)";

    ctx.font =
        "bold 48px Trebuchet MS";

    ctx.fillText(
        score,
        canvas.width / 2 + 2,
        64
    );


    // Score

    ctx.fillStyle =
        "#ffffff";

    ctx.fillText(
        score,
        canvas.width / 2,
        60
    );


    // Best

    ctx.font =
        "bold 17px Trebuchet MS";

    ctx.fillStyle =
        "#ffffff";


    ctx.fillText(
        "BEST: " + highScore,
        canvas.width / 2,
        88
    );
}


// ============================================================
// PAUSE BUTTON
// ============================================================

function drawPauseButton() {

    if (
        gameState !==
        GAME_STATE.PLAYING &&
        gameState !==
        GAME_STATE.PAUSED
    ) {

        return;
    }


    ctx.save();


    ctx.shadowColor =
        "rgba(0,0,0,0.25)";

    ctx.shadowBlur = 10;

    ctx.shadowOffsetY = 4;


    const gradient =
        ctx.createLinearGradient(
            375,
            30,
            430,
            80
        );


    gradient.addColorStop(
        0,
        "#ffffff"
    );

    gradient.addColorStop(
        1,
        "#e7f4f7"
    );


    ctx.fillStyle =
        gradient;


    roundedRect(
        ctx,
        375,
        28,
        55,
        55,
        18
    );

    ctx.fill();


    ctx.shadowColor =
        "transparent";


    ctx.fillStyle =
        "#df8b14";


    if (
        gameState ===
        GAME_STATE.PLAYING
    ) {

        roundedRect(
            ctx,
            391,
            43,
            7,
            24,
            3
        );

        ctx.fill();


        roundedRect(
            ctx,
            407,
            43,
            7,
            24,
            3
        );

        ctx.fill();

    } else {

        ctx.beginPath();

        ctx.moveTo(
            394,
            42
        );

        ctx.lineTo(
            394,
            69
        );

        ctx.lineTo(
            415,
            55
        );

        ctx.closePath();

        ctx.fill();
    }


    ctx.restore();
}


// ============================================================
// START SCREEN
// ============================================================

function drawStartScreen() {

    if (
        gameState !==
        GAME_STATE.START
    ) {

        return;
    }


    ctx.fillStyle =
        "rgba(255,255,255,0.12)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Logo

    ctx.textAlign =
        "center";


    ctx.shadowColor =
        "rgba(70,40,20,0.25)";

    ctx.shadowBlur = 6;

    ctx.shadowOffsetY = 4;


    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 48px Trebuchet MS";


    ctx.fillText(
        "FLAPPY",
        canvas.width / 2,
        285
    );


    ctx.fillStyle =
        "#ffc928";


    ctx.fillText(
        "BEE",
        canvas.width / 2,
        335
    );


    ctx.shadowColor =
        "transparent";


    // Small bee

    ctx.save();

    ctx.translate(
        canvas.width / 2,
        205
    );

    ctx.scale(
        0.8,
        0.8
    );

    drawBee();

    ctx.restore();


    // Start instruction

    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 20px Trebuchet MS";


    ctx.fillText(
        "TAP TO FLY",
        canvas.width / 2,
        410
    );


    ctx.font =
        "16px Trebuchet MS";


    ctx.fillText(
        "or press SPACE",
        canvas.width / 2,
        440
    );


    // Start button

    ctx.shadowColor =
        "rgba(150,80,0,0.25)";

    ctx.shadowBlur = 10;

    ctx.shadowOffsetY = 5;


    const buttonGradient =
        ctx.createLinearGradient(
            0,
            470,
            0,
            535
        );


    buttonGradient.addColorStop(
        0,
        "#ffd94a"
    );

    buttonGradient.addColorStop(
        1,
        "#f4a900"
    );


    ctx.fillStyle =
        buttonGradient;


    roundedRect(
        ctx,
        130,
        470,
        190,
        65,
        22
    );

    ctx.fill();


    ctx.shadowColor =
        "transparent";


    ctx.fillStyle =
        "#713c1f";

    ctx.font =
        "bold 24px Trebuchet MS";


    ctx.fillText(
        "PLAY",
        canvas.width / 2,
        512
    );
}


// ============================================================
// PAUSED SCREEN
// ============================================================

function drawPausedScreen() {

    if (
        gameState !==
        GAME_STATE.PAUSED
    ) {

        return;
    }


    ctx.fillStyle =
        "rgba(20,80,100,0.28)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    ctx.textAlign =
        "center";


    ctx.fillStyle =
        "#ffffff";

    ctx.font =
        "bold 46px Trebuchet MS";


    ctx.fillText(
        "PAUSED",
        canvas.width / 2,
        360
    );


    ctx.font =
        "18px Trebuchet MS";


    ctx.fillText(
        "Tap pause to continue",
        canvas.width / 2,
        400
    );
}


// ============================================================
// GAME OVER SCREEN
// ============================================================

function drawGameOverScreen() {

    if (
        gameState !==
        GAME_STATE.GAME_OVER
    ) {

        return;
    }


    // Dark transparent overlay

    ctx.fillStyle =
        "rgba(20,70,90,0.18)";

    ctx.fillRect(
        0,
        0,
        canvas.width,
        canvas.height
    );


    // Main card shadow

    ctx.shadowColor =
        "rgba(60,50,30,0.30)";

    ctx.shadowBlur = 20;

    ctx.shadowOffsetY = 8;


    const cardGradient =
        ctx.createLinearGradient(
            0,
            185,
            0,
            570
        );


    cardGradient.addColorStop(
        0,
        "#fff9df"
    );

    cardGradient.addColorStop(
        1,
        "#f8e8b8"
    );


    ctx.fillStyle =
        cardGradient;


    roundedRect(
        ctx,
        48,
        185,
        354,
        365,
        28
    );

    ctx.fill();


    ctx.shadowColor =
        "transparent";


    // Title

    ctx.textAlign =
        "center";


    ctx.fillStyle =
        "#754526";

    ctx.font =
        "bold 40px Trebuchet MS";


    ctx.fillText(
        "GAME OVER",
        canvas.width / 2,
        260
    );


    // Score title

    ctx.font =
        "bold 24px Trebuchet MS";


    ctx.fillText(
        "SCORE",
        canvas.width / 2,
        320
    );


    // Score number

    ctx.fillStyle =
        "#eca900";

    ctx.font =
        "bold 38px Trebuchet MS";


    ctx.fillText(
        score,
        canvas.width / 2,
        360
    );


    // Best

    ctx.fillStyle =
        "#754526";

    ctx.font =
        "bold 24px Trebuchet MS";


    ctx.fillText(
        "BEST",
        canvas.width / 2,
        410
    );


    ctx.fillStyle =
        "#eca900";

    ctx.font =
        "bold 32px Trebuchet MS";


    ctx.fillText(
        highScore,
        canvas.width / 2,
        448
    );


    // Play again button

    const buttonGradient =
        ctx.createLinearGradient(
            0,
            470,
            0,
            525
        );


    buttonGradient.addColorStop(
        0,
        "#ffd84a"
    );

    buttonGradient.addColorStop(
        1,
        "#f0a900"
    );


    ctx.fillStyle =
        buttonGradient;


    ctx.shadowColor =
        "rgba(150,80,0,0.25)";

    ctx.shadowBlur = 10;

    ctx.shadowOffsetY = 5;


    roundedRect(
        ctx,
        105,
        470,
        240,
        60,
        20
    );

    ctx.fill();


    ctx.shadowColor =
        "transparent";


    ctx.fillStyle =
        "#693a20";

    ctx.font =
        "bold 22px Trebuchet MS";


    ctx.fillText(
        "PLAY AGAIN",
        canvas.width / 2,
        507
    );


    // Instruction

    ctx.fillStyle =
        "#754526";

    ctx.font =
        "16px Trebuchet MS";


    ctx.fillText(
        "Tap or press SPACE",
        canvas.width / 2,
        575
    );
}


// ============================================================
// DRAW EVERYTHING
// ============================================================

function draw() {

    // Sky

    drawSky();


    // Clouds

    drawClouds();


    // Distant scenery

    drawHills();

    drawTrees();


    // Branches

    drawBranches();


    // Honey

    honeys.forEach(
        function (honey) {

            drawHoney(
                honey
            );
        }
    );


    // Ground

    drawGround();


    // Bee

    drawBee();


    // Score

    drawScore();


    // Pause

    drawPauseButton();


    // Screens

    drawStartScreen();

    drawPausedScreen();

    drawGameOverScreen();
}


// ============================================================
// RESTART
// ============================================================

function restartGame() {

    score = 0;


    bee.x = 120;

    bee.y = 390;

    bee.velocity = 0;

    bee.rotation = 0;

    bee.wingTime = 0;


    branches.length = 0;

    honeys.length = 0;


    gameOverSoundPlayed =
        false;


    gameState =
        GAME_STATE.PLAYING;


    // Immediately create first obstacle

    createBranch();
}


// ============================================================
// GAME LOOP
// ============================================================

function gameLoop() {

    update();

    draw();

    requestAnimationFrame(
        gameLoop
    );
}


// ============================================================
// START
// ============================================================

gameLoop();