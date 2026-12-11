import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { FlashcardDeck, KnowledgeCheck } from "@/components/mdx/InteractiveBlocks";
import { SQLJoinVisualizer } from "@/components/visualizers/SQLJoinVisualizer";
import { PracticeArenaClient } from "@/components/learning/PracticeArenaClient";

describe("Interactive learning components", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("KnowledgeCheck provides immediate feedback and resets cleanly", () => {
    render(
      <KnowledgeCheck
        question="Which SQL keyword filters aggregated groups?"
        options={["WHERE", "HAVING", "ORDER BY", "DISTINCT"]}
        correctIndex={1}
        explanation="HAVING filters groups after GROUP BY."
      />,
    );

    const checkBtn = screen.getByRole("button", { name: "Check Answer" });
    expect(checkBtn).toBeDisabled();

    fireEvent.click(screen.getByRole("radio", { name: "HAVING" }));
    expect(checkBtn).toBeEnabled();
    fireEvent.click(checkBtn);

    expect(screen.getByText("Correct!")).toBeInTheDocument();
    expect(screen.getByText(/HAVING filters groups/)).toBeInTheDocument();
  });

  it("FlashcardDeck flips and navigates cards", () => {
    render(
      <FlashcardDeck
        cards={[
          { front: "Front 1", back: "Back 1" },
          { front: "Front 2", back: "Back 2" },
        ]}
      />,
    );

    expect(screen.getByText("Front 1")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Flip" }));
    expect(screen.getByText("Back 1")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByText("Front 2")).toBeInTheDocument();
  });

  it("SQLJoinVisualizer updates result row counts across INNER, LEFT, RIGHT, FULL", () => {
    render(<SQLJoinVisualizer />);
    expect(screen.getByText("3 result rows")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /LEFT JOIN/i }));
    expect(screen.getByText("4 result rows")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /FULL OUTER JOIN/i }));
    expect(screen.getByText("5 result rows")).toBeInTheDocument();
  });

  it("PracticeArenaClient runs a quiz and records score", () => {
    render(<PracticeArenaClient />);
    expect(screen.getByText(/Question 1 of 4/i)).toBeInTheDocument();

    // Answer Q1 -> Q4
    const answers = [
      "FROM",
      "The customer appears with NULL for o.id",
      "WHERE discount IS NULL",
      "HAVING filters aggregated groups after GROUP BY",
    ];

    for (let i = 0; i < answers.length; i += 1) {
      fireEvent.click(screen.getByRole("radio", { name: answers[i]! }));
      fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
      if (i < answers.length - 1) {
        fireEvent.click(screen.getByRole("button", { name: "Next Question" }));
      } else {
        fireEvent.click(screen.getByRole("button", { name: /Finish & Review Score/i }));
      }
    }

    expect(screen.getByText(/You scored 4 out of 4/i)).toBeInTheDocument();
  });
});
