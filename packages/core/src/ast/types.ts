export type AspectRatio = '16:9' | '4:3';
export type TransitionType = 'none' | 'fade' | 'slide';

export interface DeckMeta {
  title: string;
  author?: string;
  theme: string;
  aspectRatio: AspectRatio;
  transition: TransitionType;
  paginate: boolean;
  footer?: string;
  tokens?: Record<string, string>;
}

export interface SlideDirective {
  layout: string;
  className?: string;
  transition?: TransitionType;
  bg?: string;
}

export interface SlideSlot {
  name: string;
  rawMarkdown: string;
  html: string;
}

export interface SlideNode {
  index: number;
  sourceLine: number;
  directive: SlideDirective;
  title?: string;
  slots: SlideSlot[];
  notes?: string;
  hasMermaid: boolean;
}

export interface AssetRef {
  rawPath: string;
  slideIndex: number;
  kind: 'image' | 'background';
}

export interface Diagnostic {
  level: 'warning' | 'error';
  code: string;
  message: string;
  slideIndex?: number;
  line?: number;
}

export interface SlideDeckAST {
  meta: DeckMeta;
  slides: SlideNode[];
  assets: AssetRef[];
  diagnostics: Diagnostic[];
}

export interface SlotSpec {
  name: string;
  required?: boolean;
  multiple?: boolean;
  description: string;
}

export interface LayoutRenderContext {
  meta: DeckMeta;
  totalSlides: number;
  getSlot(name: string): SlideSlot | undefined;
  getSlots(name: string): SlideSlot[];
}

export interface LayoutPlugin {
  name: string;
  description: string;
  aiHint: string;
  slots: SlotSpec[];
  css: string;
  render(slide: SlideNode, ctx: LayoutRenderContext): string;
}

export interface ThemeTokens {
  'bg-canvas': string;
  'bg-slide': string;
  'bg-surface': string;
  'text-primary': string;
  'text-secondary': string;
  'text-muted': string;
  accent: string;
  'accent-soft': string;
  border: string;
  'font-display': string;
  'font-body': string;
  'font-mono': string;
  'radius-sm': string;
  'radius-md': string;
  'slide-padding': string;
}

export interface ThemePlugin {
  name: string;
  description: string;
  aiHint: string;
  shikiTheme: string;
  mermaidTheme?: 'default' | 'dark' | 'neutral' | 'base';
  tokens: ThemeTokens;
  css?: string;
}

export type AssetResolver = (
  rawPath: string,
) => Promise<{ dataUri: string } | null>;

export interface CompileOptions {
  theme?: string;
  customThemeCss?: string;
  layouts?: LayoutPlugin[];
  themes?: ThemePlugin[];
  resolveAsset?: AssetResolver;
  runtimeBundle: { js: string; css: string };
  mermaidScript?: string;
  devClientScript?: string;
}

export interface CompileResult {
  html: string;
  ast: SlideDeckAST;
  diagnostics: Diagnostic[];
}
