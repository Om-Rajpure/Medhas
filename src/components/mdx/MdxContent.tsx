import React, { type ComponentPropsWithoutRef, type ReactElement, type ReactNode } from "react";
import Link from "next/link";
import { MDXRemote } from "next-mdx-remote/rsc";
import { CodeBlock } from "@/components/mdx/CodeBlock";
import {
  CommonMistake,
  ComparisonGrid,
  DefinitionPanel,
  ExamTip,
  ModeSection,
  PracticeChallenge,
  RealWorldExample,
  TechnicalNote,
  VideoEmbed,
} from "@/components/mdx/EducationalBlocks";
import { FlashcardDeck, KnowledgeCheck } from "@/components/mdx/InteractiveBlocks";
import { MathBlock } from "@/components/mdx/MathBlock";
import {
  ExamConceptCard,
  InterviewQA,
  MCQPractice,
  RevisionChecklist,
} from "@/components/mdx/TopicStudyBlocks";
import { TopicSection } from "@/components/mdx/TopicSection";
import {
  LazyAtomicAndMultiTableVisualizer,
  LazyCollegeChaosComparison,
  LazyCrudSimulatorVisualizer,
  LazyDataValidationLabVisualizer,
  LazyDatabaseExplorerVisualizer,
  LazyDbmsIntroVisualizer,
  LazyDbmsResponsibilitiesVisualizer,
  LazyDbmsTypesVisualizer,
  LazyDecisionTreeVisualizer,
  LazyEntityAttributeVisualizer,
  LazyLinearRegressionVisualizer,
  LazyMermaidDiagram,
  LazyMetadataInspectorVisualizer,
  LazyNumPyArrayVisualizer,
  LazyPandasDataFrameExplorer,
  LazyPythonLoopVisualizer,
  LazyRdbmsFoundationsVisualizer,
  LazyRelationalModelVisualizer,
  LazySQLFoundationsExplorer,
  LazySQLJoinVisualizer,
  LazySqlIntroVisualizer,
  LazyTableAnatomyVisualizer,
  LazyTopic03ConceptMap,
  LazyUnderstandingDataVisualizer,
} from "@/components/visualizers/LazyVisualizers";
import { slugifyHeading } from "@/lib/content/headings";
import { sanitizeExternalUrl, sanitizeInternalPath } from "@/lib/security/url";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") {
    return String(node);
  }
  if (Array.isArray(node)) {
    return node.map(extractText).join("");
  }
  if (React.isValidElement<{ children?: ReactNode }>(node)) {
    return extractText(node.props.children);
  }
  return "";
}

function SafeAnchor({ href, children, ...rest }: ComponentPropsWithoutRef<"a">) {
  if (!href) {
    return <span>{children}</span>;
  }

  if (href.startsWith("#")) {
    return (
      <a
        href={href}
        className="font-medium text-accent-blue underline decoration-accent-blue/40 underline-offset-4 hover:text-brand-orange"
        {...rest}
      >
        {children}
      </a>
    );
  }

  const safeInternal = sanitizeInternalPath(href);
  if (safeInternal) {
    return (
      <Link
        href={safeInternal}
        className="font-medium text-accent-blue underline decoration-accent-blue/40 underline-offset-4 hover:text-brand-orange"
      >
        {children}
      </Link>
    );
  }

  const safeExternal = sanitizeExternalUrl(href);
  if (safeExternal) {
    return (
      <a
        href={safeExternal}
        target="_blank"
        rel="noopener noreferrer"
        className="font-medium text-accent-blue underline decoration-accent-blue/40 underline-offset-4 hover:text-brand-orange"
        {...rest}
      >
        {children}
      </a>
    );
  }

  return <span className="text-ink-muted">{children}</span>;
}

