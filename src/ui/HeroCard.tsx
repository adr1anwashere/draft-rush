import type { CSSProperties } from "react";
import { ROLES, roleBeats } from "../engine/roles";
import type { Hero } from "../engine/heroes";
import { GAME_COPY } from "../content/strings";
import { HeroGlyph } from "./HeroGlyph";

interface HeroCardProps {
  readonly hero: Hero;
  readonly status: string;
  readonly available: boolean;
  readonly countersCoach: boolean;
  readonly selected: boolean;
  readonly tabIndex: 0 | -1;
  readonly onFocus: () => void;
  readonly onSelect: () => void;
}

export function HeroCard({
  hero,
  status,
  available,
  countersCoach,
  selected,
  tabIndex,
  onFocus,
  onSelect,
}: HeroCardProps) {
  const beatenRole = ROLES.find((role) => roleBeats(hero.role, role));

  return (
    <button
      aria-pressed={selected}
      className={`hero-card${selected ? " is-selected" : ""}`}
      data-role={hero.role.toLowerCase()}
      disabled={!available}
      onFocus={onFocus}
      onClick={onSelect}
      style={{ "--hero-color": hero.color } as CSSProperties}
      tabIndex={tabIndex}
      type="button"
    >
      <HeroGlyph color={hero.color} shape={hero.shape} size={32} />
      <div className="hero-card-copy">
        <span className="hero-name">{hero.name}</span>
        <div className="hero-card-details">
          <span className="hero-role">{hero.role}</span>
          <span className="hero-counter">
            {GAME_COPY.beats} {beatenRole}
          </span>
        </div>
        {countersCoach && <span className="hero-coach-counter">{GAME_COPY.countersCoach}</span>}
        <span className="hero-state">{status}</span>
      </div>
    </button>
  );
}