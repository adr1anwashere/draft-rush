export const ROLES = ["Guard", "Striker", "Assassin", "Control", "Scout"] as const;

export type Role = (typeof ROLES)[number];

export function roleBeats(attacker: Role, defender: Role): boolean {
  const attackerIndex = ROLES.indexOf(attacker);
  const defenderIndex = ROLES.indexOf(defender);

  return (defenderIndex - attackerIndex + ROLES.length) % ROLES.length === 1;
}

export function roleAdvantage(attacker: Role, defender: Role): -0.5 | 0 | 0.5 {
  if (roleBeats(attacker, defender)) {
    return 0.5;
  }
  if (roleBeats(defender, attacker)) {
    return -0.5;
  }
  return 0;
}