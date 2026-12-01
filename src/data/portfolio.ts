export type ProjectCategory = "All" | "Full-Stack" | "AI & ML";

export type ProjectIconKey = "coffee" | "trending" | "compass";

export interface PortfolioProject {
  id: string;
  indexNumber: string;
  title: string;
  subtitle: string;
  category: Exclude<ProjectCategory, "All">;
  year: string;
  icon: ProjectIconKey;
  image: string;
  imageAlt: string;
  summary: string;
  disclaimer?: string;
  architecture: string;
  highlights: string[];
  stack: string[];
  metrics: { label: string; value: string }[];
  liveUrl: string;
  liveLabel?: string;
  repoUrl?: string;
}

export interface EducationItem {
  institution: string;
  degree: string;
  period: string;
  score: string;
  details?: string;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  period: string;
  description: string;
}

export interface CertificationItem {
  title: string;
  issuer: string;
  date?: string;
}

export interface SkillGroup {
  title: string;
  description: string;
  items: string[];
}

export const PROFILE = {
  name: "Preetham MK",
  fullName: "PREETHAM M K",
  role: "Computer Science Engineering Student",
  headline:
    "Computer Science Engineering Student | Full-Stack Developer | AI Enthusiast",
  subtitle: "AI & Software Enthusiast",
  tagline: "Building Intelligent Experiences Through Code & AI.",
  bio: "Computer Science Engineering student with an 8.73/10 CGPA and foundational knowledge of Artificial Intelligence, Python, C, and Java. Builds practical web applications and explores AI-enabled solutions while gaining hands-on experience as a Full Stack Web Development Intern at CodeAlpha.",
  extendedBio:
    "Currently pursuing my B.E. in Computer Science Engineering at PES Institute of Technology & Management, Shivamogga (2025–2029) with an 8.73/10 CGPA, while actively working as a Full Stack Web Development Intern at CodeAlpha. I enjoy turning ideas into practical web platforms and AI-enabled tools with structured reasoning, careful testing, and continuous learning.",
  email: "preethammk1409@gmail.com",
  phone: "6360906657",
  githubUrl: "https://github.com/preethammk14",
  githubDisplay: "github.com/preethammk14",
  linkedinUrl: "https://www.linkedin.com/in/preetham-mk-65b341389",
  linkedinDisplay: "linkedin.com/in/preetham-mk-65b341389",
  location: "Shivamogga, Karnataka, India",
  availability: "Full Stack Web Development Intern @ CodeAlpha · Open to Collabs",
  portraitImage:
    "/assets/aistudio/WhatsApp_Image_2026-12-01_at_4.00.24_PM_702091d8.jpeg",
  portraitFallbackImage:
    "/assets/aistudio/WhatsApp_Image_2026-12-01_at_3.44.20_PM_5192246d.jpeg",
  resumePdfUrl: "/assets/aistudio/Preetham_MK_Resume_Updated_387657f6.pdf",
};

export const HERO_METRICS = [
  {
    label: "B.E. CSE CGPA",
    value: "8.73 / 10",
    detail: "PESITM, Shivamogga (2025–2029)",
  },
  {
    label: "Internship",
    value: "CodeAlpha",
    detail: "Full Stack Web Development Intern",
  },
  {
    label: "Hackathon",
    value: "SIH",
    detail: "Smart India Hackathon Participant",
  },
  {
    label: "Featured Builds",
    value: "03",
    detail: "BrewNet · TradeAI v2 · Bharat Explorer",
  },
];

export const EDUCATION: EducationItem[] = [
  {
    institution: "PES Institute of Technology & Management, Shivamogga",
    degree: "B.E. – Computer Science Engineering",
    period: "2025–2029 (Expected)",
    score: "CGPA: 8.73 / 10",
    details: "Semester 1: 9.05 SGPA · Semester 2: 8.36 SGPA",
  },
  {
    institution: "Gangotri Independent College",
    degree: "Pre-University Course (PCMB)",
    period: "Pre-University",
    score: "92.5%",
  },
  {
    institution: "Manasa Vidyalaya",
    degree: "SSLC / Matriculation (KSEEB)",
    period: "Secondary",
    score: "92.8%",
  },
];

export const EXPERIENCE: ExperienceItem[] = [
  {
    role: "Full Stack Web Development Intern",
    organization: "CodeAlpha",
    period: "Present",
    description:
      "Currently doing an internship in Full Stack Web Development at CodeAlpha, building practical web-development projects and strengthening end-to-end application development skills.",
  },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    title: "AI Skills Passport",
    issuer: "EY and Microsoft",
  },
  {
    title: "No-code Machine Learning and Generative AI on AWS",
    issuer: "AWS Training & Certification",
    date: "Completed August 20, 2026",
  },
  {
    title: "BE10xGPT – AI Tools Workshop",
    issuer: "BE10x",
  },
  {
    title: "FutureSkills Prime – Acquiring Data",
    issuer: "NASSCOM",
  },
];

export const HACKATHONS = [
  {
    name: "Smart India Hackathon (SIH)",
    description: "Participated in the national-level hackathon.",
  },
];

