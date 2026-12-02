let classifier;
let imageMode1URL = "http://127.0.0.1:5501/week12.teachable_machine/model/model.json";
let video;
let label = "model loading...";

let paddleX;
let paddleSpeed = 6;
let paddleWidth = 120;

let ballX;
let ballY;
let ballSpeedX = 3;
let ballSpeedY = -3;
let ballSize = 20;

let isPlaying = false;

async function setup(){

  //still encountering the same issue when using the facemesh, it need to run in webgl mode,
  //otherwise, it cannot recognize the data I trained in teachable mechine.
  ml5.setBackend("webgl");
  classifier = await ml5.imageClassifier(imageMode1URL);

  createCanvas(800,600);

  video = createCapture(VIDEO, {flipped: true});
  video.size(800, 600);
  video.hide();

  classifier.classifyStart(video, gotResult);

  textSize(24);

  paddleX = width/2-paddleWidth/2;
  ballX = width/2;
  ballY = height/2;

  let startButton = createButton("START");
  startButton.position(300,30);
  startButton.mousePressed(startGame);

  let stopButton = createButton("STOP");
  stopButton.position(400,30);
  stopButton.mousePressed(stopGame);

  let restartButton = createButton("RESTART");
  restartButton.position(500,30);
  restartButton.mousePressed(restartGame);
}

function draw(){
  background(30);

  noStroke();
  fill(0);
  rect(0, 0, width, 60);

  fill(255);
  text(label, 20, 40);

  image(video, width-160, 60, 160, 120);

  if (isPlaying){

    //用训练模型判断paddle左右移动
    if(label == "left"){
      paddleX = paddleX - paddleSpeed;
    }else if (label == "right"){
      paddleX = paddleX + paddleSpeed;
    }

    if (paddleX < 0){
      paddleX = 0;
    }

    if (paddleX > width - paddleWidth){
      paddleX = width - paddleWidth;
    }

    //判定ball完全移除下边缘
    if(ballY - ballSize/2 > height){
      restartGame();
    }

    //判断ball的碰撞
    ballX = ballX + ballSpeedX;
    ballY = ballY + ballSpeedY;

    if(ballX < ballSize/2){
      ballSpeedX = -ballSpeedX;
    }

    if(ballX > width - ballSize/2){
      ballSpeedX = -ballSpeedX;
    }

    if(ballY < 60 + ballSize/2){
      ballSpeedY = -ballSpeedY;
    }

    //判定ball和paddle的上边缘的碰撞
    if(ballSpeedY > 0 &&
      ballY + ballSize/2 >=height -40 &&
      ballX + ballSize/2 >= paddleX &&
      ballX - ballSize/2 <=paddleX + paddleWidth
    ){
      ballSpeedY = -ballSpeedY;
    }
  }

  fill(255);
  rect(paddleX, height - 40, paddleWidth, 10);
  circle(ballX, ballY, ballSize);
}

function gotResult(results) {
 label = results[0].label;
}

function startGame(){
  isPlaying = true;
}

function stopGame(){
  isPlaying = false;
}

function restartGame(){
  paddleX = width/2 - paddleWidth/2;

  ballX = width/2;
  ballY = height/2;
  ballSpeedX = 3;
  ballSpeedY = -3;

  isPlaying = false;
}