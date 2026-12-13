let vid;
let handPose;
let hands = [];
let connections;

let current_action;

let should_zoom = true;
let lerp_dist = 1;
let lerp_zoom = 500;


async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  cam_1 = createCamera() //create multiple cameras if you want to rapidly switch views between camera systems

  // hand pose things
  console.log("ml5 version:", ml5.version);
  vid = createCapture(VIDEO, { flipped: true });  //makes it so that it is mirror
  vid.size(width, height);
  // vid.hide();
  handPose = await ml5.handPose({ flipHorizontal: true });
  handPose.detectStart(vid, gotHands);

  connections = handPose.getConnections();  //lines between hand keypoints  
  setCamera(cam_1);

}


function draw() {
  background(255, 255, 255);
  
  push();
  translate(-width / 2, -height / 2); // remember tht 2D and 3D have different origins
  drawHands();
  // printLog();
  pop();

  // orbitControl(); //change this to hand movements using rotate x, y, zoom etc.

  /*
  TO DO:
  UI biz
  > use signals from specific things to narrate what is happening and which hand to use for what pre sketch starting or before hands go up

  > map hand movements to controls: 
  >> one hand rotates x, one hand rotates y, DONE: distance between each hand zooms the main object into a camera
  >> ^uses pinch or hand rotation for rotation ?
  >> maybe add pinch thing changes it back to orbit control and stops hand movement
  >> DONE: scale hand movemements relative to how far from the camera you are so movement clamps stay consistent > wrist to middle mcp
  >> hands moving up and down, left, and right, tilt and clamp every so slightly (LARGE MOVEMENT CLAMP)
  >> CHANGING -> all rotation handled by one hand hand[0] using keypoints3D

  >> slerp > use for instantiating new cameras for multiple camera movement
  */

  //camera 1 is at default settings, front view not zoomed in, not using frustum here < will warp dimensions
  //make event handler here

  if (should_zoom){ //change this depending on whether or not zoom is clamped with other movement(in envent handler)
    zoom();
  }

  //pause zoom when rotating -> use current action var
  // rotation_x -> first hand
  rotation();

  normalMaterial();
  box();

}

function rotation(){
  if (hands){
    //primary hand signal needs to go here > UI / HUD update
    let hand = hands[0];

  }

}

function gotHands(results, err) {
  if (err) {
    console.error(err);
    return;
  }
  if(results.length > 0){
    hands = results;
    printFingerDataKey();
  }
}

function printLog(){
  console.log(hands);
  console.log(hands.length);
}

function drawHands(){
  for (let i = 0; i < hands.length; i++) {
    let hand = hands[i];
    for (let j = 0; j < hand.keypoints.length; j++) {
      let keypoint = hand.keypoints[j];

      fill(255, 0, 255, 50); //color and look of circles
      noStroke();

      let draw_x = map(keypoint.x, 0, vid.width, width, 0);
      circle(keypoint.x, keypoint.y, 10);
    }
    
  }
}

function printFingerDataKey(){
  hands.forEach((hand, index) => {
    // each hand is an object, so Object.keys() gives us its property names
    // e.g. "keypoints", "handedness", "score", "index_finger_tip", ...
    for (let key of Object.keys(hand)) {
      // console.log(index, key);

      //only does fingers not the thumb
      if (key.includes("finger")){
        let finger = hand[key];

        //print coords
        // console.log("finger: ", key, "x: ", finger.x, "y: ", finger.y, "z: ", finger.z);
        // circle(finger.x, finger.y, 20);
      }
    }
  });
}

function zoom(){
  let zoom_amt = normalize_var(hand_distance());
  if (zoom_amt){
    //clamp it based on size of main_scene -> do this based on final object / change specs
    let mapped_zoom = map(zoom_amt, 1.5, 4.0, 700, 120);
    if (mapped_zoom < 120){
      mapped_zoom = 120;
    }
    lerp_zoom = lerp(lerp_zoom, mapped_zoom, 0.10);
    // console.log("MAPPED ZOOM : " + mapped_zoom);
    cam_1.setPosition(0, 0, lerp_zoom);
  }
}

