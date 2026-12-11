// profile.js - shared resume facts, used by the About page and the game
//
// This is a plain script that sets window.PROFILE, so both kinds of page can use it:
//   About page:  <script src="assets/data/profile.js" defer></script>
//   Game module: import "../../data/profile.js";
//
// Project content lives separately in assets/data/projects.js.
// Note: the Home page (index.html) still has its intro text written in its HTML.

window.PROFILE = {
  name: "Sinan Tahirov",

  photo: {
    src: "assets/img/profile/profile.jpg",
    alt: "Sinan Tahirov in a navy zip-neck sweater, leaning against a light wall",
    size: 394
  },

  tagline: "First-year CS student at ADA University who breaks things to learn how they work.",

  intro:
    "I am from Azerbaijan and currently study Computer Science at ADA University, starting in Fall 2026. I am interested in Artificial Intelligence, Machine Learning, and Backend Engineering, and I have practical experience developing backend applications and AI-powered systems. My long-term academic goal is to pursue a Master's degree in AI/ML in the United States.",

  status: [
    { label: "Currently studying", value: "BSCS at ADA" },
    { label: "Working", value: "Crocusoft" },
    { label: "Based in", value: "Baku" }
  ],

  // Timelines: newest at the top, oldest at the bottom.
  // Entries whose year contains "Present" get a filled dot.
  education: [
    {
      year: "Fall 2026–Present",
      title: "Computer Science at ADA University",
      detail: "BSCS. Interested in AI, Machine Learning, and Backend Engineering."
    },
    {
      year: "Jan 2026",
      title: "Advanced Learning Algorithms",
      detail: "DeepLearning.AI course."
    },
    {
      year: "Dec 2025",
      title: "Supervised Machine Learning",
      detail: "DeepLearning.AI course."
    }
  ],

  // kind: "work" entries appear in the game's Workshop, "personal" ones in its Park.
  // The About page shows all of them under "Activities".
  activities: [
    {
      kind: "work",
      year: "2026–Present",
      title: "Part-time Backend Developer at CROCUSOFT",
      detail: "Working with Python, FastAPI, PostgreSQL, Redis, and Docker."
    },
    {
      kind: "work",
      year: "2026",
      title: "University engineering projects",
      detail: "LEGO EV3 robotics, logic gates, and programming."
    },
    {
      kind: "work",
      year: "2026",
      title: "AI-powered legal document analysis",
      detail: "Worked on it using RAG, vector databases, and LLMs."
    },
    {
      kind: "work",
      year: "2026",
      title: "Car Price Prediction",
      detail: "A machine-learning-based car price prediction project using real-world automotive data."
    },
    {
      kind: "personal",
      year: "2025–Present",
      title: "Gym training",
      detail: "Regular gym training and personal fitness development."
    }
  ],

  practicalExperience: "Practical experience developing backend applications and AI-powered systems.",

  skills: {
    technical: [
      { group: "Programming", items: ["Python", "SQL"] },
      { group: "Backend", items: ["FastAPI", "REST APIs", "SQLAlchemy", "Pydantic", "Alembic", "OAuth2/JWT", "Redis"] },
      { group: "Databases", items: ["PostgreSQL", "SQLite"] },
      { group: "Infrastructure", items: ["Docker", "Git", "GitHub"] },
      {
        group: "AI/ML",
        items: [
          "scikit-learn",
          "XGBoost",
          "Supervised Learning",
          "RAG",
          "LLMs",
          "LangChain",
          "FAISS",
          "BM25",
          "Vector search",
          "Prompt engineering"
        ]
      }
    ],
    other: [
      "Problem-solving and analytical thinking",
      "Project management and product development",
      "Entrepreneurship and business development",
      "Teamwork and collaboration",
      "Technical documentation and presentation"
    ]
  },

  languages: ["Azerbaijani", "Turkish", "Russian", "English"],

  funFacts: [
    {
      title: "Builds real products",
      text: "I enjoy building real-world software products rather than limiting myself to theoretical learning. I often take projects from an initial idea through development and implementation."
    },
    {
      title: "Backend and AI together",
      text: "I am particularly interested in combining Backend Engineering with AI Engineering, especially building practical applications powered by Machine Learning and LLMs."
    },
    {
      title: "Entrepreneurial",
      text: "I am entrepreneurial and enjoy experimenting with business ideas. I have experience working on my own startup projects alongside my academic and technical development."
    },
    {
      title: "Interests",
      text: "AI, software development, entrepreneurship, technology, and building practical products."
    }
  ],

  links: {
    repository: "https://github.com/caspianfypex/caspianfypex.github.io",
    github: "https://github.com/caspianfypex",
    linkedin: "https://az.linkedin.com/in/sinan-tahirov-7230b83a5"
  }
};
