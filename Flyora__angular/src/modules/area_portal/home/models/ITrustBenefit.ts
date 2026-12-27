export interface ITrustBenefit {
  id: string;
  title: string;
  description: string;
  icon: {
    elements: SvgElement[];
  };
}

export interface SvgPath {
  type: 'path';
  d: string;
}

export interface SvgCircle {
  type: 'circle';
  cx: number;
  cy: number;
  r: number;
}

export type SvgElement = SvgPath | SvgCircle;