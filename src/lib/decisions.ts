import { existsSync, readFileSync } from "node:fs";
import type OpenAI from "openai";
import { appendJsonl } from "./log.js";

const JOURNAL_PATH = "data/decisions.jsonl";
const MAX_RESULTS = 10;

type Decision = {
  project: string;
  decision: string;
  reason: string;
  timestamp: string;
};

type ToolResult =
  | { ok: true; entries: Decision[] }
  | { ok: false; error: string };

const fail = (error: string): ToolResult => ({ ok: false, error });

export const decisionTools: OpenAI.ChatCompletionTool[] = [
  {
    type: "function",
    function: {
      name: "record_decision",
      description: "Record a coding decision and its reasoning in the local journal, only when the user asks to record it.",
      parameters: {
        type: "object",
        properties: {
          project: { type: "string", description: "Project or repository name" },
          decision: { type: "string", description: "What the user decided" },
          reason: { type: "string", description: "Why the user chose it" },
        },
        required: ["project", "decision", "reason"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "search_decisions",
      description: "Find up to ten recent decisions matching text in their project, decision or reason.",
      parameters: {
        type: "object",
        properties: { query: { type: "string" } },
        required: ["query"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "list_decisions",
      description: "List up to ten most recent decisions in the local journal.",
      parameters: { type: "object", properties: {}, additionalProperties: false },
    },
  },
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseText(value: unknown, max: number): string | undefined {
  if (typeof value !== "string") return;
  const trimmed = value.trim();
  if (trimmed.length > 0 && trimmed.length <= max) return trimmed;
}

function parseDecision(value: unknown): Omit<Decision, "timestamp"> | undefined {
  if (!isRecord(value)) return;
  const project = parseText(value.project, 120);
  const decision = parseText(value.decision, 500);
  const reason = parseText(value.reason, 2000);
  if (project && decision && reason) return { project, decision, reason };
}

function readDecisions(path: string): Decision[] {
  if (!existsSync(path)) return [];
  return readFileSync(path, "utf8").split("\n").filter((line) => line.trim()).map((line) => {
    const value: unknown = JSON.parse(line);
    const decision = parseDecision(value);
    if (!decision || !isRecord(value) || typeof value.timestamp !== "string"
      || !Number.isFinite(Date.parse(value.timestamp))) {
      throw new Error("Invalid decision entry");
    }
    return { ...decision, timestamp: value.timestamp };
  });
}

// The path is selected by the calling application, never by model arguments.
export function runDecisionTool(name: string, rawArgs: string, path = JOURNAL_PATH): ToolResult {
  let args: unknown;
  try {
    args = JSON.parse(rawArgs);
  } catch {
    return fail("Invalid JSON arguments");
  }
  if (!isRecord(args)) return fail("Arguments must be a JSON object");

  try {
    switch (name) {
      case "record_decision": {
        const decision = parseDecision(args);
        if (!decision || Object.keys(args).length !== 3) {
          return fail("project, decision and reason are required within their length limits");
        }
        readDecisions(path); // Do not append to an invalid journal.
        const entry = { ...decision, timestamp: new Date().toISOString() };
        appendJsonl(path, entry);
        return { ok: true, entries: [entry] };
      }
      case "search_decisions": {
        const query = parseText(args.query, 500)?.toLowerCase();
        if (!query || Object.keys(args).length !== 1) return fail("A non-empty query is required");
        const entries = readDecisions(path).filter((entry) =>
          [entry.project, entry.decision, entry.reason].some((field) => field.toLowerCase().includes(query)),
        );
        return { ok: true, entries: entries.reverse().slice(0, MAX_RESULTS) };
      }
      case "list_decisions": {
        if (Object.keys(args).length !== 0) return fail("No arguments expected");
        return { ok: true, entries: readDecisions(path).reverse().slice(0, MAX_RESULTS) };
      }
      default:
        return fail("Unknown decision journal tool");
    }
  } catch {
    return fail("Could not read or write the local decision journal; check the file");
  }
}
