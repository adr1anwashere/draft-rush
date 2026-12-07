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
    case "star":
      return <polygon points="32,4 39,25 60,32 39,39 32,60 25,39 4,32 25,25" />;
    case "bolt":
      return <polygon points="36,4 13,36 29,36 26,60 51,27 35,27" />;
    case "hexagon":
      return <polygon points="18,6 46,6 60,32 46,58 18,58 4,32" />;
    case "square":
      return <rect height="44" width="44" x="10" y="10" />;
    case "diamond":
      return <polygon points="32,4 57,32 32,60 7,32" />;
    case "crescent":
      return <path d="M45 8a25 25 0 1 0 0 48A19 19 0 0 1 45 8Z" />;
    case "circle":
      return <circle cx="32" cy="32" r="22" fill="none" />;
    case "target":
      return (
        <>
          <circle cx="32" cy="32" r="25" fill="none" />
          <circle cx="32" cy="32" r="15" fill="none" />
          <circle cx="32" cy="32" r="4" />
        </>
      );
    case "cross":
      return <polygon points="24,5 40,5 40,24 59,24 59,40 40,40 40,59 24,59 24,40 5,40 5,24 24,24" />;
    case "arrow":
      return <path d="M10 32h42M34 14l18 18-18 18" fill="none" />;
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
      style={{ color }}
      viewBox="0 0 64 64"
      width={size}
    >
      <Shape shape={shape} />
    </svg>
  );
}