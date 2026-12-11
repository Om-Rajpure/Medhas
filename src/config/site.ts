export interface NavItem {
  label: string;
  href: string;
  description: string;
  iconName: "home" | "compass" | "map" | "trophy" | "bookmark" | "search";
}

export interface TechCategoryPreview {
  slug: string;
  name: string;
  shortLabel: string;
  accent: "orange" | "blue" | "green" | "purple" | "amber";
  category: string;
  tagline: string;
}

export const SITE_CONFIG = {
  name: "MEDHAS",
  tagline: "Learn. Experiment. Master.",
  description:
    "Mobile-first interactive technology and Data Science learning platform featuring beginner-friendly explanations, visualizers, code examples, and exam-ready practice.",
  parentCompany: {
    name: "OS7",
    url: "https://os7.in",
    attribution: "MEDHAS is a product by OS7",
  },
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "https://medhas.os7.in",
} as const;

export const PRIMARY_NAV_ITEMS: NavItem[] = [
  {
    label: "Home",
    href: "/",
    description: "Dashboard, search, and your active learning paths",
    iconName: "home",
  },
  {
    label: "Technologies",
    href: "/technologies",
    description: "Explore SQL, Python, Data Science, and AI tracks",
    iconName: "compass",
  },
  {
    label: "Roadmaps",
    href: "/roadmaps",
    description: "Structured step-by-step learning sequences",
    iconName: "map",
  },
  {
    label: "Practice Arena",
    href: "/practice",
    description: "Topic quizzes, interview checks, and instant feedback",
    iconName: "trophy",
  },
  {
    label: "Progress",
    href: "/progress",
    description: "Local completions, bookmarks, streaks, and quiz history",
    iconName: "bookmark",
  },
  {
    label: "Search",
    href: "/search",
    description: "Find lessons, concepts, and technologies quickly",
    iconName: "search",
  },
];

export const CORE_TECHNOLOGIES_PREVIEW: TechCategoryPreview[] = [
  {
    slug: "sql",
    name: "SQL",
    shortLabel: "SQL",
    accent: "blue",
    category: "Databases & Querying",
    tagline: "Relational queries, joins, aggregations, and window functions",
  },
  {
    slug: "plsql",
    name: "PL/SQL",
    shortLabel: "PL/SQL",
    accent: "purple",
    category: "Databases & Querying",
    tagline: "Procedural blocks, cursors, triggers, and stored routines",
  },
  {
    slug: "python",
    name: "Python",
    shortLabel: "Python",
    accent: "orange",
    category: "Programming Foundations",
    tagline: "Clean syntax, control flow, data structures, and problem solving",
  },
  {
    slug: "numpy",
    name: "NumPy",
    shortLabel: "NumPy",
    accent: "blue",
    category: "Data Science Stack",
    tagline: "Vectorized arrays, broadcasting, and numerical computing",
  },
  {
    slug: "pandas",
    name: "Pandas",
    shortLabel: "Pandas",
    accent: "green",
    category: "Data Science Stack",
    tagline: "DataFrames, grouping, cleaning, and tabular transformations",
  },
  {
    slug: "statistics",
    name: "Statistics",
    shortLabel: "Stats",
    accent: "amber",
    category: "Data Science Stack",
    tagline: "Distributions, probability, hypothesis testing, and inference",
  },
  {
    slug: "power-bi",
    name: "Power BI",
    shortLabel: "Power BI",
    accent: "amber",
    category: "Analytics & BI",
    tagline: "Data modeling, DAX measures, and executive storytelling",
  },
  {
    slug: "machine-learning",
    name: "Machine Learning",
    shortLabel: "ML",
    accent: "purple",
    category: "AI & Modeling",
    tagline: "Supervised models, evaluation metrics, and generalization",
  },
  {
    slug: "deep-learning",
    name: "Deep Learning",
    shortLabel: "DL",
    accent: "purple",
    category: "AI & Modeling",
    tagline: "Neural networks, backpropagation, and representation learning",
  },
  {
    slug: "generative-ai",
    name: "Generative AI",
    shortLabel: "GenAI",
    accent: "orange",
    category: "AI & Modeling",
    tagline: "LLMs, embeddings, prompting, and retrieval architectures",
  },
  {
    slug: "data-engineering",
    name: "Data Engineering",
    shortLabel: "Data Eng",
    accent: "green",
    category: "Systems & Pipelines",
    tagline: "ETL/ELT pipelines, warehousing, and reliable data workflows",
  },
];
