let data;
let url = "https://data.ny.gov/api/v3/views/5xaw-6ayf/query.json?accessType=DOWNLOAD";

//data from the most recent 100 periods
let dataNum = 100;

let rectSize = 30;
let stepSize = 80;

//all the numbers of the winning_numbers
let winBallNums = [];

//count the frequency of occurrence of winning_number number
let counts = [];

let minCount;
let maxCount;

//all mega_ball numbers
let megaBallNums = [];
//count the frequency of occurrence mega_ball number
let megaCounts = [];
let megaMinCount;
let megaMaxCount;

//record the number pressed and the winning group or mega group,
//giving it to draw
let selectedNumber = 0;
let selectedGroup = [];

let sameWinNumbers = [];
let sameMegaNumbers = [];

let video;
let handPose;
let hands = [];

let palmX;
let palmY;

//track the pinch and fist
let isPinching = false;
let isFist = false;

//the distandce of wrist and middle finger middle
let palmDis = 0;
//let handDis = "NO HAND";

let osc;
let soundStarted = false;
let rectFreq = 0;

//count how often each number appears in same period when select one number
let sameWinCounts = [];
let sameMegaCounts = [];

//show most relevant numbers
let showTop = false;

//store rects needed to move
let movingRects = [];
let movingBright;

async function setup(){
  createCanvas(windowWidth, windowHeight);

  data = await loadJSON(url);
  
  //read every period each winning_numbers
  for(let i = 0; i < dataNum; i++){
    let everyWinBall = data[i].winning_numbers.split(" ");

    //store each set of w inning_numbers in to winBallNums
    for(let j = 0; j < everyWinBall.length; j++){
      winBallNums.push(int(everyWinBall[j]));
    }
  }
  
  //count the frequency
  //the range of the winning number is from 1 to 70
  for(let number = 1; number <= 70; number++){

    let count=0;

    //start counting
    for(let i = 0; i < winBallNums.length; i++){
      if(winBallNums[i] == number){
        count++;
      }
    }
    counts.push(count);
  }

  minCount = min(counts);
  maxCount = max(counts);

  for(let i = 0; i < dataNum; i++){
      megaBallNums.push(int(data[i].mega_ball));
    } 

    for(let number = 1; number <= 24; number++){
      let count = 0;

      for(let i = 0; i < megaBallNums.length; i++){
        if(megaBallNums[i] == number){
          count++
        }
      }
      megaCounts.push(count);
  }
  megaMinCount = min(megaCounts);
  megaMaxCount = max(megaCounts);
  

  textAlign(CENTER, CENTER);
  rectMode(CENTER);
  colorMode(HSB);

  video = createCapture(VIDEO);
  video.size(width, height);
  video.hide();

  //ml5.setBackend("webgl")
  handPose = await ml5.handPose({maxHands: 1});
  handPose.detectStart(video, gotHands);

  osc = new p5.Oscillator();
  osc.amp(0);
}

