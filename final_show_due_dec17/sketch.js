let vid;
let handPose;
let hands = [];
let connections;

let models = [];
let objs = [];
let bg;

let should_rotate = false;
let rotation = 0;
let original_x_rot = 0;
let original_y_rot = 0;
let lerp_pitch = 0;
let lerp_yaw = 0;
let lerp_roll = 0;

let should_zoom = true;
let zoom_amt = 0;
let lerp_dist = 1;
let lerp_zoom = 500;

let should_animate = true;
let pause_animation = false;
let paused_track_pos;

let now;
let now_pinch;
let time_period = 2000;
let cooldown = 2000;
let threshold = 50;
let pinch_threshold = 15;
let last_check = 0;
let last_pinch_check = 0;
let previous_dists = [];
let previous_pinch_dists = [];

let left_pinch;
let right_pinch;
let animate = false;
let start_position;
let end_position;

let current_action_left = null;
let current_action_right = null;

let buffer;
let font;
let body_font;
let input_string = "meow";
let input_arr = [];
let model_string = [];
let console_strings = [];
let max_line = 10;
let save_canvas = false;
let screenshot_saved = false;



/*
TO DO:
UI biz
> use signals from specific things to narrate what is happening and which hand to use for what pre sketch starting or before hands go up

> map hand movements to controls: 
>> DONE: one hand rotates x, one hand rotates y, DONE: distance between each hand zooms the main object into a camera

!! DONE: changing system from affecting the camera system to affecting the object itself camera system inputs will be something else 

>> DONE: ^uses pinch or hand rotation for rotation ?
>> NO AND THEREFORE DONE: maybe add pinch thing changes it back to orbit control and stops hand movement
>> DONE: scale hand movemements relative to how far from the camera you are so movement clamps stay consistent > wrist to middle mcp
>> DONE: hands moving up and down, left, and right, tilt and clamp every so slightly (LARGE MOVEMENT CLAMP)
>> DONE: CHANGING -> all rotation handled by one hand hand[0] using keypoints3D 
>> DONE: ^ do i use this 3D matrix to rotate the camera or the object ? > object (camera rotation will be later)

>> slerp > use for instantiating new cameras for multiple camera movement

> if time:
>> make letter input thing instead of 3D model, some things already setup with textToModel
>> scale hand movements (maps + pinches) relative to a hand size i.e take in the approximate hand size and scale those up globally accordingly
*/

class Component{
  constructor(geometry, origin, target, direction, speed, max_size, texture) {
    this.geometry = geometry;
    this.origin = origin;
    this.target = target;
    this.direction = direction;
    this.speed = speed;
    this.max_size = max_size;
    this.texture = texture;

  }

  display(){
    push();
    model(this.geometry);
    pop();
  }

  animate_forward(){
    push();
    
    pop();
  }

  animate_backward(){
    push();

    pop();
  }
}

async function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);
  cam_1 = createCamera() //create multiple cameras if you want to rapidly switch views between camera systems

  // hand pose things
  console.log("ml5 version:", ml5.version);
  vid = createCapture(VIDEO, { flipped: true });  //makes it so that it is mirror
  vid.size(width, height);
  vid.hide();
  handPose = await ml5.handPose({ flipHorizontal: true });
  handPose.detectStart(vid, gotHands);
  connections = handPose.getConnections();  //lines between hand keypoints  
  setCamera(cam_1);

  angleMode(DEGREES);
  rectMode(CENTER);
  imageMode(CENTER);

  font = await loadFont('fonts/doto/Doto-Black.ttf');
  body_font = await loadFont('fonts/doto/Doto-Medium.ttf');
  textFont(font);
  textAlign(CENTER, CENTER);
  // textSize(250);

  bg = await loadImage('./img/background_sketch.png')
  //create graphics vs frame buffer > quicker ?
  // inverse = createGraphics(200, 200);  
  // buffer = createFramebuffer();

  start_position = createVector(0, 0, 0);
  end_position = createVector(-10, -20, 0);

  for (let i = 0; i < 9; i++){
    objs[i] = await loadModel('./models/puter_' + i + '.obj');
  }

  console_strings.push("RIGHT HAND FIRST THEN LEFT");
  //move this when creating input -> prob some sort of function in signal new input, resplit, delete old
  input_arr = input_string.split("");
  // recall when the new input string is in
  modelsPopulator();
}

