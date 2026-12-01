import { prisma } from "@/lib/prisma";
import { getRequestInfo } from "@/lib/request-info";

type AuditInput = {
  userId?: string | null;
  actorEmail: string;
  module: string;
  action: string;
  entity?: string | null;
  entityId?: string | null;
  before?: unknown;
  after?: unknown;
};

export async function logAudit(input: AuditInput) {
  const { ip, userAgent } = await getRequestInfo();
  await prisma.auditLog.create({
    data: {
      userId: input.userId ?? null,
      actorEmail: input.actorEmail,
      module: input.module,
      action: input.action,
      entity: input.entity ?? null,
      entityId: input.entityId ?? null,
      before: input.before === undefined ? undefined : JSON.parse(JSON.stringify(input.before)),
      after: input.after === undefined ? undefined : JSON.parse(JSON.stringify(input.after)),
      ip,
      userAgent
    }
  });
}
