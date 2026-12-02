export interface IFieldDashboard {
  label: string;
  href: string;
  active: boolean;
  icon: {
    elements: SvgElement[];
  };
}


export interface SvgPath {
  type: 'path';
  d: string;
}

// Elemento SVG: RECT
export interface SvgRect {
  type: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
  rx: number;
}

// Elemento SVG: CIRCLE
export interface SvgCircle {
  type: 'circle';
  cx: number;
  cy: number;
  r: number;
}

export type SvgElement = SvgPath | SvgRect | SvgCircle;