import { getAdminSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function getActiveAdminSession() {
  const session = await getAdminSession();
  if (!session) return null;

  const user = await prisma.user.findUnique({
    where: { id: session.id },
    select: { role: true, status: true, isDeleted: true },
  });

  if (!user || user.isDeleted || user.status !== "ACTIVE" || user.role !== "ADMIN") {
    return null;
  }

  return session;
}
