// sections.js - maps each building to a section of profile.js

// The order here is also the order of the plain resume
export const SECTIONS = [
  { id: "about", building: "Home", title: "About" },
  { id: "education", building: "ADA University", title: "Education" },
  { id: "experience", building: "Workshop", title: "Experience" },
  { id: "projects", building: "Lab", title: "Projects" },
  { id: "skills", building: "Library", title: "Skills" },
  { id: "languages", building: "Language school", title: "Languages" },
  { id: "funfacts", building: "Park", title: "Fun facts" },
  { id: "contact", building: "Post office", title: "Contact" }
];

export function getSection(id) {
  return SECTIONS.find((section) => section.id === id);
}
