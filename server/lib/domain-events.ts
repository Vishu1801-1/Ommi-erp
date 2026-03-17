import { domainEvents, exceptionCases, traceabilityLinks, type InsertDomainEvent, type InsertExceptionCase, type InsertTraceabilityLink } from "@shared/schema";
import { db } from "../db";

function isUndefinedTableError(error: unknown): boolean {
  const message = error instanceof Error ? error.message : String(error);
  return (
    message.includes("does not exist") ||
    message.includes("relation") ||
    message.includes("no such table")
  );
}

async function safelyPersist(label: string, runner: () => Promise<void>) {
  try {
    await runner();
  } catch (error) {
    if (!isUndefinedTableError(error)) {
      console.error(`[Domain events] Failed to persist ${label}:`, error);
    }
  }
}

export async function recordDomainEvent(input: InsertDomainEvent): Promise<void> {
  await safelyPersist("domain event", async () => {
    await db.insert(domainEvents).values(input);
  });
}

export async function recordTraceabilityLink(input: InsertTraceabilityLink): Promise<void> {
  await safelyPersist("traceability link", async () => {
    await db.insert(traceabilityLinks).values(input);
  });
}

export async function recordExceptionCase(input: InsertExceptionCase): Promise<void> {
  await safelyPersist("exception case", async () => {
    await db.insert(exceptionCases).values(input);
  });
}
