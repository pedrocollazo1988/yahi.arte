import "server-only";
import { prisma } from "@/lib/prisma";

/** Aviso en la campana del panel para propietaria, administración y el rol indicado. */
export async function notifyStaff(input: { title: string; body?: string; href?: string; type: string; roles?: string[] }) {
  try {
    const roles = ["OWNER", "ADMIN", ...(input.roles ?? [])];
    const users = await prisma.user.findMany({ where: { status: "ACTIVE", role: { key: { in: roles } } }, select: { id: true } });
    if (users.length === 0) return;
    await prisma.notification.createMany({ data: users.map((user) => ({ userId: user.id, type: input.type, title: input.title, body: input.body ?? null, href: input.href ?? null })) });
  } catch (error) {
    console.error("[notify-staff]", error);
  }
}
