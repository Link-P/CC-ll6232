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
}

function draw(){
  background(0);

  //read the lastest period of winning and mega number
  let latestWinBall = int(data[0].winning_numbers.split(" "));
  let latestMegaBall = data[0].mega_ball;
  let latestrotate = map(cos(frameCount*0.01), -1, 1, -1080, 1080);
 
  let number = 1;


  for (let row = 0; row < 7; row++){
    for(let col = 0; col < 10; col++){

      let x = 200 + col* stepSize;
      let y = 200 + row * stepSize;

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
}

function mousePressed(){

  //clear the previous selection every click
  selectedNumber = 0;
  selectedGroup = [];

  //clear the previous selection of same period numbers every click
  sameWinNumbers = [];
  sameMegaNumbers = [];

  let number = 1;

  //check the mouse position is within square plus half of the stepSize
  for (let row = 0; row < 7; row++){
    for(let col = 0; col < 10; col++){

      let x = 200 + col* stepSize;
      let y = 200 + row * stepSize;

      if(mouseX >= x-stepSize/2 &&
        mouseX < x+stepSize/2 &&
        mouseY >= y-stepSize/2&&
        mouseY < y+stepSize/2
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

      if(mouseX >= x-stepSize/2 &&
        mouseX < x+stepSize/2 &&
        mouseY >= y-stepSize/2&&
        mouseY < y+stepSize/2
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
        }

        sameMegaNumbers[everyMegaBall]=true;
      }
    }
  }
}
