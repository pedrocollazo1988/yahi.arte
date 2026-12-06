import "server-only";

import type { CustomerAccount } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export async function ensureCustomerForAccount(account: CustomerAccount) {
  if (account.customerId) {
    const linked = await prisma.customer.findUnique({ where: { id: account.customerId } });
    if (linked) return linked;
  }

  const existing = await prisma.customer.findFirst({
    where: { email: { equals: account.email, mode: "insensitive" }, deletedAt: null },
    orderBy: { createdAt: "asc" }
  });
  const customer = existing ?? await prisma.customer.create({
    data: {
      name: account.name?.trim() || account.email.split("@")[0],
      email: account.email,
      phone: account.phone ?? "",
      source: "account"
    }
  });

  await prisma.customerAccount.update({
    where: { id: account.id },
    data: { customerId: customer.id }
  });
  return customer;
}
