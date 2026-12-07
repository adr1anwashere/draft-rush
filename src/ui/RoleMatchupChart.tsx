import { ROLES, type Role } from "../engine/roles";
import { GAME_COPY } from "../content/strings";

const ROLE_NODES: Record<Role, { readonly x: number; readonly y: number }> = {
  Guard: { x: 180, y: 32 },
  Striker: { x: 306, y: 100 },
  Assassin: { x: 254, y: 222 },
  Control: { x: 106, y: 222 },
  Scout: { x: 54, y: 100 },
};

const ROLE_CYCLE_ARROWS: readonly { readonly from: Role; readonly path: string }[] = [
  { from: "Guard", path: "M 224 45 L 260 78" },
  { from: "Striker", path: "M 307 118 L 269 199" },
  { from: "Assassin", path: "M 205 222 L 155 222" },
  { from: "Control", path: "M 91 205 L 65 123" },
  { from: "Scout", path: "M 100 83 L 140 51" },
];

export function RoleMatchupChart() {
  return (
    <section aria-labelledby="role-matchup-title" className="role-matchup-chart">
      <div className="role-matchup-heading">
        <h3 id="role-matchup-title">{GAME_COPY.roleCycleDiagramTitle}</h3>
        <p>{GAME_COPY.roleCycleDiagramHint}</p>
      </div>
      <svg
        aria-label={GAME_COPY.roleCycleDiagramLabel}
        className="role-cycle-diagram"
        role="img"
        viewBox="0 0 360 260"
      >
        <defs>
          <marker
            id="role-cycle-arrowhead"
            markerHeight="8"
            markerWidth="8"
            orient="auto"
            refX="8"
            refY="4"
            viewBox="0 0 8 8"
          >
            <path d="M 0 0 L 8 4 L 0 8 z" />
          </marker>
        </defs>
        <g aria-hidden="true">
          {ROLE_CYCLE_ARROWS.map(({ from, path }) => (
            <path
              className="role-cycle-arrow"
              d={path}
              key={from}
              markerEnd="url(#role-cycle-arrowhead)"
            />
          ))}
          {ROLES.map((role) => (
            <g
              className="role-cycle-node"
              key={role}
              transform={`translate(${ROLE_NODES[role].x} ${ROLE_NODES[role].y})`}
            >
              <rect height="34" rx="10" width="92" x="-46" y="-17" />
              <text dominantBaseline="middle" textAnchor="middle">{role}</text>
            </g>
          ))}
          <text className="role-cycle-center-label" textAnchor="middle" x="180" y="133">
            {GAME_COPY.roleCycleArrowMeaning}
          </text>
        </g>
      </svg>
    </section>
  );
}