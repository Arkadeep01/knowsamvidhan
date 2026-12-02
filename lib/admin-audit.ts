import { createHash } from "node:crypto";
import type { Prisma } from "@prisma/client";
import type { SessionPayload } from "@/lib/auth";

function stableSerialize(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stableSerialize).join(",")}]`;
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .sort(([left], [right]) => left.localeCompare(right));
    return `{${entries.map(([key, item]) => `${JSON.stringify(key)}:${stableSerialize(item)}`).join(",")}}`;
  }
  return JSON.stringify(value) ?? "undefined";
}

export async function recordAdminAudit(
  transaction: Prisma.TransactionClient,
  input: {
    actor: SessionPayload;
    action: string;
    entityType: string;
    entityId: string;
    entityLabel: string;
    changedFields?: string[];
    idempotencyPayload?: unknown;
  },
) {
  const fingerprint = stableSerialize(input.idempotencyPayload ?? {});
  const eventKey = createHash("sha256")
    .update(
      [
        input.actor.id,
        input.action,
        input.entityType,
        input.entityId,
        fingerprint,
      ].join(":"),
    )
    .digest("hex");

  return transaction.auditLog.upsert({
    where: { eventKey },
    update: {},
    create: {
      eventKey,
      actorId: input.actor.id,
      actorEmail: input.actor.email,
      actorRole: input.actor.role,
      action: input.action,
      description: `${input.action.replaceAll("_", " ").toLowerCase()} ${input.entityType.toLowerCase()}`,
      scope: "CONTENT",
      severity: "INFO",
      entityType: input.entityType,
      entityId: input.entityId,
      entityLabel: input.entityLabel,
      metadata: JSON.stringify({ changedFields: input.changedFields ?? [] }),
    },
  });
}