function draw(){
  background(0);

  rectFreq = 0;

  //fist state, draw moving rects
  if(showTop){
    drawMovingRects();
  }

  //read the lastest period of winning and mega number
  let latestWinBall = int(data[0].winning_numbers.split(" "));
  let latestMegaBall = data[0].mega_ball;
  let latestrotate = map(cos(frameCount*0.01), -1, 1, -1080, 1080);
 
  let number = 1;


  for (let row = 0; row < 7; row++){
    for(let col = 0; col < 10; col++){

      let x = 200 + col* stepSize;
      let y = 200 + row * stepSize;

      //mark selected number
      let keepStill = sameWinNumbers[number] == true ||
      (selectedGroup[0] == "winning" && selectedNumber == number);

      //fist state, do not draw numbers that are not relevant
      if(showTop && keepStill == false){
        number++;
        continue;
      }

      //get the value from the counts and give it to the count variable
      let count = counts[number - 1];

      let sizeScale = map(count, minCount, maxCount, 0.8, 2.5);
      let brightScale = map(count, minCount, maxCount, 10, 100);

      let saScale = 100;

      //determine the number clicked, and change un-clicked number
      if(selectedNumber != 0){
        sizeScale = 1;
        brightScale = 3;
        saScale = 0;

        //determine whether the numbers being iterated in the draw
        //are the same as the numbers marked in the mousepress function
        if(sameWinNumbers[number] == true){
          sizeScale = 1.5;
          brightScale = 100;
          saScale = 100;
        }

        //determine the group and the number of number clicked, and change it
        if(selectedGroup[0] == "winning" && selectedNumber == number){
          sizeScale = 2.5;
          brightScale = 100;
          saScale = 100;
        }
      }

      //determine whether palm is in rect area
      if(hands.length > 0 &&
        showTop == false &&
        palmX >= x-stepSize/2 &&
        palmX < x+stepSize/2 &&
        palmY >= y-stepSize/2&&
        palmY < y+stepSize/2
      ){
        //alrger rect, larger frequency
        rectFreq = map(sizeScale, 0.8, 2.5, 220, 2000);

        saScale = 0;
        brightScale = 100;
      }

      //fist state, relevant numbers blink
      if(showTop && keepStill){
        brightScale = random([0, 100]);
      }

      push();

      translate(x, y);

      //determine there is no number selected, the latest number and rotate
      if(selectedNumber == 0){
      for(let i = 0; i < latestWinBall.length; i++){
        if (number == latestWinBall[i]){
          rotate(radians(latestrotate));
        }
      }
      }

      noStroke();
      fill(150, saScale, brightScale);
      rect(0, 0, rectSize * sizeScale, rectSize * sizeScale);

      pop();

      fill(0);
      textSize(16*sizeScale);
      text(number, x, y);
      
      number++;
    }
  }

  let meganumber = 1;

  for (let row = 0; row < 4; row++){
    for(let col = 0; col<6; col++){

      let x = 1100 + col * stepSize;
      let y = 200 + row * stepSize;

      let keepStill = sameMegaNumbers[meganumber] == true ||
      (selectedGroup[0] == "mega" && selectedNumber == meganumber);

      if(showTop && keepStill == false){
        meganumber++;
        continue;
      }

      let count = megaCounts[meganumber - 1];

      let sizeScale = map(count, megaMinCount, megaMaxCount, 0.8, 2.5);
      let brightScale = map(count, megaMinCount, megaMaxCount, 10, 100);

      let saScale = 100;

      if(selectedNumber != 0){
        sizeScale = 1;
        brightScale = 3;
        saScale = 0;

        if(sameMegaNumbers[meganumber]==true){
          sizeScale = 1.5;
          brightScale = 100;
          saScale = 100;
        }

        if(selectedGroup[0] == "mega"&&selectedNumber == meganumber){
          sizeScale = 2.5;
          brightScale = 100;
          saScale = 100;
        }
      }

      if(hands.length > 0 &&
        showTop == false &&
        palmX >= x-stepSize/2 &&
        palmX < x+stepSize/2 &&
        palmY >= y-stepSize/2&&
        palmY < y+stepSize/2
      ){
        rectFreq = map(sizeScale, 0.8, 2.5, 220, 2000);

        saScale = 0;
        brightScale = 100;
      }

      if(showTop && keepStill){
        brightScale = random([0, 100]);
      }

      push();

      translate(x, y);
      
      if(selectedNumber == 0){
      if (meganumber == latestMegaBall){
        rotate(radians(latestrotate));
      }
      }

      noStroke();
      fill(276, saScale, brightScale);
      rect(0, 0, rectSize * sizeScale, rectSize * sizeScale);

      pop();
      
      fill(0);
      textSize(16*sizeScale);
      text(meganumber, x, y);

      meganumber++;
    }
  }

  //no selected number, palm stay on a number, sound
  if(soundStarted){
    if(selectedNumber == 0 && rectFreq > 0){
      osc.freq(rectFreq);
      osc.amp(0.15);
    }else{
      osc.amp(0);
    }
  }

  //push();

  //fill(0, 0, 100);
  //noStroke();
  //textAlign(LEFT, TOP);
  //textSize(20);

  //text("Distance: "+handDis, 20, 20);
  //text("palm size: "+round(palmDis)+"PX", 20, 50);

  //pop();
}

