declare module "katex" {
  export interface KatexOptions {
    displayMode?: boolean;
    throwOnError?: boolean;
    strict?: boolean | string;
    trust?: boolean;
    maxSize?: number;
    maxExpand?: number;
  }

  export function render(
    expression: string,
    baseNode: HTMLElement,
    options?: KatexOptions,
  ): void;

  export function renderToString(expression: string, options?: KatexOptions): string;
}
