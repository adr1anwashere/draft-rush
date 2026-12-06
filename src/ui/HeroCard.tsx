import type { CSSProperties } from "react";
import { ROLES, roleBeats } from "../engine/roles";
import type { Hero } from "../engine/heroes";
import { GAME_COPY } from "../content/strings";
import { HeroGlyph } from "./HeroGlyph";

interface HeroCardProps {
  readonly hero: Hero;
  readonly status: string;
  readonly available: boolean;
  readonly selected: boolean;
  readonly onSelect: () => void;
}

export function HeroCard({
  hero,
  status,
  available,
  selected,
  onSelect,
}: HeroCardProps) {
  const beatenRole = ROLES.find((role) => roleBeats(hero.role, role));

  return (
    <button
      aria-label={`${hero.name}, ${hero.role}, ${GAME_COPY.beats} ${beatenRole ?? ""}. ${status}`}
      aria-pressed={selected}
      className={`hero-card${selected ? " is-selected" : ""}`}
      disabled={!available}
      onClick={onSelect}
      style={{ "--hero-color": hero.color } as CSSProperties}
      type="button"
    >
      <HeroGlyph color={hero.color} shape={hero.shape} size={48} />
      <span className="hero-name">{hero.name}</span>
      <span className="hero-role">{hero.role}</span>
      <span className="hero-counter">
        {GAME_COPY.beats} {beatenRole}
      </span>
      <span className="hero-state">{status}</span>
    </button>
  );
}