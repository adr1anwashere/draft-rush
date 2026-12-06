import type { SimulationReport } from "./simulator";

function percent(value: number): string {
  return `${(value * 100).toFixed(2)}%`;
}

export function renderMarkdownReport(report: SimulationReport): string {
  const pairings = report.pairings
    .map(
      (pairing) =>
        `| ${pairing.playerPolicy} | ${pairing.coachPolicy} | ${pairing.playerWins} | ${pairing.coachWins} | ${percent(pairing.playerWinRate)} |`,
    )
    .join("\n");
  const heroes = report.heroes
    .map(
      (hero) =>
        `| ${hero.name} | ${hero.picks} | ${percent(hero.pickRate)} | ${percent(hero.winRate)} |`,
    )
    .join("\n");

  return [
    "# Draft Rush balance simulation",
    "",
    `- Seed: \`${report.seed}\``,
    `- Draft order: \`${report.draftOrder}\``,
    `- Series per policy pairing: ${report.seriesPerPairing.toLocaleString("en-US")}`,
    `- Total series: ${report.totalSeries.toLocaleString("en-US")}`,
    `- Average series length: ${report.averageRounds.toFixed(3)} rounds`,
    `- Starter round win rate: ${percent(report.starterWinRate)}`,
    `- Non-starter round win rate: ${percent(report.nonStarterWinRate)}`,
    `- Starter advantage: ${(report.starterAdvantage * 100).toFixed(2)} percentage points`,
    "",
    "## Policy pairings",
    "",
    "Player policy is shown against the coach policy.",
    "",
    "| Player | Coach | Player wins | Coach wins | Player series win rate |",
    "|---|---|---:|---:|---:|",
    pairings,
    "",
    "## Hero metrics",
    "",
    "Pick win rate counts an even duel as half a win; pick rate is the share of all hero appearances.",
    "",
    "| Hero | Picks | Pick rate | Pick win rate |",
    "|---|---:|---:|---:|",
    heroes,
    "",
  ].join("\n");
}