export const PROJECTS: PortfolioProject[] = [
  {
    id: "brewnet-cafe",
    indexNumber: "01",
    title: "BrewNet Cafe",
    subtitle: "QR-Based Smart Cafe Ordering & Order Management",
    category: "Full-Stack",
    year: "2026",
    icon: "coffee",
    image: "/src/assets/images/project_brewnet_cafe_1796116296759.jpg",
    imageAlt:
      "BrewNet Cafe smart QR ordering interface and real-time barista order board preview",
    summary:
      "A full-stack smart cafe ordering web application powered by Firebase, featuring QR-based table ordering, a digital menu and shopping cart, a dedicated Barista Board, real-time order tracking, role-based staff access, order history, and customer reward points.",
    architecture:
      "Full-stack Firebase web application connecting customer QR table sessions with a digital menu, cart workflow, role-scoped staff access, and a dedicated real-time Barista Board for live order management.",
    highlights: [
      "QR-based table ordering paired with an interactive digital menu and shopping cart.",
      "Dedicated Barista Board powered by Firebase with real-time order tracking across preparation stages.",
      "Role-based staff access controls for coordinated cafe operations.",
      "Customer order history and integrated reward points tracking.",
    ],
    stack: ["Full-Stack Web", "Firebase", "QR Ordering", "Barista Board", "RBAC"],
    metrics: [
      { label: "Ordering Flow", value: "QR Table" },
      { label: "Operations", value: "Barista Board" },
      { label: "Access Control", value: "Role-Based" },
    ],
    liveUrl: "https://lnkd.in/g5DcW_ue",
    repoUrl: "https://lnkd.in/g3xbQ7ET",
  },
  {
    id: "tradeai-v2",
    indexNumber: "02",
    title: "TradeAI v2 – Quantitative Research Lab",
    subtitle: "AI Research Project · Educational Quantitative Backtesting Lab",
    category: "AI & ML",
    year: "2026",
    icon: "trending",
    image: "/src/assets/images/project_tradeai_lab_1796116297240.jpg",
    imageAlt:
      "TradeAI v2 Quantitative Research Lab multi-line equity curve and backtesting validation interface",
    summary:
      "An educational quantitative trading research and backtesting platform featuring strategy configuration, historical validation, benchmark comparisons, market exploration, and AI-assisted analysis.",
    disclaimer:
      "Educational quantitative research platform only — not financial advice or a guaranteed-profit trading system.",
    architecture:
      "Interactive research and backtesting workspace supporting configurable strategy parameters, validation workflows, benchmark comparison charts, market exploration, and AI-assisted analytical outputs.",
    highlights: [
      "Strategy configuration and historical backtesting across benchmark comparisons.",
      "Structured validation views and market exploration workspace.",
      "AI-assisted research analysis for interpreting backtest behavior.",
      "Built strictly as an educational research platform — not financial advice or a guaranteed-profit trading system.",
    ],
    stack: ["AI Research", "Backtesting", "Strategy Config", "Validation", "Benchmarking"],
    metrics: [
      { label: "Category", value: "AI Research" },
      { label: "Core Engine", value: "Backtesting" },
      { label: "Disclaimer", value: "Educational" },
    ],
    liveUrl: "https://lnkd.in/gkSC2Tzs",
    repoUrl: "https://lnkd.in/gpGXRFXN",
  },
  {
    id: "bharat-explorer",
    indexNumber: "03",
    title: "Bharat Explorer",
    subtitle: "India Travel & Tourism Platform",
    category: "Full-Stack",
    year: "2026",
    icon: "compass",
    image: "/src/assets/images/project_bharat_explorer_1796116297745.jpg",
    imageAlt:
      "Bharat Explorer dark-mode travel discovery showcase featuring Indian heritage destinations and itinerary planning",
    summary:
      "A map-based India travel discovery platform featuring curated Indian destinations, travel packages, a tour guide directory, AI-powered travel planning concepts, and booking-related experiences.",
    architecture:
      "Map-based travel discovery interface unifying Indian destination showcases, curated packages, tour guide directories, booking-oriented flows, and AI-powered travel planning.",
    highlights: [
      "Map-based discovery of Indian destinations and curated travel packages.",
      "Integrated tour guide directory and booking-related experience flows.",
      "AI-powered travel planning concepts for structured multi-day itineraries.",
    ],
    stack: ["Map-Based Web App", "AI Travel Planning", "Guide Directory", "Travel Packages"],
    metrics: [
      { label: "Region Focus", value: "India" },
      { label: "Discovery", value: "Map-Based" },
      { label: "Planning", value: "AI-Powered" },
    ],
    liveUrl: "https://bharatexplore.ai.studio",
    liveLabel: "bharatexplore.ai.studio",
  },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    title: "Programming",
    description: "Core programming languages backed by strong academic fundamentals.",
    items: ["C", "Python", "Java"],
  },
  {
    title: "AI & Data",
    description: "Foundational artificial intelligence concepts, tooling, and data workflows.",
    items: [
      "Artificial Intelligence Fundamentals",
      "AI Applications",
      "AI Tools",
      "Data Acquisition",
    ],
  },
  {
    title: "Professional",
    description: "Collaborative engineering habits and analytical problem solving.",
    items: [
      "Communication",
      "Analytical Thinking",
      "Problem Solving",
      "Attention to Detail",
      "Learning Agility",
    ],
  },
  {
    title: "Strengths",
    description: "Mindset applied across full-stack builds and AI evaluation.",
    items: [
      "AI evaluation mindset",
      "Structured reasoning",
      "Testing and improving AI-generated outputs",
      "Clear communication",
    ],
  },
];
