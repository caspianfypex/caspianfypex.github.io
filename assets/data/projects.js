// projects.js - project content as a JS data array
//
// To add a project, copy one object, paste it into the array and edit it.
// No HTML changes are needed: cards, the pop-up and the filter buttons are all
// built from this file.
//
//   id           unique, lowercase-hyphenated
//   title        shown on the card and in the pop-up
//   course       course name
//   date         free text, e.g. "2026" or "Nov 2026"
//   summary      one short line for the card
//   description  full text for the pop-up
//   whatILearned text for the "What I learned" section
//   tags         each unique tag becomes a filter button
//   images       [{ src, alt, small }] - the first image is the card cover.
//                `small` is optional: a 600px-wide copy, used for the cards on small screens
//   links        [{ label, url }]
//
// Resize new images to at most 1200px wide and compress them before adding.

const projects = [
  {
    id: "logic-gates",
    title: "Logic Gates",
    course: "SITE 1101",
    date: "17.10.2026",
    summary: "Constructed an OR gate with Munir Hazi.",
    description:
      "Constructed an OR gate with Munir Hazi, assisted with its explanation in the video, and edited the video using an online video editor.",
    whatILearned:
      "Building the OR gate taught me how a logic gate works as a real circuit, not just a truth table. I connected transistors, resistors, buttons, and an LED on a breadboard so that either input turns the LED on. Explaining the circuit on camera and editing the video also taught me how to present a technical idea clearly.",
    tags: ["Course", "Electronics", "Video"],
    images: [
      {
        src: "assets/img/projects/project1-1.jpg",
        small: "assets/img/projects/project1-1-600.jpg",
        alt: "A student in a black cap sits at a lab table, holding a breadboard and speaking to the camera"
      },
      {
        src: "assets/img/projects/project1-2.jpg",
        small: "assets/img/projects/project1-2-600.jpg",
        alt: "Hands placing components on a breadboard, with jumper wires on the table beside it"
      },
      {
        src: "assets/img/projects/project1-3.jpg",
        small: "assets/img/projects/project1-3-600.jpg",
        alt: "Breadboard with a power supply module, push buttons and transistors being assembled by hand"
      },
      {
        src: "assets/img/projects/project1-4.jpg",
        small: "assets/img/projects/project1-4-600.jpg",
        alt: "Close-up of the wired circuit on a breadboard with yellow jumper wires, push buttons and a green LED"
      }
    ],
    links: [{ label: "Watch the video on YouTube", url: "https://youtu.be/5c5RCa7e318" }]
  },
  {
    id: "hour-of-ai",
    title: "Hour of AI",
    course: "SITE 1101",
    date: "30.11.2026",
    summary: "Explained one level of the ‘Bug Arena’ game to students.",
    description:
      "Prepared certificates, gave the introduction and explained one level of the ‘Bug Arena’ game to students, edited the video using a video editor, and participated in narrating the video.",
    whatILearned:
      "Teaching the ‘Bug Arena’ game to students taught me to break coding down into simple steps a beginner can follow. Introducing the session and explaining a level made me more confident speaking in front of a class. Preparing the certificates, narrating, and editing the video also strengthened my teamwork.",
    tags: ["Course", "Teaching", "Video"],
    images: [
      {
        src: "assets/img/projects/project2-1.jpg",
        small: "assets/img/projects/project2-1-600.jpg",
        alt: "A classroom of school students at their desks facing presenters beside a whiteboard"
      },
      {
        src: "assets/img/projects/project2-2.jpg",
        small: "assets/img/projects/project2-2-600.jpg",
        alt: "Volunteers helping students at their desks while a coding game is projected on the board"
      },
      {
        src: "assets/img/projects/project2-3.jpg",
        small: "assets/img/projects/project2-3-600.jpg",
        alt: "A presenter in a black shirt stands in front of a screen showing a block-based coding lesson"
      },
      {
        src: "assets/img/projects/project2-4.jpg",
        small: "assets/img/projects/project2-4-600.jpg",
        alt: "The team of presenters standing in a line at the front of the classroom"
      }
    ],
    links: [{ label: "Watch the video on YouTube", url: "https://youtu.be/-L8_PZzoUCA" }]
  },
  {
    id: "robotics",
    title: "Robotics",
    course: "SITE 1101",
    date: "28.11.2026",
    summary: "Developed a program with Omar Haziyev and configured motor movements.",
    description:
      "Developed the program with Omar Haziyev, configured motor movements, explained the programming, and assisted with recording the video.",
    whatILearned:
      "I learned how code turns into real movement. I configured the motors and tested the robot on the track, fixing problems until it behaved correctly. This taught me patience in debugging and in explaining the program.",
    tags: ["Course", "Robotics", "Programming", "Video"],
    images: [
      {
        src: "assets/img/projects/project3-1.jpg",
        small: "assets/img/projects/project3-1-600.jpg",
        alt: "Four team members posing together for a photo in the lab"
      },
      {
        src: "assets/img/projects/project3-2.jpg",
        alt: "A LEGO EV3 robot held next to a laptop while it is being programmed"
      },
      {
        src: "assets/img/projects/project3-3.jpg",
        alt: "The LEGO EV3 robot on the floor beside a black line"
      },
      {
        src: "assets/img/projects/project3-4.jpg",
        small: "assets/img/projects/project3-4-600.jpg",
        alt: "Four team members, one of them holding the LEGO EV3 robot and explaining it to the camera"
      }
    ],
    links: [{ label: "Watch the video on YouTube", url: "https://youtu.be/U5otQ8nl5P4" }]
  }
];

// Also exposed on window so the game's modules can read the same data
window.projects = projects;