function modelsPopulator(){
  // console.log("objects array: " + objs);
  // console.log("object passed: " + model);
  //test -> no texture yet

  // dont do for each, can't customize the target vector unless weird math or already stored in the class
  // need to create 2 arrays -> one for model movement up, one for model movement down -> direction things ?

  models.push(new Component((objs[0]), createVector(0,0,0), createVector(0,0,0), 0));
  for (let i = 1; i < objs.length; i++){
    models.push(new Component((objs[i]), createVector(0,0,0), createVector(10,-5,0)));
  }

  console.log("MODELS: " + models);
  addInput("MODELS LOADED");

  // for if i create text input if time
  // models = input_arr.map((entry, i) => new Component(, i, entries.length, range));

}

function displayModels(){
  push();
  normalMaterial();
  models.forEach((model, index) => {
    model.display();
  });
  pop();
}

function consoleDisplay(){
  push();
  noFill();
  stroke(255,0,255);
  strokeWeight(0.6);
  rectMode(CORNER);
  let box_x = width - width / 6 - 30;
  let box_y = height / 10 - 60;
  let box_w = width / 6;
  let box_h = height / 3;

  rect(box_x, box_y, box_w, box_h);

  fill(255,0,255);
  textAlign(RIGHT, TOP);
  textFont(font);
  text("INPUT:", box_x - 10, box_y + 10, box_w, 30);
 
  textFont(body_font);
  let formatted = console_strings.join('\n');
  // console.log("FORMATTED: " + formatted);
  text(formatted, box_x - 10, box_y + 50, box_w, box_h - 40);
  pop();
}

function addInput(string){
  if (console_strings.length == 0 || console_strings[console_strings.length - 1] != string){
    console_strings.push(string);
    if (console_strings.length > max_line){
      console_strings.shift();  
    }
  }
}

function draw() {
  background(240);

  //target line >> make sure translates also -> maybe put in animate function
  // push();
  // stroke(255,0,255,200);
  // strokeWeight(0.5);
  // line(0,0,0,100,-50,0);
  // let end_coords = worldToScreen(100,-50,0);
  // circle(100, -50, 10);
  // pop();
    image(bg, 0,0);

  
  push();
  translate(-width / 2, -height / 2); // remember tht 2D and 3D have different origins
  drawHands();
  rotationArea();
  pauseAnimation();
  screenshot();
  // printLog();
  
  // fake console log in top right
  consoleDisplay();

  pop();

  // orbitControl(); //change this to hand movements using rotate x, y, zoom etc.
  
  //camera 1 is at default settings, front view not zoomed in, not using frustum here < will warp dimensions
  //make event handler here

  //^ change event handler to while left hand stays still or hand[1] or whatever, not while the hand distance -> or hand distance done moving  so should zoom
  // contd. == false, then while the left hand doesn't move a ton, stay false, and run rotation if the right hand is moving. instead of passing one parameter, distance
  // contdd pass left and right hand positions and then calculate the distance inside check zoom, but then have both parameters for seeing if left or right is moving in the object array

  // console.log("should zoom: " + should_zoom);
  right_pinch = pinch(hands[0]);
  left_pinch = pinch(hands[1]);

  if(should_zoom){
    zoom_amt = zoom();
  }
  else if (should_zoom == false && left_pinch.pinched == true && pause_animation == false){
    addInput("LEFT PINCH : RESUME ZOOM");
    should_zoom = true;
  }

  if (should_rotate){
    rotation = obj_rotation();
  }

  // pulling back to origin
  lerp_yaw = lerp(lerp_yaw, original_y_rot, 0.05);
  lerp_pitch = lerp(lerp_pitch, original_x_rot, 0.05);
  
  push();

  translate(0, 0, zoom_amt);
  rotateY(lerp_yaw);
  rotateX(lerp_pitch);
  // rotateZ(lerp_roll);
  
  normalMaterial();
  // scale(3);

  // models.forEach((model, index) => {
  //   model.display();
  // });

  // box();

  // for (let i = 0; i < models.length; i++){
  //   console.log("models @ " + i + " : " + models[i]);
  // }


  push();
  scale(1, 1, 1);
  // ortho();
  // translate(-350,0,20);
  animateOnTrack();
  pop();

  if (save_canvas){
    addInput("IMAGE SAVED");
    saveCanvas('sketch', 'png');
    save_canvas = false;
    screenshot_saved = true;
  }

  pop();
}

