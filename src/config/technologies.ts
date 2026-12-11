import type { TechnologyDefinition } from "@/types/content";

export const TECHNOLOGY_REGISTRY: TechnologyDefinition[] = [
  {
    slug: "sql",
    name: "SQL",
    shortLabel: "SQL",
    description:
      "Master relational databases, SELECT queries, filtering, joins, aggregations, subqueries, and window functions with visual table intuition.",
    category: "Databases & Querying",
    accent: "blue",
    order: 1,
    recommendedStartSlug: "topic-01-sql-database-fundamentals",
    roadmapNote: "Start here for data querying, analytics, and backend fundamentals.",
  },
  {
    slug: "plsql",
    name: "PL/SQL",
    shortLabel: "PL/SQL",
    description:
      "Learn procedural SQL blocks, variables, control flow, cursors, exceptions, triggers, and stored procedures for enterprise databases.",
    category: "Databases & Querying",
    accent: "purple",
    order: 2,
    roadmapNote: "Builds on core SQL with procedural database logic.",
  },
  {
    slug: "python",
    name: "Python",
    shortLabel: "Python",
    description:
      "Build rock-solid programming foundations with readable syntax, loops, functions, collections, and real-world problem solving.",
    category: "Programming Foundations",
    accent: "orange",
    order: 3,
    recommendedStartSlug: "introduction-to-python",
    roadmapNote: "Core programming language for Data Science, automation, and AI.",
  },
  {
    slug: "numpy",
    name: "NumPy",
    shortLabel: "NumPy",
    description:
      "Understand n-dimensional arrays, vectorization, broadcasting, shapes, and high-speed numerical computing in Python.",
    category: "Data Science Stack",
    accent: "blue",
    order: 4,
    recommendedStartSlug: "numpy-arrays-and-broadcasting",
    roadmapNote: "Essential numerical foundation beneath Pandas and Scikit-learn.",
  },
  {
    slug: "pandas",
    name: "Pandas",
    shortLabel: "Pandas",
    description:
      "Clean, filter, group, merge, and analyze tabular datasets confidently using Series and DataFrames.",
    category: "Data Science Stack",
    accent: "green",
    order: 5,
    recommendedStartSlug: "pandas-dataframes-essentials",
    roadmapNote: "Follows Python & NumPy for practical data manipulation.",
  },
  {
    slug: "matplotlib",
    name: "Matplotlib",
    shortLabel: "Matplotlib",
    description:
      "Create clear line charts, scatter plots, histograms, and multi-panel figures with full control over visual storytelling.",
    category: "Data Visualization",
    accent: "amber",
    order: 6,
  },
  {
    slug: "seaborn",
    name: "Seaborn",
    shortLabel: "Seaborn",
    description:
      "Produce statistical visualizations, distributions, heatmaps, and regression plots effortlessly on top of Pandas.",
    category: "Data Visualization",
    accent: "blue",
    order: 7,
  },
  {
    slug: "statistics",
    name: "Statistics",
    shortLabel: "Stats",
    description:
      "Grasp descriptive statistics, probability, distributions, sampling, confidence intervals, and hypothesis testing visually.",
    category: "Data Science Stack",
    accent: "amber",
    order: 8,
    roadmapNote: "Critical analytical reasoning behind A/B testing and ML.",
  },
  {
    slug: "power-bi",
    name: "Power BI",
    shortLabel: "Power BI",
    description:
      "Design star-schema data models, DAX measures, Power Query transformations, and interactive business dashboards.",
    category: "Analytics & BI",
    accent: "amber",
    order: 9,
  },
  {
    slug: "machine-learning",
    name: "Machine Learning",
    shortLabel: "ML",
    description:
      "Understand supervised and unsupervised learning, linear regression, decision trees, bias-variance, and evaluation metrics.",
    category: "AI & Modeling",
    accent: "purple",
    order: 10,
    recommendedStartSlug: "linear-regression-intuition",
    roadmapNote: "Combines Python, NumPy, Pandas, and Statistics into predictive models.",
  },
  {
    slug: "scikit-learn",
    name: "Scikit-learn",
    shortLabel: "sklearn",
    description:
      "Build reproducible ML pipelines, train/test splits, feature transformers, cross-validation, and hyperparameter tuning.",
    category: "AI & Modeling",
    accent: "orange",
    order: 11,
  },
  {
    slug: "deep-learning",
    name: "Deep Learning",
    shortLabel: "DL",
    description:
      "Demystify perceptrons, activation functions, backpropagation, CNNs, and sequence models with clear diagrams.",
    category: "AI & Modeling",
    accent: "purple",
    order: 12,
  },
  {
    slug: "generative-ai",
    name: "Generative AI",
    shortLabel: "GenAI",
    accent: "orange",
    description:
      "Explore large language models, tokenization, embeddings, prompt engineering, and retrieval-augmented generation.",
    category: "AI & Modeling",
    order: 13,
  },
  {
    slug: "data-engineering",
    name: "Data Engineering",
    shortLabel: "Data Eng",
    description:
      "Learn ETL vs ELT, dimensional modeling, partitioning, incremental loads, and reliable data pipeline patterns.",
    category: "Systems & Pipelines",
    accent: "green",
    order: 14,
  },
];

export const TECHNOLOGY_MAP: ReadonlyMap<string, TechnologyDefinition> = new Map(
  TECHNOLOGY_REGISTRY.map((tech) => [tech.slug, tech]),
);
