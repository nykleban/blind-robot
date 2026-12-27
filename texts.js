// game texts

const TEXTS = {
  title: "If you are a robot - you are blind",
  intro:
    "I have a robot vacuum at home, and I got curious. It can't see the apartment the way I do, so how does it know where the walls, the sofa or a glass door are? It turns out each sensor notices something the others miss. I didn't want to just explain this, I wanted you to feel it. So here you become the robot. You see only what its sensors tell you, make its mistakes, and find out why every part is there.",
  intro1: "Click to fire a laser. Every dot is something it hit.",
  intro2: "Drive with these keys.",
  intro3: "Find the exit. Its dots are yellow.",

  drive: "drive",
  restart: "restart",
  laser: "laser (hold it)",
  sound: "sound (hold it)",
  next: "Next room",
  again: "Try again",
  finish: "What did I learn?",
  replay: "Play again",

  out: "OUT",
  glass: "glass",
  noEcho: "no echo",
  found: "There's the exit.",
  bump: "Bump! Your bumper felt it. Slide along to draw its edge.",
  crash: "Crash! Without a bumper every hit damages you.",
  hitsLeft: "hits left: ",
  noLimit: "no limit",
  lost: "You're broken. Look at the room: what did your sensors miss?",

  levels: [
    {
      name: "Laser",
      start: "It's dark. Click around you and see where the light lands.",
      win: "This is lidar, and many robot vacuums have it. A small laser measures distance, and thousands of dots become a map.",
    },
    {
      name: "Glass",
      start: "The laser spins by itself now. Looks like the way to the exit is clear. Go!",
      win: "The laser went straight through the glass, so your map showed an open path. Only the bumper knew better.",
    },
    {
      name: "Sound",
      start:
        "The laser is off. Click to send sound. A bright dot is a loud echo, a dark dot is a quiet one. Yellow is the exit.",
      win: "This is an ultrasonic sensor, like the ones that help cars park. Glass gives a loud echo, but soft things swallow most of the sound, so real sensors can miss them.",
    },
    { name: "Choice" },
  ],

  choose: "One last room, with glass and soft furniture. Take two sensors.",
  sensors: {
    lidar: {
      name: "Lidar",
      good: "Precise dots from far away",
      bad: "Can't see glass",
      question: "What is lidar?",
      wiki: "https://en.wikipedia.org/wiki/Lidar",
    },
    sound: {
      name: "Ultrasound",
      good: "Hears glass",
      bad: "Few dots, soft things are faint",
      question: "What is an ultrasonic sensor?",
      wiki: "https://en.wikipedia.org/wiki/Ultrasonic_transducer",
    },
    bumper: {
      name: "Bumper",
      good: "Hit things as often as you like (without it, 3 hits and you're broken)",
      bad: "Feels only what it touches",
      question: "What is a touch sensor?",
      wiki: "https://en.wikipedia.org/wiki/Tactile_sensor",
    },
  },

  // level 4 pairs
  lidarSound: {
    start:
      "The laser spins by itself. Click to send sound where the way looks clear: a blue dot with no white ones is probably glass.",
    win: "The laser drew the room, and sound caught the glass the laser can't see.",
  },
  lidarBumper: {
    start: "The laser can't see glass, so feel for it. Touch things safely and slide along them to draw their edge.",
    win: "The laser drew the room from afar, and the bumper found the glass it missed. Many robot vacuums work this way.",
  },
  soundBumper: {
    start:
      "Click to send sound. You get few dots, but hits are free, so feel your way: slide along things to draw their edge.",
    win: "Sound found the walls and the glass, and the bumper was there for the things you noticed too late.",
  },

  endTitle: "Every sensor has a blind spot",
  endText:
    "That's why real machines carry several. A robot vacuum has a laser and a bumper. Many cars mix cameras, radar and ultrasound.",
  endMap: "What your robot knew",
  endRoom: "What was really there",
  endStats: "Things you hit: ",
};
