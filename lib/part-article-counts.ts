import type { Prisma } from "@prisma/client";

export async function syncPartArticleCount(
  transaction: Prisma.TransactionClient,
  partId: string,
) {
  const count = await transaction.article.count({ where: { partId } });
  await transaction.part.update({
    where: { id: partId },
    data: { articles: count },
  });
  return count;
}
