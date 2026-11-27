//to do visualization of ALL of your data
//total screentime per day in HOURS from 11.12.26 -> 11.18.2026 inclusive

let screen_time = [10.32, 7.8, 5.83, 8.53, 10.4, 7.58, 9.65];
let days_of_week = ["thursday", "friday", "saturday", "sunday", "monday", "tuesday", "wednesday"];

let screen_data = {
  "thursday": 10.32,
  'friday': 7.8,
  'satuday': 5.83,
  'sunday': 8.53,
  'monday': 10.4,
  'tuesday': 7.58,
  'wednesday': 9.65,
  screen_time: screen_time,
  days_of_week: days_of_week
}

//json data -> data source for vis
const data = [{"day of week":"thursday","notifications":208,"pickups":122,"screen_time":619,"most used app":"youtube","most used app time":136,"social_time":148,"entertainment time":198},
{"day of week":"friday","notifications":162,"pickups":157,"screen_time":468,"most used app":"youtube","most used app time":153,"social_time":161,"entertainment time":155},
{"day of week":"saturday","notifications":162,"pickups":114,"screen_time":350,"most used app":"instagram","most used app time":88,"social_time":130,"entertainment time":46},
{"day of week":"sunday","notifications":114,"pickups":80,"screen_time":512,"most used app":"youtube","most used app time":113,"social_time":122,"entertainment time":115},
{"day of week":"monday","notifications":142,"pickups":125,"screen_time":624,"most used app":"youtube","most used app time":203,"social_time":205,"entertainment time":205},
{"day of week":"tuesday","notifications":143,"pickups":123,"screen_time":455,"most used app":"youtube","most used app time":175,"social_time":183,"entertainment time":183},
{"day of week":"wednesday","notifications":149,"pickups":86,"screen_time":579,"most used app":"instagram","most used app time":136,"social_time":223,"entertainment time":116}];

/* 
categories

day of week	
notifications	
pickups	
screen time	
most used app	
most used app time
social time
entertainment time																					
*/

let font;
let baseline;

let letter_count = data.length;
let target_string = ['κ', 'α', 'τ', 'ά', 'ρ', 'α', '.']; //κατάρα.
let mapped_string = [];
let points_array = [];

//TO DO:
//-> if continuing on this, change the colors back, but also add imagery, and make it so that all the circles move in accorange to mouse position
// ^ they follow the mouse but are clamped to be within a certain range, use ending x,y, coords
//note something going on with the random system for if there are more notifications than points, maybe something to do with the % in the looping system

async function setup() {
  createCanvas(windowWidth, windowHeight);
  randomSeed(103513485104);
  // screen_time.forEach((day, index) => {
  //   console.log(`Day ${index+1}: ${day} hours`);
  // });

  font = await loadFont('./fonts/Roboto_Mono/static/RobotoMono-Regular.ttf');
  textFont(font);
  textSize(height/2.5);
  stroke(255, 0, 255);
  fill(255, 0, 255);
  baseline = textAscent();


  buildLetter(); //maps the data to each letter in the target string
  notification(letterPoints());
  
  // youtube = rgb(255, 0, 51);
  // instagram = rgb(253, 1, 186);

}

function draw() {
  // background(220);

  // //for in loop modern only reserved for OBJECTS, prints keys
  // for (let item in screen_data){
  //   console.log(item);
  // }

  // //another way to do ^ alladat
  // Object.keys(screen_data).forEach((item,index) => {
  //   console.log(item);
  // });

  // console.log(typeof screen_data);

  // screen_time.forEach((day, index) => {
  //   // console.log(`Day ${index+1}: ${day} hours`);
  //   let size = map(day, min(screen_data.screen_time), max(screen_data.screen_time), 30, height/4);
  //   let x_pos = map(index, 0, screen_data.screen_time.length-1, 150, width - 150);
  //   circle(x_pos, height/2, size);
  // });
  
  // days_of_week.forEach((day, index) => {
  //   let x_pos = map(index, 0, screen_data.days_of_week.length-1, 150, width - 150);
  //   text(day, x_pos, height/2 + 50);
  // });


//   for (let i = 0; i < data.length; i++){
//     for (item in data[i]){
//       console.log(item);
//     }
//   } 
}

