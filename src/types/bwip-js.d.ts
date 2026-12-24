declare module 'bwip-js' {
  export interface RenderOptions {
    bcid: string;
    text: string;
    scale?: number;
    padding?: number;
    paddingwidth?: number;
    paddingheight?: number;
    backgroundcolor?: string;
    barcolor?: string;
    includetext?: boolean;
    [key: string]: unknown;
  }

  const bwipjs: {
    toCanvas: (canvas: HTMLCanvasElement | string, options: RenderOptions) => HTMLCanvasElement;
    toSVG?: (options: RenderOptions) => string;
  };
  export default bwipjs;
}
