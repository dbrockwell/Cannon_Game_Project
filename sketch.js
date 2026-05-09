/**
 * Made with p5play!
 * https://p5play.org
 */

let cannon, shot, base, enemies, enemiesSpeed, enemiesSuper, aim;
let reload = 120;
let spawnRate = 4;
let spawnTimer = 4;
let health = 200;
let score = 0;
let level = 1;
let levelTimer = 3600;
let playAgain;
let button = false;
let difficultyButtons = false;
let playGame = false;
let gameOver = false;
let currDiff = [];
let diffButton = [];
let difficulty = [['Easy', 80, 100], ['Medium' ,50, 85], ['Hard' ,40, 75], ['Insane', 0, 50], ['Even Split', 100/3, (100/3) * 2], ['All Fast', 0, 100], ['All Super', 0, 0]];

function preload() {
  cannonImg = loadImage('assets/cannon.png');
  aimUnloaded = loadImage('assets/aimUnloaded.png');
  aimLoaded = loadImage('assets/aimLoaded.png');
}

function mousePressed() {
   if (playGame) {
      if (reload == 0 && mouse.y < 750) {
         let currPos = cannon.rotation;
         shot = new Sprite(400, 700, 10);
         shot.color = '#33ffffff'
         shot.direction = currPos;
         shot.speed = 50;
         reload = 120;
      }
   }
}

function startGame(index) {
   playGame = true;
   currDiff.push(difficulty[index][0])
   currDiff.push(difficulty[index][1]);
   currDiff.push(difficulty[index][2]);
   console.log("Difficulty " + difficulty[index][0] + " Was Chosen")
   while (diffButton.length > 0) {
      let btn = diffButton.pop();
      btn.remove();
   }
   difficultyButtons = false;
}

function resetGame() {
   level = 1;
   score = 0;
   health = 200;
   levelTimer = 3600;
   spawnRate = 4;
   spawnTimer = 4;
   playAgain.remove();
   button = false;
   gameOver = false;
   while (currDiff.length > 0) {
      currDiff.pop();
   }
}

function spawnEnemy() {
   let randEnemy = random(0,100);
   if (randEnemy <= currDiff[1]) {
      let enemy = new enemies.Sprite();
      enemy.x = random(50,750)
      enemy.vel.y = 1;
      enemy.color = 'grey';
      enemy.points = 20;
   }
   else if (randEnemy <= currDiff[2]) {
      let enemy = new enemies.Sprite();
      enemy.x = random(50,750)
      enemy.vel.y = 2;
      enemy.color = 'blue';
      enemy.points = 50;
   }
   else {
      let enemy = new enemies.Sprite();
      enemy.x = random(50,750)
      enemy.vel.y = 3;
      enemy.color = 'gold';
      enemy.points = 100;
   }
   spawnTimer = spawnRate;
}

function killEnemy(shot, enemy) {
   enemy.delete();
   shot.delete();
   score += enemy.points;
}

function baseDamaged(base, enemy, points) {
   enemy.delete();
   if (health > 0) {
      health = health - enemy.points;
   }
}

function setup() {
   createCanvas(800, 900);
   base = new Sprite(400, 775, 800, 50, STATIC);
   base.color = 'tan';
   cannon = new Sprite(400, 700);
   cannon.img = cannonImg;
   cannon.collider = 'none';
   enemies = new Group();
   enemies.y = -50;
   enemies.diameter = 50;
   enemies.collider = 'none';
   aim = new Sprite(-100,-100);
   aim.collider = 'none';
   enemies.layer = 0;
   aim.layer = 1;
}

function draw() {
   clear();
   if (playGame) {
      cannon.rotateTowards(mouse.x, mouse.y, 0.05);
      let distance = dist(cannon.x, cannon.y, mouseX, mouseY);
      aim.y = cannon.y + distance * sin(cannon.rotation);
      aim.x = cannon.x + distance * cos(cannon.rotation);
      if (reload > 0) {
         reload --;
         aim.img = aimUnloaded;
      }
      else {
         aim.img = aimLoaded;
      }
      if (shot) shot.overlaps(enemies, killEnemy);
      if (base) base.overlaps(enemies, baseDamaged);
      if (level < 4 && health > 0) {
         if (frameCount % 60 == 0 && spawnTimer > 0) {
            spawnTimer--;
            if (spawnTimer == 0) {
               spawnEnemy();
            }
         }
         if (levelTimer > 0) {
            levelTimer --;
            if (levelTimer == 0) {
               level ++;
               levelTimer = 3600;
               spawnRate--;
            }
         }
      }
      else {
         if (level == 4 && health > 0) {
            console.log("Player Won - Score: " + score);
         }
         else {
            console.log("Game Over - Score: " + score + " - Level: " + level);
         }
         playGame = false;
         gameOver = true;
      }
   }
   else {
      textAlign(CENTER, CENTER);
      if (gameOver) {
         enemies.deleteAll();
         shot.delete();
         textSize(100);
         if (level == 4 && health > 0) {
            text('You Win!', 400, 300);
         }
         else {
            text('Game Over', 400, 300);
         }
         textSize(50);
         finalScore = text('Final Score: ' + score, 400, 400);
         if (!button) {
            playAgain = createButton("Play Again");
            playAgain.mouseClicked(resetGame);
            playAgain.size(200, 50);
            playAgain.position(300, 450);
            playAgain.style('font-size', '20px');
            button = true;
         }
      }
      else {
         textSize(120);
         text('Cannon Game', 400, 300);
         textSize(50);
         text('Choose Difficulty', 400, 400);
         if (!difficultyButtons) {
            for (let i = 0; i < difficulty.length; i++) {
               let btn = createButton(difficulty[i][0]);
               btn.mouseClicked(() => {startGame(i)});
               btn.size(100, 50);
               btn.position(20 + (110 * i), 450);
               btn.style('font-size', '18px');
               diffButton.push(btn);
            }
            difficultyButtons = true;
         }
      }
   }
   textSize(25);
   textAlign(CENTER, CENTER);
   stroke('red');
   strokeWeight(10);
   line(340, 850, 460, 850);
   stroke('green');
   line(340, 850, 460 - reload, 850);
   stroke('red');
   strokeWeight(20);
   line(50, 875, 250, 875);
   if (health > 0) {
      stroke('green');
   }
   line(50, 875, 50 + health, 875);
   strokeWeight(0);
   text('Level', 700, 850);
   if (level < 4) {
      text(level, 700, 875);
   }
   else {
      text('End', 700, 875);
   }
   text('Score', 600, 850);
   text(score, 600, 875);
   text('Difficulty: ' + currDiff[0], 400, 880);
   textSize(15);
   text(Math.floor(levelTimer / 60) + " : " + levelTimer % 60 , 700, 895);
   textSize(25);
   textAlign(LEFT, CENTER);
   text('Health: ' + health, 50, 850)
}