function buildLetter(){
  let string = target_string;
  let screen_data = data;
  
  mapped_string = screen_data.map((entry, i) => new Letter(entry, target_string[i], i));
  // console.log(mapped_string);
}


function letterPoints(){
  let range = createRange("pickups");

  mapped_string.forEach((letter, i) => {
    // console.log(range.min);
    // console.log(range.max);
    // console.log(letter.day_data.pickups);

    let sample_factor = map(letter.day_data.pickups, range.min, range.max, 0.05, 0.5)
    let letter_display = font.textToPoints(letter.letter, letter.spacing, letter.y, {sampleFactor: sample_factor});
    // console.log(letter_display);
    
    points_array.push(letter_display);
    console.log(points_array);

    for (let p of letter_display){
      if(letter.day_data["most used app"] == "youtube"){
        print("youtube");
        stroke(255, 0, 51, 200);
        fill(255, 0, 51, 200);
      }
      else if(letter.day_data["most used app"] == "instagram"){
        print("instagram");
        stroke(253, 1, 186, 200);
        fill(253, 1, 186, 200);
      }

      //vary sizing dependent on screentime 
      let modifier = random(0, letter.day_data["most used app time"]);
      let mod_scale = createRange("most used app time");
      let mapped_modifier = map(modifier, mod_scale.min, mod_scale.max, 0.1, 0.5);
      let scale = letter.day_data.screen_time;
      let scale_range = createRange("screen_time");
      let mapped_scale = map(scale, scale_range.min, scale_range.max, 0.5, 1.5);
      // stroke(255,0,255,200);
      // fill(255,0,255,200);
      circle(p.x, p.y, mapped_scale - mapped_modifier);
      // point(p.x, p.y);
    }
  });

  return points_array;
}

function createRange(key){
  let values = data.map((d) => d[key]);
  // console.log(values);
  return { min: min(values), max: max(values) };
}


