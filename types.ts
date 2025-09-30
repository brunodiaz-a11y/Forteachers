// FIX: Removed circular self-import of `TargetAudience`.
export enum TargetAudience {
  Kids = 'Kids',
  Teens = 'Teens',
  Adults = 'Adults',
}

export interface WorksheetSection {
  type: 'heading' | 'paragraph' | 'question_list' | 'fill_in_the_blanks';
  title?: string;
  content: string[];
}

export interface WorksheetData {
  title: string;
  sections: WorksheetSection[];
}

export interface TitleStyle {
  position: { x: number; y: number };
  fontSize: number;
  fontFamily: string;
  color: string;
  isDragging: boolean;
  offset: { x: number; y: number };
}

export interface TextBlockStyle {
  position: { x: number; y: number };
  size: { width: number; height: number };
  isDragging: boolean;
  isResizing: false | 'se' | 'sw' | 'ne' | 'nw' | 'n' | 's' | 'e' | 'w';
  offset: { x: number; y: number };
  isLocked: boolean;
}

export interface Decoration {
  id: string;
  type: 'star'; // Can be expanded later
  position: { x: number; y: number };
  size: number;
  isDragging: boolean;
  isResizing: boolean;
  offset: { x: number; y: number };
}

export interface ContentStyle {
  fontSize: number; // in px
  lineHeight: number; // multiplier, e.g., 1.5
  paragraphSpacing: number; // in px
}

export interface LayoutState {
  titleStyle: TitleStyle;
  textBlockStyles: TextBlockStyle[];
  contentStyle: ContentStyle;
  decorations: Decoration[];
}


export interface ColorPalette {
  name: string;
  header: string;
  footer: string;
  title: string;
  text: string;
  background: string;
  accent: string;
}

export interface FontConfig {
  name: string;
  title: string;
  heading: string;
  body: string;
}

export interface StylePreset {
  decorations: boolean;
  decorationComponent?: React.FC<{ color: string }>;
  palettes: ColorPalette[];
  fonts: FontConfig[];
}