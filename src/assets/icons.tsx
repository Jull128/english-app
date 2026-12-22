import type { SVGProps } from "react";

export type IconProps = SVGProps<SVGSVGElement>;

const base = {
  width: "1em",
  height: "1em",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
};

export const CatFace = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5" />
    <path d="M8 14v.5" />
    <path d="M16 14v.5" />
    <path d="M11.25 16.25h1.5L12 17z" />
  </svg>
);

export const Bow = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 32 32">
    <path
      fill="currentColor"
      d="M29.72 23.62h1.52v3.05h-1.52Zm0-9.15h1.52v3.05h-1.52Zm0-9.14h1.52v3.05h-1.52ZM11.43 26.67h18.29v1.52H11.43Zm0-9.15h18.29v1.53H11.43Zm0-9.14h18.29V9.9H11.43Zm0 13.71h18.29v1.53H11.43Zm0-9.14h18.29v1.52H11.43Zm0-9.14h18.29v1.52H11.43ZM9.91 23.62h1.52v3.05H9.91Zm0-9.15h1.52v3.05H9.91Zm0-9.14h1.52v3.05H9.91ZM.76 26.67h1.53v1.52h3.05v-1.52h1.52v-3.05H5.34v-1.53H2.29v1.53H.76zm0-9.15h1.53v1.53h3.05v-1.53h1.52v-3.05H5.34v-1.52H2.29v1.52H.76zM2.29 5.33H.76v3.05h1.53V9.9h3.05V8.38h1.52V5.33H5.34V3.81H2.29z"
    />
  </svg>
);

export const Sparkle = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M12 3.6c.7 4 2.9 6.2 6.9 6.9-4 .7-6.2 2.9-6.9 6.9-.7-4-2.9-6.2-6.9-6.9 4-.7 6.2-2.9 6.9-6.9Z" />
    <path d="M18.2 16.6c.3 1.4.9 2 2.3 2.3-1.4.3-2 .9-2.3 2.3-.3-1.4-.9-2-2.3-2.3 1.4-.3 2-.9 2.3-2.3Z" />
  </svg>
);

export const Heart = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M12 19.7s-6.6-4.1-6.6-8.4A3.9 3.9 0 0 1 12 8.7a3.9 3.9 0 0 1 6.6 2.6c0 4.3-6.6 8.4-6.6 8.4Z" />
  </svg>
);

export const CloudIcon = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M7.6 18.2h9.1a3.4 3.4 0 0 0 .4-6.8A5 5 0 0 0 7.2 10.6a3.8 3.8 0 0 0 .4 7.6Z" />
  </svg>
);

export const Sun = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <circle cx="12" cy="12" r="4.2" />
    <path d="M12 2.8v2.1M12 19.1v2.1M4.5 4.5 6 6M18 18l1.5 1.5M2.8 12H4.9M19.1 12h2.1M4.5 19.5 6 18M18 6l1.5-1.5" />
  </svg>
);

export const Moon = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M20 14.4A8.2 8.2 0 0 1 9.6 4a8.4 8.4 0 1 0 10.4 10.4Z" />
  </svg>
);

export const Pencil = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M4.6 19.4l1-4.2L15.4 5.4l3.2 3.2L8.8 18.4l-4.2 1Z" />
    <path d="M14.2 6.6l3.2 3.2" />
  </svg>
);

export const Cross = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M6.6 6.6l10.8 10.8M17.4 6.6 6.6 17.4" />
  </svg>
);

export const Check = (props: IconProps) => (
  <svg {...base} {...props} viewBox="0 0 24 24">
    <path d="M5.2 12.6l4.5 4.5L19 7.6" />
  </svg>
);