function notification(){
  //!! eyes tracking may not work, maybe just use images

  // points_array.forEach((points, i) => {
  //     points.forEach((coords, i) => console.log(coords));
  // });
  mapped_string.forEach((letter, i) => {
    // stroke(255,0,255,40);
    // fill(255,0,255,40);

    if(letter.day_data["most used app"] == "youtube"){
      print("youtube");
      stroke(255, 0, 51, 40);
      fill(255, 0, 51, 40);
    }
    else if(letter.day_data["most used app"] == "instagram"){
      print("instagram");
      stroke(253, 1, 186, 40);
      fill(253, 1, 186, 40);
    }

    let paired_points = points_array[i]; //same paired index
    let interval = paired_points.length / letter.eyes
    let rounded_interval = Math.floor(interval);

    console.log(interval);
    console.log(rounded_interval);

    let per_point = letter.eyes / paired_points.length;
    let rounded_per_point = Math.ceil(per_point);

    //base node circle based on social time
    let scale = letter.day_data.social_time;
    let range_scale = createRange("social_time");
    let mapped_scale = map(scale, range_scale.min, range_scale.max, 5, 55);

    //edge case more notifications then points -> i think this can go somewhere else but its going here for now
    if (rounded_interval == 0){
      console.log("edge case");
      for (let j = 0; j < letter.eyes; j++){
        //affect the node circle range based on entertainment time
        let modifier = random(0, letter.day_data["entertainment time"]);
        let mod_scale = createRange("entertainment time");
        let mapped_modifier = map(modifier, mod_scale.min, mod_scale.max, 5, 50);

        start_x = paired_points[j % paired_points.length].x;
        start_y = paired_points[j % paired_points.length].y;
       
        let spawn_x_start = letter.spacing - 50;
        let spawn_x_end = letter.spacing + textWidth(letter.letter) + 50;
        if (i == 0){
          spawn_x_start -= 100;
        }
        else if (i == mapped_string.length - 1){
          spawn_x_end += 200;
        }
        let random_y_upper = random(50, letter.y + textAscent() - 10);
        let random_y_lower = random(letter.y + 10, height - 100);

        let spawn_range_x = random(spawn_x_start, spawn_x_end);
        let spawn_range_y;
        let choose_range = Math.floor(random(0, 10));
        // console.log("CHOICE: " + choose_range);
        if (start_y < letter.y - textAscent()/6  && (i != mapped_string.length-1)){
          spawn_range_y = random_y_upper;
        }
        else if (i != mapped_string.length-1){
          spawn_range_y = random_y_lower;
        }
        else if (start_y < letter.y - textAscent()/10){
          spawn_range_y = random_y_upper;
        }
        else{
          spawn_range_y = random_y_lower;
        }
            
        line(start_x, start_y, spawn_range_x, spawn_range_y);
        circle(spawn_range_x, spawn_range_y, mapped_scale - mapped_modifier);
      }
    }
    else {
      let remaining = paired_points.length - letter.eyes;
      let shuffled_array = shuffleThis(paired_points);
      let reduced = shuffled_array.length - remaining;
      // console.log("shuffled_array: " + shuffled_array);
      // console.log("shuffled array check: " + shuffled_array.length);

    
      for (let j = 0; j < reduced; j++){
        //affect the node circle range based on entertainment time
        let modifier = random(0, letter.day_data["entertainment time"]);
        let mod_scale = createRange("entertainment time");
        let mapped_modifier = map(modifier, mod_scale.min, mod_scale.max, 5, 50);

        let start_x = paired_points[j].x; // start points and randomization is working
        let start_y = paired_points[j].y;
        // console.log("x: " + start_x + ", y: " + start_y);

        //randomizing ending point
        // let spawn_range_x = textWidth(letter.letter) + 50;
        let spawn_x_start = letter.spacing - 50;
        let spawn_x_end = letter.spacing + textWidth(letter.letter) + 50;
        if (i == 0){
          spawn_x_start -= 100;
        }
        else if (i == mapped_string.length - 1){
          spawn_x_end += 100;
        }

        let random_y_upper = random(50, letter.y + textAscent() - 10);
        let random_y_lower = random(letter.y + 10, height - 100);

        let spawn_range_x = random(spawn_x_start, spawn_x_end);
        let spawn_range_y;
        let choose_range = Math.floor(random(0, 10));
        // console.log("CHOICE: " + choose_range);
        if ((start_y < letter.y - textAscent()/7)){
          spawn_range_y = random_y_upper;
        }
        else{
          spawn_range_y = random_y_lower;
        }
            
        line(start_x, start_y, spawn_range_x, spawn_range_y);
        circle(spawn_range_x, spawn_range_y, mapped_scale - mapped_modifier);

      }

      console.log(rounded_interval);
      console.log(paired_points.length);
    }
  });

  //takes in points_array[] each index of points_array[] contains an array of each point at each index, each point contains an x and a y coord
  //use the x and the y to instantiate random points throughout to put up the eyes and billboard
  //the length of each array of points = number of points, divide that by the number of notifications, thats the amount to "skip by" in the for loop i.e. +=5
  //^ this is for an ordered spread, or take a random spread where randomly (however many notiifcations you have that day) choose an index as the start point
  //^^ all of that is the starting x,y, for a line. Then take a random x,y, within the range allowed for each letter, (first and last have different cases), and then that is the second x,y,
  // at the second x, y, put a rectangle

  //if there are more notifications than there are points, if day_data.eyes > that day data . array length(), run it through it again until all notifications are populated
}

function shuffleThis(array){
  let current_index = array.length

  while(current_index != 0){

    let rand_index = Math.floor(Math.random() * current_index);
    current_index--;
    [array[current_index], array[rand_index]] = [array[rand_index], array[current_index]]; //swap current w random

  }
  return array;
}


class Letter {
  constructor(data, letter, index, prev_letter) {
    this.day_data = data;
    this.letter = letter;
    this.spacing = (index * 180 + (width/5) - 100);
    this.y = height/2 + baseline/4;
    this.eyes = data.notifications;
  }
}