function screenshot(){
  stroke(255,0,255);
  strokeWeight(0.6);
  noFill();

  let box_x = width / 10;
  let box_y = height * 3 / 4;
  let box_w = width / 10;
  let box_h = width / 10;

  rect(box_x, box_y, box_w, box_h);

  push();
  fill(255,0,255);
  textSize(12);
  textAlign(LEFT, CENTER);
  text("SCREENSHOT", box_x, box_y - box_h / 2 - 15, box_w, box_h);
  pop();

  // console.log("hand at 0: " + hands[0] + " , handedness: " + hands[0].handedness)
  if (hands.length > 1 && hands[1].handedness == "Left"){
    let thumb = hands[1].thumb_tip;
    let index = hands[1].index_finger_tip;
    push();
    translate(width / 2, height / 2); // remember tht 2D and 3D have different origins
    let left_pinched = pinch(hands[1]).pinched;
    pop();
    if (contains(thumb.x, thumb.y, box_x, box_y, box_w, box_h) == true && contains(index.x, index.y, box_x, box_y, box_w, box_h) == true){
      // console.log("screenshot save: " + screenshot_saved);
      if (screenshot_saved == false){
        // console.log("save canvas");
        save_canvas = true;
      }
      else {
        save_canvas = false;
      }
    }
  }
  
}


function animateOnTrack(){
  if (hands.length > 0){
    if (hands[0].handedness == "Right"){
      // console.log(track_pos); //range ~20-250 for my hand (could scale this relative to other peoples hand)
      let track_pos = right_pinch.dist;
      models.forEach((model, index) => {
        stroke(255,0,255,255);
        strokeWeight(0.5);
        // line(model.origin.x, model.origin.y, model.origin.z, model.target.x, model.target.y, model.target.z);
        //range of motion for normalized hand distance is 120 -> 670
        let mapped_track;
        if (pause_animation == false){
          mapped_track = map(track_pos, 20, 250, 0, 1);
          // console.log("MAPPED TRACK: " + mapped_track);
          // addInput("RIGHT PINCH : ANIMATING");
        }
        else{
          mapped_track = map(paused_track_pos, 20, 250, 0, 1);
        } 
        //add offset based on final model
        //constrain offset + mapped_track so it can't exceed 0, 1 -> or manually calculate in the target vectors of each obj
        let current_pos = p5.Vector.lerp(model.origin, model.target, mapped_track);
        // console.log("CURRENT_POS: " + current_pos);
        // console.log("THIS IS MODEL: " + index + ", ORIGIN: " + model.origin + ",  TARGET: " + model.target);
        translate(current_pos.x, current_pos.y, current_pos.z);
        noStroke();
        model.display();

        now_pinch = millis();
        previous_pinch_dists.push({ dist: track_pos, time: now_pinch });
        if (now > 10000){ // don't start immediately -> can change this to a bool at somepoint based on hand gestures
          // check_pinch(now_pinch); < a little buggy, see if there's alternative
        }

      });
    }
  }
  else{
    console.log("two hands in view or no hands -> should repeat");
    displayModels();
  }
}

