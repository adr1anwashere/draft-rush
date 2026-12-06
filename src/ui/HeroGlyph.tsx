import type { HeroShape } from "../engine/heroes";

interface HeroGlyphProps {
  readonly shape: HeroShape;
  readonly color: string;
  readonly size?: number;
}

function Shape({ shape }: { readonly shape: HeroShape }) {
  switch (shape) {
    case "triangle":
      return <polygon points="32,5 59,56 5,56" />;
    case "four-point-star":
      return <polygon points="32,4 39,25 60,32 39,39 32,60 25,39 4,32 25,25" />;
    case "bolt":
      return <polygon points="36,4 13,36 29,36 26,60 51,27 35,27" />;
    case "hexagon":
      return <polygon points="18,6 46,6 60,32 46,58 18,58 4,32" />;
    case "slab":
      return <polygon points="14,11 50,7 54,53 18,57" />;
    case "diamond":
      return <polygon points="32,4 57,32 32,60 7,32" />;
    case "crescent":
      return <path d="M45 8a25 25 0 1 0 0 48A19 19 0 0 1 45 8Z" />;
    case "ring":
      return <circle cx="32" cy="32" r="22" fill="none" />;
    case "double-ring":
      return (
        <>
          <circle cx="32" cy="32" r="23" fill="none" />
          <circle cx="32" cy="32" r="13" fill="none" />
        </>
      );
    case "cross":
      return <polygon points="24,5 40,5 40,24 59,24 59,40 40,40 40,59 24,59 24,40 5,40 5,24 24,24" />;
    case "chevron":
      return <polygon points="9,8 56,32 9,56 20,32" />;
    case "pentagon":
      return <polygon points="32,5 59,25 49,57 15,57 5,25" />;
    default: {
      const unreachableShape: never = shape;
      throw new Error(`Unknown hero shape: ${unreachableShape}`);
    }
  }
}

export function HeroGlyph({ shape, color, size = 48 }: HeroGlyphProps) {
  return (
    <svg
      aria-hidden="true"
      className="hero-glyph"
      focusable="false"
      height={size}
      role="presentation"
      style={{ color }}
      viewBox="0 0 64 64"
      width={size}
    >
      <Shape shape={shape} />
    </svg>
  );
}