const APPROVED_MDX_COMPONENTS = {
  h2: ({ children }: ComponentPropsWithoutRef<"h2">) => {
    const id = slugifyHeading(extractText(children)) || "section";
    return (
      <h2
        id={id}
        className="mt-9 mb-3 scroll-mt-24 text-xl font-extrabold tracking-tight text-ink sm:text-2xl"
      >
        {children}
      </h2>
    );
  },
  h3: ({ children }: ComponentPropsWithoutRef<"h3">) => {
    const id = slugifyHeading(extractText(children)) || "subsection";
    return (
      <h3 id={id} className="mt-6 mb-2 scroll-mt-24 text-lg font-bold text-ink">
        {children}
      </h3>
    );
  },
  p: ({ children }: ComponentPropsWithoutRef<"p">) => (
    <p className="my-3.5 text-[15px] leading-relaxed text-ink sm:text-base">{children}</p>
  ),
  ul: ({ children }: ComponentPropsWithoutRef<"ul">) => (
    <ul className="my-3.5 list-disc space-y-2 pl-5 text-[15px] leading-relaxed text-ink sm:text-base">
      {children}
    </ul>
  ),
  ol: ({ children }: ComponentPropsWithoutRef<"ol">) => (
    <ol className="my-3.5 list-decimal space-y-2 pl-5 text-[15px] leading-relaxed text-ink sm:text-base">
      {children}
    </ol>
  ),
  li: ({ children }: ComponentPropsWithoutRef<"li">) => <li className="pl-1">{children}</li>,
  blockquote: ({ children }: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote className="my-4 rounded-r-xl border-l-4 border-brand-orange bg-surface-subtle/70 px-4 py-3 text-sm text-ink-muted">
      {children}
    </blockquote>
  ),
  code: ({ children, className }: ComponentPropsWithoutRef<"code">) => {
    if (className?.startsWith("language-")) {
      return <code className={className}>{children}</code>;
    }
    return (
      <code className="rounded-md border border-border-warm bg-surface-subtle px-1.5 py-0.5 font-mono text-[0.875em] font-medium text-ink">
        {children}
      </code>
    );
  },
  pre: async ({ children }: ComponentPropsWithoutRef<"pre">) => {
    const child = React.Children.toArray(children)[0];
    if (React.isValidElement<{ className?: string; children?: ReactNode }>(child)) {
      const className = child.props.className;
      const code = extractText(child.props.children);
      return <CodeBlock code={code} language={className} />;
    }
    return <CodeBlock code={extractText(children)} />;
  },
  table: ({ children }: ComponentPropsWithoutRef<"table">) => (
    <div className="my-5 min-w-0 max-w-full overflow-x-auto rounded-2xl border border-border-warm bg-surface">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }: ComponentPropsWithoutRef<"thead">) => (
    <thead className="border-b border-border-warm bg-surface-subtle">{children}</thead>
  ),
  th: ({ children }: ComponentPropsWithoutRef<"th">) => (
    <th className="px-4 py-3 font-bold text-ink">{children}</th>
  ),
  td: ({ children }: ComponentPropsWithoutRef<"td">) => (
    <td className="border-t border-border-warm/70 px-4 py-3 text-ink-muted">{children}</td>
  ),
  a: SafeAnchor,
  hr: () => <hr className="my-8 border-border-warm" />,

  // Approved MEDHAS educational components
  DefinitionPanel,
  ExamTip,
  RealWorldExample,
  CommonMistake,
  TechnicalNote,
  ComparisonGrid,
  ModeSection,
  PracticeChallenge,
  VideoEmbed,
  KnowledgeCheck,
  FlashcardDeck,
  ExamConceptCard,
  MCQPractice,
  InterviewQA,
  RevisionChecklist,
  TopicSection,
  MathBlock,
  MermaidDiagram: LazyMermaidDiagram,

  // Approved lazy-loaded interactive visualizers
  SQLFoundationsExplorer: LazySQLFoundationsExplorer,
  SQLJoinVisualizer: LazySQLJoinVisualizer,
  CollegeChaosComparison: LazyCollegeChaosComparison,
  SqlIntroVisualizer: LazySqlIntroVisualizer,
  UnderstandingDataVisualizer: LazyUnderstandingDataVisualizer,
  EntityAttributeVisualizer: LazyEntityAttributeVisualizer,
  DatabaseExplorerVisualizer: LazyDatabaseExplorerVisualizer,
  CrudSimulatorVisualizer: LazyCrudSimulatorVisualizer,
  DbmsIntroVisualizer: LazyDbmsIntroVisualizer,
  DbmsResponsibilitiesVisualizer: LazyDbmsResponsibilitiesVisualizer,
  DbmsTypesVisualizer: LazyDbmsTypesVisualizer,
  RdbmsFoundationsVisualizer: LazyRdbmsFoundationsVisualizer,
  RelationalModelVisualizer: LazyRelationalModelVisualizer,
  Topic03ConceptMap: LazyTopic03ConceptMap,
  TableAnatomyVisualizer: LazyTableAnatomyVisualizer,
  AtomicAndMultiTableVisualizer: LazyAtomicAndMultiTableVisualizer,
  MetadataInspectorVisualizer: LazyMetadataInspectorVisualizer,
  DataValidationLabVisualizer: LazyDataValidationLabVisualizer,
  PythonLoopVisualizer: LazyPythonLoopVisualizer,
  NumPyArrayVisualizer: LazyNumPyArrayVisualizer,
  PandasDataFrameExplorer: LazyPandasDataFrameExplorer,
  LinearRegressionVisualizer: LazyLinearRegressionVisualizer,
  DecisionTreeVisualizer: LazyDecisionTreeVisualizer,
};

export async function MdxContent({ source }: { source: string }): Promise<ReactElement> {
  return (
    <div className="medhas-prose min-w-0">
      <MDXRemote
        source={source}
        components={APPROVED_MDX_COMPONENTS}
        options={{
          blockJS: true,
          blockDangerousJS: true,
        }}
      />
    </div>
  );
}
