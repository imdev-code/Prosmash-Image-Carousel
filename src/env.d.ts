/// <reference types="astro/client" />

// Splide ships its stylesheets without type declarations.
declare module '@splidejs/splide/css';

// @splidejs/react-splide's bundled types aren't reachable through its package
// "exports" map under modern module resolution, so declare the small surface
// this project uses. Runtime resolution is unaffected.
declare module '@splidejs/react-splide' {
  import type { Options } from '@splidejs/splide';
  import type { ComponentType, HTMLAttributes } from 'react';

  export interface SplideProps extends HTMLAttributes<HTMLElement> {
    options?: Options;
    hasTrack?: boolean;
    tag?: string;
  }

  export const Splide: ComponentType<SplideProps>;
  export const SplideSlide: ComponentType<HTMLAttributes<HTMLLIElement>>;
}
