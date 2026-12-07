import { ROLES, roleBeats, type Role } from "../engine/roles";
import { GAME_COPY } from "../content/strings";

const ROLE_ABBREVIATIONS: Record<Role, string> = {
  Guard: "GUA",
  Striker: "STR",
  Assassin: "ASS",
  Control: "CTL",
  Scout: "SCT",
};

export function RoleMatchupChart() {
  return (
    <section aria-labelledby="role-matchup-title" className="role-matchup-chart">
      <div className="role-matchup-heading">
        <h3 id="role-matchup-title">{GAME_COPY.roleMatchups}</h3>
        <p>{GAME_COPY.roleMatchupAxes}</p>
      </div>
      <table aria-describedby="role-matchup-legend">
        <caption>{GAME_COPY.roleMatchupCaption}</caption>
        <thead>
          <tr>
            <th scope="col">{GAME_COPY.yourRole}</th>
            {ROLES.map((role) => (
              <th aria-label={role} key={role} scope="col" title={role}>
                {ROLE_ABBREVIATIONS[role]}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {ROLES.map((rowRole) => (
            <tr key={rowRole}>
              <th scope="row">{rowRole}</th>
              {ROLES.map((columnRole) => {
                const beats = roleBeats(rowRole, columnRole);
                const losesTo = roleBeats(columnRole, rowRole);
                const outcome = beats ? "advantage" : losesTo ? "disadvantage" : "even";
                const symbol = beats ? "↑" : losesTo ? "↓" : "=";
                const label = beats
                  ? GAME_COPY.roleMatchupWin(rowRole, columnRole)
                  : losesTo
                    ? GAME_COPY.roleMatchupLoss(rowRole, columnRole)
                    : GAME_COPY.roleMatchupEven(rowRole, columnRole);

                return (
                  <td aria-label={label} className={`matchup-${outcome}`} key={columnRole}>
                    <span aria-hidden="true">{symbol}</span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <ul aria-label={GAME_COPY.roleMatchupLegend} className="role-matchup-legend" id="role-matchup-legend">
        <li className="matchup-advantage">↑ {GAME_COPY.advantage}</li>
        <li className="matchup-disadvantage">↓ {GAME_COPY.disadvantage}</li>
        <li className="matchup-even">= {GAME_COPY.even}</li>
      </ul>
    </section>
  );
}