function selectNumber(){

  //clear the previous selection every click
  selectedNumber = 0;
  selectedGroup = [];
  
  showTop = false;

  movingRects = [];


  //clear the previous selection of same period numbers every click
  sameWinNumbers = [];
  sameMegaNumbers = [];

  sameWinCounts = [];
  sameMegaCounts = [];

  for(let i = 1; i<=70; i++){
    sameWinCounts[i] = 0;
  }

  for(let i = 1; i<=24; i++){
    sameMegaCounts[i] = 0;
  }

  let number = 1;

  //check the palm position is within square plus half of the stepSize
  for (let row = 0; row < 7; row++){
    for(let col = 0; col < 10; col++){

      let x = 200 + col* stepSize;
      let y = 200 + row * stepSize;

      if(palmX >= x-stepSize/2 &&
        palmX < x+stepSize/2 &&
        palmY >= y-stepSize/2&&
        palmY < y+stepSize/2
      ){
        //record number and area for draw use
        selectedNumber = number;
        selectedGroup[0] = "winning"
      }
      number++;
    }
  }

  let meganumber = 1;


  for (let row = 0; row < 4; row++){
    for(let col = 0; col<6; col++){

      let x = 1100 + col * stepSize;
      let y = 200 + row * stepSize;

      if(palmX >= x-stepSize/2 &&
        palmX < x+stepSize/2 &&
        palmY >= y-stepSize/2&&
        palmY < y+stepSize/2
      ){
        selectedNumber = meganumber;
        selectedGroup[0] = "mega"
      }
      meganumber++;
    }
  }

  //search for the same number in all periods after select a number
  if(selectedNumber != 0){
    for(let i=0; i<dataNum; i++){

      //read the winning numbers and the mega ball number in a period
      let everyWinBall = int(data[i].winning_numbers.split(" "));
      let everyMegaBall = int(data[i].mega_ball);

      //mark no found when every cheak a new period
      let found = false;

      //search numbers in a period when a number is selected
      //if there is one matche the selected number, then give the one number value to ture 
      if(selectedGroup[0] == "winning"){
        for(let j = 0; j < everyWinBall.length; j++){
          if(everyWinBall[j] == selectedNumber){
            found = true;
          }
        }
      }

      if(selectedGroup[0] == "mega"){
        if(everyMegaBall == selectedNumber){
          found =true;
        }
      }

      //if found is ture, then mark all the numbers of this period
      if(found == true){
        for(let j = 0; j<everyWinBall.length; j++){
          let sameNumber = everyWinBall[j];
          sameWinNumbers[sameNumber]=true;
          sameWinCounts[sameNumber]++;
        }

        sameMegaNumbers[everyMegaBall]=true;
        sameMegaCounts[everyMegaBall]++;
      }
    }
  }
}

function gotHands(results){
  hands = results;

  //use midpoint of wrist and middle finger middle point as the palm lposition
  if(hands.length > 0){
    palmX = width - (hands[0].wrist.x + hands[0].middle_finger_mcp.x)/2;
    palmY = (hands[0].wrist.y + hands[0].middle_finger_mcp.y)/2;
    
    //measure palm size as the distance between hand and camera
    palmDis = dist(hands[0].middle_finger_mcp.x,
    hands[0].middle_finger_mcp.y,
    hands[0].wrist.x,
    hands[0].wrist.y
    );

    let indexX= hands[0].index_finger_tip.x;
    let indexY= hands[0].index_finger_tip.y;

    let thumbX = hands[0].thumb_tip.x;
    let thumbY = hands[0].thumb_tip.y;

    let pinchDistance = dist(indexX, indexY, thumbX, thumbY);

    //determine fist by using the distance between tips and wrist 
    let indexWristDis = dist(hands[0].index_finger_tip.x,
      hands[0].index_finger_tip.y,
      hands[0].wrist.x,
      hands[0].wrist.y
    );

    let middelWristDis = dist(hands[0].middle_finger_tip.x,
      hands[0].middle_finger_tip.y,
      hands[0].wrist.x,
      hands[0].wrist.y
    );

    isFist = indexWristDis < palmDis && middelWristDis < palmDis;

    if (isFist){

      isPinching = true;

      if(selectedNumber != 0 && showTop == false){
        showTopNumbers();
      }
    }else{
      if(showTop == true){
        ReturnSelectNum();
      }

      //determine pinch
      if(pinchDistance < 30 && isPinching == false){
        isPinching = true;
        selectNumber();
      }

      //determine no pinch
      if(pinchDistance > 40){
        isPinching = false;
      }
    }

    //if(palmDis < 100){
      //handDis = "FAR";
    //}else if(palmDis < 180){
      //handDis = "MIDDLE";
    //}else{
      //handDis = "NEAR";
    //}
  
  //}else{
    //if(showTop == true){
      //ReturnSelectNum();
    //}
    //palmX = 0;
    //palmY = 0;
    //isPinching = false;
    //isFist = false;

    //palmDis = 0;
    //handDis = "NO HAND";
  }
}

