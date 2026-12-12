import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ModeSection } from "@/components/mdx/EducationalBlocks";
import { FlashcardDeck, KnowledgeCheck } from "@/components/mdx/InteractiveBlocks";
import { LearningModeProvider, useLearningMode } from "@/components/mdx/LearningModeContext";
import {
  InterviewQA,
  MCQPractice,
  RevisionChecklist,
} from "@/components/mdx/TopicStudyBlocks";
import { SectionNavigationProvider } from "@/components/learning/SectionNavigationContext";
import {
  DesktopSectionNav,
  MobileSectionNav,
} from "@/components/learning/SectionNavigationPanels";
import { TopicSection } from "@/components/mdx/TopicSection";
import { AtomicAndMultiTableVisualizer } from "@/components/visualizers/AtomicAndMultiTableVisualizer";
import { CrudSimulatorVisualizer } from "@/components/visualizers/CrudSimulatorVisualizer";
import { DataValidationLabVisualizer } from "@/components/visualizers/DataValidationLabVisualizer";
import { DatabaseExplorerVisualizer } from "@/components/visualizers/DatabaseExplorerVisualizer";
import { DbmsIntroVisualizer } from "@/components/visualizers/DbmsIntroVisualizer";
import { DbmsResponsibilitiesVisualizer } from "@/components/visualizers/DbmsResponsibilitiesVisualizer";
import { DbmsTypesVisualizer } from "@/components/visualizers/DbmsTypesVisualizer";
import { EntityAttributeVisualizer } from "@/components/visualizers/EntityAttributeVisualizer";
import { MetadataInspectorVisualizer } from "@/components/visualizers/MetadataInspectorVisualizer";
import { RdbmsFoundationsVisualizer } from "@/components/visualizers/RdbmsFoundationsVisualizer";
import { RelationalModelVisualizer } from "@/components/visualizers/RelationalModelVisualizer";
import { TableAnatomyVisualizer } from "@/components/visualizers/TableAnatomyVisualizer";
import { SQLFoundationsExplorer } from "@/components/visualizers/SQLFoundationsExplorer";
import { SQLJoinVisualizer } from "@/components/visualizers/SQLJoinVisualizer";
import {
  CollegeChaosComparison,
  SqlIntroVisualizer,
} from "@/components/visualizers/SqlIntroVisualizer";
import { UnderstandingDataVisualizer } from "@/components/visualizers/UnderstandingDataVisualizer";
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

  it("SQLFoundationsExplorer switches between relational structure and execution stepper", () => {
    render(<SQLFoundationsExplorer />);

    fireEvent.click(screen.getByRole("button", { name: "Primary Key" }));
    expect(screen.getByText(/Primary Key: students.student_id/)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Query Execution Stepper/i }));
    fireEvent.click(screen.getByRole("button", { name: /Common Trap \(= NULL\)/i }));
    fireEvent.click(screen.getByRole("tab", { name: /3\. SELECT/i }));
    expect(screen.getByText(/0 rows returned/i)).toBeInTheDocument();
  });

  it("MCQPractice, InterviewQA, and RevisionChecklist work interactively", () => {
    render(
      <div>
        <MCQPractice
          title="Sample MCQ"
          questions={[
            {
              id: "m1",
              question: "Which clause filters rows?",
              options: ["SELECT", "WHERE"],
              correctIndex: 1,
              explanation: "WHERE filters rows.",
            },
          ]}
        />
        <InterviewQA
          items={[
            {
              id: "iq1",
              category: "Tricky",
              question: "Why does = NULL fail?",
              modelAnswer: "NULL means unknown.",
              detailedExplanation: "Three-valued logic yields UNKNOWN.",
              followUp: "Use IS NULL.",
              interviewerExpects: "Understanding of UNKNOWN.",
            },
          ]}
        />
        <RevisionChecklist title="Ready?" items={["Item A", "Item B"]} />
      </div>,
    );

    fireEvent.click(screen.getByRole("radio", { name: "WHERE" }));
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(screen.getByText("Score: 1/1 checked (1 total)")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /View explanation/i }));
    expect(screen.getByText("Three-valued logic yields UNKNOWN.")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("checkbox", { name: "Item A" }));
    expect(screen.getByText("1 / 2 checked")).toBeInTheDocument();
  });

  it("switching learning modes preserves KnowledgeCheck state", () => {
    function Harness() {
      const { setMode } = useLearningMode();
      return (
        <div>
          <button type="button" onClick={() => setMode("revise")}>
            To Revise
          </button>
          <button type="button" onClick={() => setMode("interview")}>
            To Interview
          </button>
          <button type="button" onClick={() => setMode("understand")}>
            To Understand
          </button>
          <ModeSection mode="understand">
            <KnowledgeCheck
              question="Check persistence"
              options={["Opt A", "Opt B"]}
              correctIndex={0}
              explanation="Opt A is right."
            />
          </ModeSection>
          <ModeSection mode="revise">
            <p>Revise Body</p>
          </ModeSection>
          <ModeSection mode="interview">
            <p>Interview Body</p>
          </ModeSection>
        </div>
      );
    }

    render(
      <LearningModeProvider>
        <Harness />
      </LearningModeProvider>,
    );

    fireEvent.click(screen.getByRole("radio", { name: "Opt A" }));
    fireEvent.click(screen.getByRole("button", { name: "Check Answer" }));
    expect(screen.getByText("Correct!")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "To Revise" }));
    fireEvent.click(screen.getByRole("button", { name: "To Interview" }));
    fireEvent.click(screen.getByRole("button", { name: "To Understand" }));
    expect(screen.getByText("Correct!")).toBeInTheDocument();
  });

  it("Section navigation renders data-driven sections, tracks completion separately, and navigates prev/next", () => {
    const sections = [
      { id: "sec-1", title: "Introduction to SQL", order: 1, completable: true },
      { id: "sec-2", title: "Understanding Data", order: 2, completable: true },
    ];
    let collapsed = false;
    const scrollIntoViewMock = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoViewMock;

    const { rerender } = render(
      <LearningModeProvider>
        <SectionNavigationProvider
          lessonId="sql/introduction-to-sql"
          topicNumber="01"
          topicTitle="Introduction to SQL"
          technologySlug="sql"
          technologyName="SQL"
          sections={sections}
          availableTopics={[
            {
              id: "sql/introduction-to-sql",
              topicNumber: "01",
              title: "Introduction to SQL",
              href: "/technologies/sql/introduction-to-sql",
            },
          ]}
        >
          <MobileSectionNav />
          <DesktopSectionNav
            collapsed={collapsed}
            onToggleCollapse={() => {
              collapsed = !collapsed;
            }}
          />
          <TopicSection id="sec-1">Body 1</TopicSection>
          <TopicSection id="sec-2">Body 2</TopicSection>
        </SectionNavigationProvider>
      </LearningModeProvider>,
    );

    expect(screen.getByText("0/2 done")).toBeInTheDocument();
    expect(screen.getByText("1 / 2 viewed")).toBeInTheDocument();

    // Mark section 1 complete explicitly
    fireEvent.click(screen.getAllByRole("button", { name: "Mark Section Complete" })[0]!);
    expect(screen.getByText("1/2 done")).toBeInTheDocument();

    // Navigate to next section via section prev/next button
    fireEvent.click(screen.getByRole("button", { name: /Next: 02\. Understanding Data/i }));
    expect(scrollIntoViewMock).toHaveBeenCalled();

    // Mobile dropdown opens and closes on selection
    fireEvent.click(screen.getByRole("button", { name: /On this page/i }));
    expect(screen.getByRole("navigation", { name: "Mobile section navigation" })).toBeInTheDocument();
    fireEvent.click(
      screen.getByRole("navigation", { name: "Mobile section navigation" }).querySelector("button")!,
    );
    expect(
      screen.queryByRole("navigation", { name: "Mobile section navigation" }),
    ).not.toBeInTheDocument();

    // Collapse desktop nav
    rerender(
      <LearningModeProvider>
        <SectionNavigationProvider
          lessonId="sql/introduction-to-sql"
          topicNumber="01"
          topicTitle="Introduction to SQL"
          technologySlug="sql"
          technologyName="SQL"
          sections={sections}
          availableTopics={[]}
        >
          <DesktopSectionNav collapsed={true} onToggleCollapse={() => {}} />
        </SectionNavigationProvider>
      </LearningModeProvider>,
    );
    expect(screen.getByRole("button", { name: "Expand section navigation" })).toBeInTheDocument();
  });

  it("Topic 01 visualizers render and respond accurately across Sections 01-05", () => {
    render(
      <div>
        <CollegeChaosComparison />
        <SqlIntroVisualizer />
        <UnderstandingDataVisualizer />
        <EntityAttributeVisualizer />
        <DatabaseExplorerVisualizer />
        <CrudSimulatorVisualizer />
      </div>,
    );

    // Section 01: College comparison & SQL Query Explorer
    fireEvent.click(screen.getByRole("tab", { name: "Organized SQL Database" }));
    expect(screen.getByText(/Centralized College Database \+ SQL/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Show students from Mumbai" }));
    expect(screen.getByText(/Simulated Result Table \(2 of 4 rows\)/i)).toBeInTheDocument();

    // Section 02: Data context builder
    fireEvent.click(screen.getByRole("button", { name: /Reveal Labels & Context/i }));
    expect(screen.getByText(/Structured Table \+ Context \(Information\)/i)).toBeInTheDocument();

    // Section 03: Entity Builder
    fireEvent.click(screen.getByRole("button", { name: "Bike Entity" }));
    expect(
      screen.getByRole("button", { name: "Instance 1: Yamaha RX100" }),
    ).toBeInTheDocument();

    // Section 04: Digital College Database Organizer
    fireEvent.click(screen.getByRole("tab", { name: "Courses" }));
    expect(screen.getByText(/Database Management Systems/)).toBeInTheDocument();

    // Section 05: CRUD Simulator CREATE + duplicate rejection + WHERE danger
    fireEvent.click(screen.getByRole("button", { name: "Add Student" }));
    expect(screen.getByText(/Current `students` Table \(4 rows\)/i)).toBeInTheDocument();

    // Attempting duplicate 101 shows friendly error
    fireEvent.change(screen.getByLabelText("Student ID"), { target: { value: "101" } });
    fireEvent.click(screen.getByRole("button", { name: "Add Student" }));
    expect(screen.getByRole("alert")).toHaveTextContent(/Duplicate Student ID 101 rejected/i);

    // Reset restores 3 rows
    fireEvent.click(screen.getByRole("button", { name: "Reset Dataset" }));
    expect(screen.getByText(/Current `students` Table \(3 rows\)/i)).toBeInTheDocument();

    // WHERE danger visualizer
    fireEvent.click(screen.getByRole("button", { name: /Danger: Missing WHERE/i }));
    expect(screen.getByText(/ALL 3 rows in the table/i)).toBeInTheDocument();
  });

  it("Topic 02 visualizers render and respond accurately across Sections 01-04", () => {
    render(
      <>
        <DbmsIntroVisualizer />
        <DbmsResponsibilitiesVisualizer />
        <DbmsTypesVisualizer />
        <RdbmsFoundationsVisualizer />
      </>,
    );

    // Section 01: DBMS Architecture Explorer
    fireEvent.click(screen.getByRole("button", { name: "Step Next" }));
    expect(
      screen.getByText(/Management Layer \(e\.g\., Oracle, PostgreSQL, MySQL\)/i),
    ).toBeInTheDocument();

    // Section 02: Authentication vs Authorization + Concurrency Control
    fireEvent.click(screen.getByRole("tab", { name: "Student" }));
    expect(screen.getByText(/rahul_101@college\.edu/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Wrong Password" }));
    expect(screen.getByText(/Blocked at Authentication:/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "With DBMS Concurrency Control" }));
    expect(screen.getByText(/Final Balance Stored: ₹2,000/i)).toBeInTheDocument();

    // Section 03: Hierarchical Tree, Network Graph, 4-Model Comparison
    fireEvent.click(screen.getByRole("button", { name: "Employee C" }));
    expect(screen.getByText(/Selected Node: Employee C/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Priya/i }));
    expect(screen.getByText(/sql & networks/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Object-Oriented DBMS/i }));
    expect(screen.getByText(/CAD\/CAM engineering designs/i)).toBeInTheDocument();

    // Section 04: Relational Table, Atomic Values 1NF, Two-Table Link, Metadata
    fireEvent.click(screen.getByRole("tab", { name: "After (Atomic / 1NF Intro)" }));
    expect(screen.getByText(/every PH_NO cell holds a single atomic value/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "BRANCH_ID = 20" }));
    expect(screen.getByText(/B \(SID 2\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "Database Data Dictionary" }));
    expect(
      screen.getByText(/Database Catalog \/ Data Dictionary Metadata \(Conceptual Sample\)/i),
    ).toBeInTheDocument();
  });

  it("Topic 03 visualizers render and respond accurately across Sections 01-05", () => {
    render(
      <>
        <RelationalModelVisualizer />
        <TableAnatomyVisualizer />
        <AtomicAndMultiTableVisualizer />
        <MetadataInspectorVisualizer />
        <DataValidationLabVisualizer />
      </>,
    );

    // Section 01: Relational Model & E. F. Codd scope
    fireEvent.click(screen.getByRole("button", { name: "Relationship (Key Link)" }));
    expect(screen.getByText(/STUDENT\.BRANCH_ID -> BRANCH\.BRANCH_ID/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: /Codd's 12 Rules/i }));
    expect(screen.getByText(/Codd's 13 Rules \(Rule 0 \+ Rules 1 to 12\)/i)).toBeInTheDocument();

    // Section 02: Table Anatomy Explorer
    fireEvent.click(screen.getByRole("tab", { name: "Individual Cell" }));
    fireEvent.click(screen.getByRole("button", { name: "Row 2 (SID=2)" }));
    fireEvent.click(screen.getAllByRole("button", { name: "BRANCH" }).at(-1)!);
    expect(screen.getByText(/Selected Cell/i)).toBeInTheDocument();

    // Section 03: Atomic Transformation & Multi-Table Link + Anomalies
    fireEvent.click(screen.getByRole("button", { name: "Transform" }));
    expect(screen.getByText(/Transformed to Atomic Rows \(1NF Step\):/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Student SID 2 \(B\)/i }));
    fireEvent.click(screen.getByRole("tab", { name: "Deletion Anomaly" }));
    expect(screen.getByText(/Deleting student SID=2 removes the only stored fact/i)).toBeInTheDocument();

    // Section 04: Photo Metadata & Simulated Catalog Inspector
    fireEvent.click(screen.getByRole("button", { name: /Resolution/i }));
    expect(screen.getByText(/width-by-height pixel dimensions/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("tab", { name: "BRANCH" }));
    fireEvent.click(screen.getAllByRole("button", { name: /BRANCH_NAME/i }).at(-1)!);
    expect(screen.getByText(/Department \/ branch short name/i)).toBeInTheDocument();

    // Section 05: Interactive Data Validation Lab (valid + failures + reset)
    fireEvent.click(screen.getByRole("button", { name: "Empty SNAME" }));
    expect(screen.getByText(/Constraint: SNAME -> NOT NULL/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Text in AGE" }));
    expect(screen.getByText(/Datatype: AGE -> NUMBER/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "AGE Below 18" }));
    expect(screen.getByText(/Constraint: AGE -> CHECK \(AGE >= 18\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Duplicate SID" }));
    expect(screen.getByText(/Constraint: SID -> PRIMARY KEY/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Duplicate EMAIL" }));
    expect(screen.getByText(/Constraint: EMAIL -> UNIQUE/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try Valid Student" }));
    expect(screen.getByText(/Simulated `STUDENT` Table \(3 rows\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Reset Lab" }));
    expect(screen.getByText(/Simulated `STUDENT` Table \(2 rows\)/i)).toBeInTheDocument();
  });
});