function normalize_var(distance){
  if (hands.length == 2){
    // console.log("NORMALIZE VAR VERSION OF DISTANCE: " + distance);
    //length of palm (shouldnt change too much)
    let hand_1 = hands[0];
    let hand_2 = hands[1];

    let palm_size_1 = dist(hand_1.middle_finger_mcp.x, hand_1.middle_finger_mcp.y, hand_1.wrist.x, hand_1.wrist.y);
    let palm_size_2 = dist(hand_2.middle_finger_mcp.x, hand_2.middle_finger_mcp.y, hand_2.wrist.x, hand_2.wrist.y);
    let av_palm_size = (palm_size_1 + palm_size_2) / 2;
    // console.log("av palm size -> dist from cam: " + av_palm_size);

    let normal_dist = distance / av_palm_size;
    console.log("normalized distance: " + normal_dist);
    // average range = 1.5 -> 5.5
    return normal_dist;
  }
  return null;
}

function hand_distance(){
  if (hands.length === 2){
    let hand_1 = hands[0];
    let hand_2 = hands[1];
    // console.log("THIS IS HAND 1: " + hand_1);
    // console.log("THIS IS HAND 2: " + hand_2);

    let thumb_1 = hand_1.thumb_tip;
    let thumb_2 = hand_2.thumb_tip;

    let palm_1 = palmPoint(hand_1);
    let palm_2 = palmPoint(hand_2);
    
    let hand_distance = dist(palm_1.x, palm_1.y, palm_2.x, palm_2.y);
    // console.log("---------HAND DISTANCE: " + hand_distance);

    lerp_dist = lerp(lerp_dist, hand_distance, 0.1);
    return lerp_dist;
  }
  return null;
}

function palmPoint(hand){

  let sum_x = 0;
  let sum_y = 0;
  let surrounding = [
    hand.wrist,
    hand.index_finger_mcp,
    hand.middle_finger_mcp,
    hand.ring_finger_mcp,
    hand.pinky_finger_mcp
  ];

  // print("SURROUNDING ARRAY: " + surrounding);

  for (let i = 0; i < surrounding.length; i ++){
    // console.log("SURROUNDING POINT [i]: " + surrounding[i]);
    sum_x += surrounding[i].x;
    // console.log("check surrounding at index i .x " + surrounding[i].x);
    // console.log("SURROUNDING POINT SUM X: " + sum_x);
    sum_y += surrounding[i].y;
    // console.log("SURROUNDING POINT SUM Y: " + sum_y);
  }
  // console.log("SURROUNDING POINT SUM X: " + sum_x);
  // console.log("SURROUNDING POINT SUM Y: " + sum_y);
  let average_x = sum_x / surrounding.length
  let average_y = sum_y / surrounding.length

  return { x: average_x, y: average_y };
    
}

function controlSpecs(hand){
  if (hands.length > 1){
    let hand = hands[1];
    for (let i = 0; i < hand.keypoints.length; i++){
      fill(255, 0 , 255, 100);
      noStroke();
      let keypoint = hand.keypoints[i];
      circle(keypoint.x, keypoint.y, 10);
      fill(0, 0, 255, 100);
      // textSize(10);
      // text(i, keypoint.x, keypoint.y);
    }
    let index_finger =  hand.index_finger_tip;
    let thumb = hand.thumb_tip;

    let point_x = (index_finger.x + thumb.x) / 2;
    let point_y = (index_finger.y + thumb.y) / 2;
   
    //pinch distance > text size
    let pinch = dist(index_finger.x, index_finger.y, thumb.x, thumb.y);

    stroke(0);
    line(index_finger.x, index_finger.y, thumb.x, thumb.y);

    //rotation > font choice
    //create an array where index 0 == text_sizing and index 1 == font
    let rotation = atan2(hand.wrist.y - hand.thumb_mcp.y, hand.wrist.x - hand.thumb_mcp.x);
    let font_index = map(rotation, 80, -130, 0, 4);
    // current_font = fonts[font_index];
    
  }
}

function mousePressed(){
  noLoop();
}