function keyPressed(){
  //control sound by press spacebar
  if(key == " "){

    if(!osc){
      return false;
    }

    if(getAudioContext().state === "suspended"){
      getAudioContext().resume();
    }

    if (soundStarted == false){
      osc.start();
      soundStarted = true;
    }

    return false;
  }
}

function showTopNumbers(){

  sameWinNumbers = [];
  sameMegaNumbers = [];

  //select winning number, find 4 others 
  let topCount = 4;

  //select mega ball, find 5 winning numbers
  if(selectedGroup[0] == "mega"){
    topCount = 5;
  }

  for(let rank = 0; rank < topCount; rank++){
    let bestNumber = 0;
    let bestCount = 0;

    //do not select the number already chose
    for(let i = 1; i <= 70; i++){
      if(selectedGroup[0] == "winning" && i == selectedNumber){
        continue;
      }

      if(sameWinNumbers[i] != true && sameWinCounts[i] > bestCount){
        bestNumber = i;
        bestCount = sameWinCounts[i];
      }
    }

    if(bestNumber != 0){
      sameWinNumbers[bestNumber] = true;
    }
  }

  let bestMega = 0;
  let bestMegaCount = 0;

  for(let i = 1; i <= 24; i++){
      if(selectedGroup[0] == "mega" && i == selectedNumber){
        continue;
      }

      if(sameMegaCounts[i] > bestMegaCount){
        bestMega = i;
        bestMegaCount = sameMegaCounts[i];
      }
    }

    if(bestMega != 0){
      sameMegaNumbers[bestMega] = true;
    }

    //fist stae and draw other moving numbers
    showTop = true;
    createMovingRects();
}

function ReturnSelectNum(){
  //no fist state, clear ranked highlight numbers
  sameWinNumbers = [];
  sameMegaNumbers = [];

  movingRects = [];

  //return pinch state
  for(let i = 1; i <=70; i++){
    if(sameWinCounts[i] > 0){
      sameWinNumbers[i] = true;
    }
  }

  for(let i = 1; i <= 24; i++){
    if(sameMegaCounts[i] > 0){
      sameMegaNumbers[i] = true;
    }
  }

  showTop = false;
}

function createMovingRects(){
  //fist state, create moving rects
  movingRects = [];

  let number = 1;

  for (let row = 0; row < 7; row++){
    for(let col = 0; col < 10; col++){

      let x = 200 + col* stepSize;
      let y = 200 + row * stepSize;

      let keepStill = sameWinNumbers[number] == true ||
      (selectedGroup[0] == "winning" && selectedNumber == number);

      //numbers do not need to still, to move
      if(keepStill == false){
        addMovingRects(number, x, y);
      }

      number++;
    }
  }

  let meganumber = 1;

  for (let row = 0; row < 4; row++){
    for(let col = 0; col < 6; col++){

      let x = 1100 + col* stepSize;
      let y = 200 + row * stepSize;

      let keepStill = sameMegaNumbers[meganumber] == true ||
      (selectedGroup[0] == "mega" && selectedNumber == meganumber);

      if(keepStill == false){
        addMovingRects(meganumber, x, y);
      }

      meganumber++;
    }
  }
}

function addMovingRects(number, x, y){
  //create object and store original position and movement
  movingRects.push({
    number: number,

    x: x,
    y: y,

    moveX: x,
    moveY: y,

    speedX: random([-1,1]) * random(10,200),
    speedY: random([-1,1]) * random(10,200)
  });
}

function drawMovingRects(){
  push();

  rectMode(CENTER);
  textAlign(CENTER, CENTER);
  textSize(16);
  noStroke();

  for(let i = 0; i<movingRects.length; i++){
    let block = movingRects[i];

    block.moveX = block.moveX + block.speedX;
    block.moveY = block.moveY + block.speedY;

    //reenter from the opposite edge
    if(block.moveX > width + rectSize/2){
      block.moveX = -rectSize/2;
    }else if(block.moveX < -rectSize/2){
      block.moveX = width + rectSize/2;
    }

    if(block.moveY > height + rectSize/2){
      block.moveY = -rectSize/2;
    }else if(block.moveY < -rectSize/2){
      block.moveY = height + rectSize/2;
    }

    movingBright = random([5, 30]);

    //keep original y, and move on x line
    fill(0, 0, movingBright);
    rect(block.moveX, block.y, rectSize, rectSize);

    fill(0);
    text(block.number, block.moveX, block.y);

    fill(0, 0, movingBright);
    rect(block.x, block.moveY, rectSize, rectSize);

    fill(0);
    text(block.number, block.x, block.moveY);
  }

  pop();
}