function pauseAnimation(){
  stroke(255,0,255);
  strokeWeight(0.6);
  noFill();

  let box_x = width / 5;
  let box_y = height / 3;
  let box_w = width / 4;
  let box_h = width / 4;

  rect(box_x, box_y, box_w, box_h);

  push();
  fill(255,0,255);
  textSize(16);
  textAlign(LEFT, CENTER);
  text("PAUSE ROTATION : PINCH LEFT HAND", box_x, box_y - box_h / 2 - 15, box_w, box_h);
  pop();

  // console.log("hand at 0: " + hands[0] + " , handedness: " + hands[0].handedness)
  if (hands.length > 1 && hands[1].handedness == "Left"){
    let center = palmPoint(hands[1]);
    push();
    translate(width / 2, height / 2); // remember tht 2D and 3D have different origins
    let left_pinched = pinch(hands[1]).pinched;
    pop();
    if (contains(center.x, center.y, box_x, box_y, box_w, box_h) == true){
      if (left_pinched == true){
        pause_animation = true;
        addInput("LEFT PINCH : PAUSE ANIMATION");
        console.log("pinch in zone -> pause animation");
        paused_track_pos = right_pinch.dist;
      }
    }
    else{
      if (pause_animation == true && left_pinched == true){
        addInput("LEFT PINCH : RESUME ANIMATION");
        pause_animation = false;
      }
    }
  }
}

function rotationArea(){
  stroke(255,0,255);
  strokeWeight(0.6);
  noFill();

  let box_x = width * 3 / 5;
  let box_y = height * 2 / 3;
  let box_w = width / 4;
  let box_h = width / 4;

  rect(box_x, box_y, box_w, box_h);

  push();
  fill(255,0,255);
  textSize(16);
  text("ROTATION ZONE : RIGHT HAND", box_x, box_y, box_w, box_h);
  pop();

  if (hands.length > 0){
    // not knowing handedness is messing it up ^ not enough confidence
    if (hands[0].handedness == "Right"){
      let center = palmPoint(hands[0]);
      if (contains(center.x, center.y, box_x, box_y, box_w, box_h) == true ){
        should_rotate = true;
        // addInput("RIGHT IN ZONE : ROTATING");
      }
      else {
        // addInput("EXIT ZONE : STOPPING ROTATE");
        should_rotate = false;
      }
    }
  }

}

function contains(x, y, box_x, box_y, box_w, box_h){
  let half_w = box_w / 2;
  let half_h = box_h / 2;

  return (
    x >= box_x - half_w &&
    x <= box_x + half_w &&
    y >= box_y - half_h &&
    y <= box_y + half_h
  )
}

function pinch(hand){
  if (hand){
    let index_finger = hand.index_finger_tip;
    let thumb = hand.thumb_tip;

    let point_x = (index_finger.x + thumb.x) / 2;
    let point_y = (index_finger.y + thumb.y) / 2;
   
    push();
    translate(-width / 2, -height / 2);
    let pinch = dist(index_finger.x, index_finger.y, thumb.x, thumb.y);
    stroke(255, 0, 255, 100);
    line(index_finger.x, index_finger.y, thumb.x, thumb.y);
    pop();

    if(pinch < 30){
      return { pinched: true, dist: pinch };
    }
    else{
      return { pinched: false, dist: pinch };
    }
  }
  return { pinched: false, dist: null };
}

function obj_rotation(){
  // rotation_x -> first hand
  let mov_vectors = hand_vectors(hands[0]);

  if (mov_vectors){
    let yaw = atan2(mov_vectors.normal.x, mov_vectors.normal.z);
    let pitch = asin(-mov_vectors.normal.y);
    let roll = atan2(mov_vectors.right.y, mov_vectors.up.y);

    // console.log("YAW: " + yaw);
    // console.log("PITCH: " + pitch);

    let mapped_yaw = map(yaw, -160, -20, -270, 270, true);
    let mapped_pitch = map(pitch, -40, 20, -270, 270, true);
    lerp_yaw = lerp(lerp_yaw, mapped_yaw, 0.005);
    lerp_pitch = lerp(lerp_pitch, mapped_pitch, 0.005);

    if (lerp_yaw > lerp_pitch){
      return ({ full: lerp_yaw, dampen: lerp_pitch });
    }
    else{
      return ({ full: lerp_pitch, dampen: lerp_yaw });
    }
  }
}

