"use client";

import dynamic from "next/dynamic";

function VisualizerFallback({ label }: { label: string }) {
  return (
    <div className="my-6 rounded-2xl border border-border-warm bg-surface p-6 text-center text-sm text-ink-muted">
      Loading {label}...
    </div>
  );
}

export const LazySQLJoinVisualizer = dynamic(
  () => import("@/components/visualizers/SQLJoinVisualizer").then((m) => m.SQLJoinVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="SQL Join Visualizer" /> },
);

export const LazySQLFoundationsExplorer = dynamic(
  () =>
    import("@/components/visualizers/SQLFoundationsExplorer").then(
      (m) => m.SQLFoundationsExplorer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="SQL Foundations Explorer" /> },
);

export const LazyPythonLoopVisualizer = dynamic(
  () => import("@/components/visualizers/PythonLoopVisualizer").then((m) => m.PythonLoopVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="Python Loop Visualizer" /> },
);

export const LazyNumPyArrayVisualizer = dynamic(
  () => import("@/components/visualizers/NumPyArrayVisualizer").then((m) => m.NumPyArrayVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="NumPy Array Visualizer" /> },
);

export const LazyPandasDataFrameExplorer = dynamic(
  () =>
    import("@/components/visualizers/PandasDataFrameExplorer").then(
      (m) => m.PandasDataFrameExplorer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Pandas DataFrame Explorer" /> },
);

export const LazyLinearRegressionVisualizer = dynamic(
  () =>
    import("@/components/visualizers/LinearRegressionVisualizer").then(
      (m) => m.LinearRegressionVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Linear Regression Visualizer" /> },
);

export const LazyDecisionTreeVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DecisionTreeVisualizer").then(
      (m) => m.DecisionTreeVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Decision Tree Visualizer" /> },
);

export const LazyMermaidDiagram = dynamic(
  () => import("@/components/mdx/MermaidDiagram").then((m) => m.MermaidDiagram),
  { ssr: false, loading: () => <VisualizerFallback label="Diagram" /> },
);

export const LazyCollegeChaosComparison = dynamic(
  () => import("@/components/visualizers/SqlIntroVisualizer").then((m) => m.CollegeChaosComparison),
  { ssr: false, loading: () => <VisualizerFallback label="College Record Comparison" /> },
);

export const LazySqlIntroVisualizer = dynamic(
  () => import("@/components/visualizers/SqlIntroVisualizer").then((m) => m.SqlIntroVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="SQL Query Explorer" /> },
);

export const LazyUnderstandingDataVisualizer = dynamic(
  () =>
    import("@/components/visualizers/UnderstandingDataVisualizer").then(
      (m) => m.UnderstandingDataVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Data Context Builder" /> },
);

export const LazyEntityAttributeVisualizer = dynamic(
  () =>
    import("@/components/visualizers/EntityAttributeVisualizer").then(
      (m) => m.EntityAttributeVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Entity Builder" /> },
);

export const LazyDatabaseExplorerVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DatabaseExplorerVisualizer").then(
      (m) => m.DatabaseExplorerVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Database Explorer" /> },
);

export const LazyCrudSimulatorVisualizer = dynamic(
  () =>
    import("@/components/visualizers/CrudSimulatorVisualizer").then(
      (m) => m.CrudSimulatorVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="CRUD Simulator" /> },
);

export const LazyDbmsIntroVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DbmsIntroVisualizer").then((m) => m.DbmsIntroVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="DBMS Architecture Explorer" /> },
);

export const LazyDbmsResponsibilitiesVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DbmsResponsibilitiesVisualizer").then(
      (m) => m.DbmsResponsibilitiesVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="DBMS Responsibility Explorer" /> },
);

export const LazyDbmsTypesVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DbmsTypesVisualizer").then((m) => m.DbmsTypesVisualizer),
  { ssr: false, loading: () => <VisualizerFallback label="DBMS Models Explorer" /> },
);

export const LazyRdbmsFoundationsVisualizer = dynamic(
  () =>
    import("@/components/visualizers/RdbmsFoundationsVisualizer").then(
      (m) => m.RdbmsFoundationsVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="RDBMS Foundations Explorer" /> },
);

export const LazyRelationalModelVisualizer = dynamic(
  () =>
    import("@/components/visualizers/RelationalModelVisualizer").then(
      (m) => m.RelationalModelVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Relational Model Diagram" /> },
);

export const LazyTopic03ConceptMap = dynamic(
  () =>
    import("@/components/visualizers/RelationalModelVisualizer").then((m) => m.Topic03ConceptMap),
  { ssr: false, loading: () => <VisualizerFallback label="Topic 03 Concept Map" /> },
);

export const LazyTableAnatomyVisualizer = dynamic(
  () =>
    import("@/components/visualizers/TableAnatomyVisualizer").then(
      (m) => m.TableAnatomyVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Table Anatomy Explorer" /> },
);

export const LazyAtomicAndMultiTableVisualizer = dynamic(
  () =>
    import("@/components/visualizers/AtomicAndMultiTableVisualizer").then(
      (m) => m.AtomicAndMultiTableVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Atomic & Multi-Table Explorer" /> },
);

export const LazyMetadataInspectorVisualizer = dynamic(
  () =>
    import("@/components/visualizers/MetadataInspectorVisualizer").then(
      (m) => m.MetadataInspectorVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Metadata Inspector" /> },
);

export const LazyDataValidationLabVisualizer = dynamic(
  () =>
    import("@/components/visualizers/DataValidationLabVisualizer").then(
      (m) => m.DataValidationLabVisualizer,
    ),
  { ssr: false, loading: () => <VisualizerFallback label="Data Validation Lab" /> },
);
