
let model;
let mCamera;
let mResults = [];

let imageModelURL = "https://teachablemachine.withgoogle.com/models/ZnQv71Bvj";

let resultText;
let classifier;
let canvas;
let input;
let typed;
let restart = false;


// function preload() {
//   model = ml5.imageClassifier(modelUrl + "/model.json");
//   mCamera = createCapture(VIDEO, { flipped: true });
//   mCamera.hide();
// }

// function doneDetecting(results) {
//   mResults = results;
//   model.classify(mCamera, doneDetecting);
//   // model2.classify(mCamera, doneDetecting);
// }

async function setup() {

  canvas = createCanvas(500, 500);

  classifier = await ml5.imageClassifier(imageModelURL + '/model.json');
  // model2 = await ml5.imageClassifier(modelUrl2 + "/model.json");

  mCamera = createCapture(VIDEO, { flipped: true });
  mCamera.hide();
  resultText = createP('type your desired letter, sign an ASL alphabet letter and press space');
  input = createInput('');
  input.attribute('maxlength', '1');
  input.position(0, 480);

  textSize(30);
}

function draw() {
  background(220);
  image(mCamera, 0, 0);

  typed = input.value();
  fill(255,0,255);
  text(typed, 50, 50);

  // labels = "";
  // for (let i = 0; i < mResults.length; i++) {
  //   labels += mResults[i].label + " ";
  // }
  // text(labels, 0, height-50);

}

function keyPressed(){
  if (keyCode == 32){
    classifyDrawing();

    if (restart == true){
      input = createInput('');
      input.attribute('maxlength', '1');
      input.position(0, 480);
      restart = false;
    }
  }
}

function classifyDrawing() {
  resultText.html('Thinking...');
  // canvas.elt is the plain HTML <canvas> element behind our p5 canvas
  classifier.classify(canvas.elt, gotResult);
}

// In ml5 1.x the callback gets (results, error) -- results come first
function gotResult(results, error) {
  if (error) {
    console.error(error);
    resultText.html('Error, see console');
    return;
  }
  // results is an array of { label, confidence }, highest confidence first
  let output = '<b>' + results[0].label + '</b>';
  for (let r of results) {
    output += '<br>' + r.label + ': ' + nf(r.confidence * 100, 0, 1) + '%';
  }
  console.log(output)
  resultText.html(output);

  if (typed === results[0].label){
    input = createInput('Letters match!');
    restart = true;
  }
  return results[0].label;
}