function hand_vectors(hand){
  if (hand) {
    // UNITS ARE IN METERS NO LONGER PIXELS FOR COORD 3D : origin is average of knuckles not center of canvas

    // let points_3D = hand.keypoints3D; //keypoints 3D still will return all of the keypoints normally under the same name but w a z
    // console.log("POINTS_3D ARRAY: " + points_3D);
    // check
    // console.log("WRIST FROM KEYPOINTS3D ARRAY: " + hand.keypoints3D[0].x);
    // console.log("WRIST FROM OBJECT: " + hand.wrist.x3D); << same deal

    // vector from origin to points
    let wrist_vector = createVector(hand.wrist.x3D, hand.wrist.y3D, hand.wrist.z3D);
    let middle_vector = createVector(hand.middle_finger_mcp.x3D, hand.middle_finger_mcp.y3D, hand.middle_finger_mcp.z3D);
    let index_vector = createVector(hand.index_finger_mcp.x3D, hand.index_finger_mcp.y3D, hand.index_finger_mcp.z3D);
    let pinky_vector = createVector(hand.pinky_finger_mcp.x3D, hand.pinky_finger_mcp.y3D, hand.pinky_finger_mcp.z3D);

    let up_vector = p5.Vector.sub(middle_vector, wrist_vector).normalize();
    let side_vector = p5.Vector.sub(index_vector, pinky_vector).normalize();
    let normal_vector;
    //right hand = hand[0];
    if (hand.handedness == "Right"){
      normal_vector = p5.Vector.cross(up_vector, side_vector).normalize();
    }
    //left hand = hand[0]
    else{
      normal_vector = p5.Vector.cross(side_vector, up_vector).normalize();
    }
    let right_vector = p5.Vector.cross(normal_vector, up_vector).normalize();
    // up,right,normal = y,x,z respectively on the hand
    
    // console.log("UP VECTOR: " + up_vector);
    // console.log("UP VECTOR: " + up_vector.x);
    // console.log("RIGHT VECTOR: " + right_vector);
    // console.log("NORMAL VECTOR: " + normal_vector);

    // access with obj.up.x obj.up.y obj.up.z etc.
    return { right: right_vector, up: up_vector, normal: normal_vector };
  }
  return null;
}

function zoom(){
  let zoom_amt = normalize_var(hand_distance());
  if (zoom_amt){
    //clamp it based on size of main_scene -> do this based on final object / change specs
    // let mapped_zoom = map(zoom_amt, 1.5, 4.0, 700, 120); <- for affecting camera
    // if (mapped_zoom < 120){
    //   mapped_zoom = 120;
    // }
    let mapped_zoom = map(zoom_amt, 1.5, 3.5, 120, 650); //for affecting object -> clamp will change
    // console.log("ZOOM AMT: " + zoom_amt);
    // console.log("MAPPED ZOOM: " + mapped_zoom);
    if (mapped_zoom > 600){
      mapped_zoom = 600;
    }
    else if (mapped_zoom < 120){
      mapped_zoom = 120;
    }
    lerp_zoom = lerp(lerp_zoom, mapped_zoom, 0.10);
    // console.log("LERP ZOOM : " + lerp_zoom);
    
    // NO LONGER AFFECTING CAMERA ONLY OBJECT
    // cam_1.setPosition(0, 0, lerp_zoom);

    return lerp_zoom;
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
    // console.log("normalized distance: " + normal_dist);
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
    now = millis();
    previous_dists.push({ dist: hand_distance, time: now });
    if (now > 10000){ // don't start immediately -> can change this to a bool at somepoint based on hand gestures
      check_zoom(now);
    }
    // console.log("---------HAND DISTANCE: " + hand_distance);

    lerp_dist = lerp(lerp_dist, hand_distance, 0.1);
    return lerp_dist;
  }
  return null;
}

