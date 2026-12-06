import { renderMarkdownReport } from "./report";
import { runSimulation } from "./simulator";
import { DRAFT_ORDER_IDS, type DraftOrderId } from "../src/engine/series";

interface NodeRuntime {
  readonly argv: readonly string[];
  readonly stdout: { write(chunk: string): void };
}

const runtime = (globalThis as typeof globalThis & { process: NodeRuntime }).process;

function readIntegerArgument(name: string, fallback: number): number {
  const prefix = `--${name}=`;
  const argument = runtime.argv.find((value) => value.startsWith(prefix));
  if (!argument) {
    return fallback;
  }

  const value = Number(argument.slice(prefix.length));
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`--${name} must be a safe integer.`);
  }
  return value;
}

function readDraftOrderArgument(): DraftOrderId {
  const prefix = "--draft-order=";
  const argument = runtime.argv.find((value) => value.startsWith(prefix));
  if (!argument) {
    return "rotating-counter";
  }

  const value = argument.slice(prefix.length);
  const draftOrder = DRAFT_ORDER_IDS.find((candidate) => candidate === value);
  if (!draftOrder) {
    throw new RangeError(`--draft-order must be one of: ${DRAFT_ORDER_IDS.join(", ")}.`);
  }
  return draftOrder;
}

const seed = readIntegerArgument("seed", 20261206);
const seriesPerPairing = readIntegerArgument("series-per-pairing", 10_000);
const draftOrder = readDraftOrderArgument();
const report = runSimulation(seed, seriesPerPairing, draftOrder);
runtime.stdout.write(`${renderMarkdownReport(report)}\n`);