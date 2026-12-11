import type { Difficulty } from "@/types/content";

export interface QuizQuestion {
  id: string;
  technology: string;
  technologyName: string;
  topic: string;
  difficulty: Difficulty;
  prompt: string;
  codeSnippet?: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface QuizSet {
  id: string;
  title: string;
  technology: string;
  technologyName: string;
  description: string;
  difficulty: Difficulty;
  questions: QuizQuestion[];
}

export const PRACTICE_QUIZZES: QuizSet[] = [
  {
    id: "sql-foundations-and-joins",
    title: "SQL Foundations & Joins",
    technology: "sql",
    technologyName: "SQL",
    description: "Test SELECT execution order, NULL behavior, GROUP BY, and JOIN semantics.",
    difficulty: "beginner",
    questions: [
      {
        id: "sql-q1",
        technology: "sql",
        technologyName: "SQL",
        topic: "Execution Order",
        difficulty: "beginner",
        prompt: "In standard SQL logical query processing, which clause is evaluated first?",
        options: ["SELECT", "WHERE", "FROM", "ORDER BY"],
        correctIndex: 2,
        explanation:
          "SQL logically resolves the data source in FROM (and JOINs) before filtering rows in WHERE, grouping in GROUP BY, projecting in SELECT, and sorting in ORDER BY.",
      },
      {
        id: "sql-q2",
        technology: "sql",
        technologyName: "SQL",
        topic: "LEFT JOIN",
        difficulty: "beginner",
        prompt:
          "When running `SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON c.id = o.customer_id`, what appears for a customer with zero orders?",
        options: [
          "The customer row is excluded from the result",
          "The customer appears with NULL for o.id",
          "SQL raises a foreign-key runtime error",
          "The customer row appears twice with 0 for o.id",
        ],
        correctIndex: 1,
        explanation:
          "LEFT JOIN preserves every row from the left table (`customers`). When no matching row exists in `orders`, columns from `orders` are filled with `NULL`.",
      },
      {
        id: "sql-q3",
        technology: "sql",
        technologyName: "SQL",
        topic: "NULL Handling",
        difficulty: "beginner",
        prompt: "Which predicate correctly finds rows where `discount` has no value?",
        options: [
          "WHERE discount = NULL",
          "WHERE discount == NULL",
          "WHERE discount IS NULL",
          "WHERE discount != ''",
        ],
        correctIndex: 2,
        explanation:
          "`NULL` represents an unknown/missing value, so `discount = NULL` evaluates to UNKNOWN (never true). Always use `IS NULL` or `IS NOT NULL`.",
      },
      {
        id: "sql-q4",
        technology: "sql",
        technologyName: "SQL",
        topic: "WHERE vs HAVING",
        difficulty: "intermediate",
        prompt: "Why would you use `HAVING` instead of `WHERE` in an aggregate query?",
        options: [
          "HAVING filters individual rows faster than WHERE",
          "HAVING filters aggregated groups after GROUP BY",
          "WHERE cannot be used together with ORDER BY",
          "HAVING automatically removes duplicate columns",
        ],
        correctIndex: 1,
        explanation:
          "`WHERE` filters raw rows before grouping; `HAVING` filters groups created by `GROUP BY` (for example, `HAVING COUNT(*) > 3`).",
      },
    ],
  },
  {
    id: "python-core-and-iteration",
    title: "Python Core & Iteration",
    technology: "python",
    technologyName: "Python",
    description: "Verify Python data types, mutability, loops, slicing, and function defaults.",
    difficulty: "beginner",
    questions: [
      {
        id: "py-q1",
        technology: "python",
        technologyName: "Python",
        topic: "Loops & range()",
        difficulty: "beginner",
        prompt: "What numbers does `list(range(2, 8, 2))` produce in Python?",
        options: ["[2, 4, 6, 8]", "[2, 4, 6]", "[2, 3, 4, 5, 6, 7]", "[0, 2, 4, 6]"],
        correctIndex: 1,
        explanation:
          "`range(start, stop, step)` starts at `2`, increments by `2`, and excludes `stop` (`8`), producing `[2, 4, 6]`.",
      },
      {
        id: "py-q2",
        technology: "python",
        technologyName: "Python",
        topic: "Mutability",
        difficulty: "beginner",
        prompt: "Which of these built-in Python types is immutable?",
        options: ["list", "dict", "set", "tuple"],
        correctIndex: 3,
        explanation:
          "`tuple` (along with `int`, `float`, `str`, and `bool`) cannot be modified in place after creation, whereas `list`, `dict`, and `set` are mutable.",
      },
      {
        id: "py-q3",
        technology: "python",
        technologyName: "Python",
        topic: "enumerate()",
        difficulty: "beginner",
        prompt: "Why is `for idx, val in enumerate(items):` preferred over `for i in range(len(items)):`?",
        options: [
          "enumerate() converts lists into tuples automatically",
          "enumerate() yields both index and value directly and cleanly",
          "range(len()) only works on strings",
          "enumerate() sorts the list before looping",
        ],
        correctIndex: 1,
        explanation:
          "`enumerate()` yields `(index, element)` pairs cleanly without manual indexing (`items[i]`), making loops clearer and less error-prone.",
      },
      {
        id: "py-q4",
        technology: "python",
        technologyName: "Python",
        topic: "Default Arguments",
        difficulty: "intermediate",
        prompt: "Why should you avoid using a mutable list like `def add_item(x, items=[]):` as a default parameter?",
        options: [
          "Python forbids lists as default arguments with a SyntaxError",
          "The default list is created once at function definition and shared across calls",
          "It turns the parameter into a tuple automatically",
          "It slows down garbage collection on every iteration",
        ],
        correctIndex: 1,
        explanation:
          "Default parameter objects are evaluated once when `def` runs. Using `items=None` and creating `if items is None: items = []` inside the function prevents shared state bugs.",
      },
    ],
  },
  {
    id: "data-science-numpy-pandas-ml",
    title: "Data Science: NumPy, Pandas & ML",
    technology: "machine-learning",
    technologyName: "Machine Learning",
    description: "Check broadcasting, DataFrame indexing, train/test splitting, and linear models.",
    difficulty: "intermediate",
    questions: [
      {
        id: "ds-q1",
        technology: "numpy",
        technologyName: "NumPy",
        topic: "Broadcasting",
        difficulty: "intermediate",
        prompt: "What happens when you add a `(3, 1)` NumPy array to a `(1, 4)` NumPy array?",
        options: [
          "ValueError because shapes are not identical",
          "NumPy broadcasts both to shape `(3, 4)`",
          "NumPy truncates the result to `(1, 1)`",
          "NumPy flattens both arrays into 1D vectors",
        ],
        correctIndex: 1,
        explanation:
          "Under NumPy broadcasting rules, dimensions of size `1` stretch to match the corresponding dimension (`3` and `4`), producing a `(3, 4)` result without copying memory unnecessarily.",
      },
      {
        id: "ds-q2",
        technology: "pandas",
        technologyName: "Pandas",
        topic: "Indexing (.loc vs .iloc)",
        difficulty: "beginner",
        prompt: "What is the key difference between `.loc` and `.iloc` in Pandas?",
        options: [
          "`.loc` is label-based (inclusive end slice); `.iloc` is integer-position-based (exclusive end slice)",
          "`.loc` only selects columns while `.iloc` only selects rows",
          "`.iloc` modifies the DataFrame in place while `.loc` returns a copy",
          "They are identical aliases",
        ],
        correctIndex: 0,
        explanation:
          "`.loc` selects by row/column labels (and includes the stop label in slices), whereas `.iloc` selects by zero-based integer positions (excluding the stop index).",
      },
      {
        id: "ds-q3",
        technology: "machine-learning",
        technologyName: "Machine Learning",
        topic: "Data Leakage",
        difficulty: "intermediate",
        prompt: "Why must feature scaling (`StandardScaler.fit`) be fitted ONLY on the training split?",
        options: [
          "Test splits are usually too small to compute a mean",
          "Fitting on the full dataset leaks test distribution statistics into training",
          "StandardScaler raises an error if given test labels",
          "Scaling test data changes its row order",
        ],
        correctIndex: 1,
        explanation:
          "Computing mean/variance on the combined dataset leaks test-set information into the model pipeline, producing overly optimistic evaluation metrics.",
      },
      {
        id: "ds-q4",
        technology: "machine-learning",
        technologyName: "Machine Learning",
        topic: "Decision Trees",
        difficulty: "intermediate",
        prompt: "What usually happens if a Decision Tree is allowed to grow to unlimited depth (`max_depth=None`) on noisy training data?",
        options: [
          "High bias / underfitting",
          "Low variance across unseen datasets",
          "Overfitting to training noise (high variance)",
          "It automatically converts into a Linear Regression model",
        ],
        correctIndex: 2,
        explanation:
          "An unconstrained tree can isolate individual noisy samples in tiny leaves, achieving near-zero training error while generalizing poorly on unseen data (overfitting).",
      },
    ],
  },
];
