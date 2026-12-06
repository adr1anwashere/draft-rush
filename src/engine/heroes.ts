import type { Role } from "./roles";

export const HERO_IDS = [
  "prism",
  "nova",
  "comet",
  "bastion",
  "monolith",
  "shard",
  "fang",
  "orbit",
  "echo",
  "weave",
  "vector",
  "pulse",
] as const;

export type HeroId = (typeof HERO_IDS)[number];

export type HeroShape =
  | "triangle"
  | "four-point-star"
  | "bolt"
  | "hexagon"
  | "slab"
  | "diamond"
  | "crescent"
  | "ring"
  | "double-ring"
  | "cross"
  | "chevron"
  | "pentagon";

export interface Hero {
  readonly id: HeroId;
  readonly name: string;
  readonly role: Role;
  readonly shape: HeroShape;
  readonly color: string;
  readonly power: number;
}

export const HEROES: readonly Hero[] = [
  {
    id: "prism",
    name: "Prism",
    role: "Striker",
    shape: "triangle",
    color: "#22E3FF",
    power: 3,
  },
  {
    id: "nova",
    name: "Nova",
    role: "Striker",
    shape: "four-point-star",
    color: "#FFF27A",
    power: 3,
  },
  {
    id: "comet",
    name: "Comet",
    role: "Striker",
    shape: "bolt",
    color: "#CFE8FF",
    power: 3,
  },
  {
    id: "bastion",
    name: "Bastion",
    role: "Guard",
    shape: "hexagon",
    color: "#FFB020",
    power: 3,
  },
  {
    id: "monolith",
    name: "Monolith",
    role: "Guard",
    shape: "slab",
    color: "#FF6B3D",
    power: 3,
  },
  {
    id: "shard",
    name: "Shard",
    role: "Assassin",
    shape: "diamond",
    color: "#FF3CAC",
    power: 3,
  },
  {
    id: "fang",
    name: "Fang",
    role: "Assassin",
    shape: "crescent",
    color: "#FF4D5E",
    power: 3,
  },
  {
    id: "orbit",
    name: "Orbit",
    role: "Control",
    shape: "ring",
    color: "#A98BFF",
    power: 3,
  },
  {
    id: "echo",
    name: "Echo",
    role: "Control",
    shape: "double-ring",
    color: "#2EF2B0",
    power: 3,
  },
  {
    id: "weave",
    name: "Weave",
    role: "Control",
    shape: "cross",
    color: "#FFC9A3",
    power: 3,
  },
  {
    id: "vector",
    name: "Vector",
    role: "Scout",
    shape: "chevron",
    color: "#B6FF3B",
    power: 3,
  },
  {
    id: "pulse",
    name: "Pulse",
    role: "Scout",
    shape: "pentagon",
    color: "#4D9BFF",
    power: 3,
  },
];

export function getHero(id: HeroId): Hero {
  const hero = HEROES.find((candidate) => candidate.id === id);
  if (!hero) {
    throw new RangeError(`Unknown hero ID: ${id}`);
  }
  return hero;
}