function check_zoom(now){
  // console.log("PREVIOUS DISTANCES: " + previous_dists);
  previous_dists = previous_dists.filter(i => now - i.time <= time_period);
  // console.log("PREVIOUS DISTANCES AFTER MAPPING: " + previous_dists);
  if (previous_dists.length > 5) {
    let distances_list = previous_dists.map(i => i.dist);
    let min_dist = min(distances_list);
    let max_dist = max(distances_list);
    let range = max_dist - min_dist;
    // console.log("THIS IS THE RANGE OF THE MOVEMENT: " + range);
    // console.log("THIS IS NOW: " + now);
    // console.log("THIS IS LAST_CHECK: " + last_check);
    if (range < threshold && now - last_check > cooldown){

      last_check = now;
      previous_dists = [];
      should_zoom = false;
      addInput("NO MOVEMENT : STOPPING ZOOM");
      console.log("no movement detected -> no zoom");
    }
    else {
      should_zoom = true;
    }
  }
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
  let average_x = sum_x / surrounding.length;
  let average_y = sum_y / surrounding.length;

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
    let index_finger = hand.index_finger_tip;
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
  screenshot_saved = false;
  // noLoop();
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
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


/* GRAVEYARD:
In draw -> based on the hand information
  if (mov_vectors){
    lerp_right = p5.Vector.lerp(lerp_right, mov_vectors.right, 0.005);
    lerp_up = p5.Vector.lerp(lerp_up, mov_vectors.up, 0.005);
    lerp_normal = p5.Vector.lerp(lerp_normal, mov_vectors.normal, 0.005);
  }
  if (mov_vectors){
    applyMatrix(
      mov_vectors.right.x, mov_vectors.right.y, mov_vectors.right.z, 0,
      mov_vectors.up.x, mov_vectors.up.y, mov_vectors.up.z, 0,
      mov_vectors.normal.x, mov_vectors.normal.y, mov_vectors.normal.z, 0,
      0, 0, 0, 1
    );
  }


frame buffer -> in draw
  clear();

  image(buffer, 0, 0);

  push();
  drawingContext.disable(drawingContext.DEPTH_TEST);
  blendMode(DIFFERENCE);

  noStroke();
  fill(255);

  rect(200,200,1000,20);
  rect(0,-10,300,100);
  // drawingContext.enable(drawingContext.DEPTH_TEST);

  blendMode(BLEND);
  drawingContext.enable(drawingContext.DEPTH_TEST);
  pop();


in class component new constructor > for input text via text box tool
  constructor(origin, target, char, geometry, texture, speed, max_size) {
    this.origin = origin;
    this.target = target;
    this.char = char;
    this.geometry = geometry;
    this.texture = texture;
    this.speed = speed;
    this.max_size = max_size;
  }
if time text input -> 3D string
function makeGeometry(string){
  let string_geo = font.textToModel("string", )

}

function check_pinch(now_p){
  // console.log("PREVIOUS DISTANCES: " + previous_dists);
  previous_pinch_dists = previous_pinch_dists.filter(i => now_p - i.time <= time_period);
  // console.log("PREVIOUS DISTANCES AFTER MAPPING: " + previous_pinch_dists);
  if (previous_pinch_dists.length > 5) {
    let distances_list = previous_pinch_dists.map(i => i.dist);
    let min_dist = min(distances_list);
    let max_dist = max(distances_list);
    let range = max_dist - min_dist;
    console.log("THIS IS THE RANGE OF THE MOVEMENT: " + range);
    console.log("THIS IS NOW: " + now);
    console.log("THIS IS LAST_CHECK: " + last_check);
    if (range < pinch_threshold && now_p - last_pinch_check > cooldown){

      last_pinch_check = now_p;
      previous_pinch_dists = [];
      should_animate = false;
      console.log("no pinch movement detected -> stopping animation");
    }
    else {
      should_animate = true;
    }
  }
}

*/