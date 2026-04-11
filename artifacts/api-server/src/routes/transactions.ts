import { Router } from "express";
import { db, transactionsTable, productsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateTransactionBody, GetTransactionParams } from "@workspace/api-zod";

const router = Router();

function generateOrderId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `TP-${ts}-${rand}`;
}

router.get("/stats", async (req, res) => {
  const transactions = await db.select().from(transactionsTable);
  const success = transactions.filter((t) => t.status === "success");
  const totalRevenue = success.reduce((sum, t) => sum + t.denominationPrice, 0);

  const countByProduct = new Map<string, number>();
  for (const t of transactions) {
    countByProduct.set(t.productName, (countByProduct.get(t.productName) || 0) + 1);
  }
  const popularProducts = Array.from(countByProduct.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([productName, count]) => ({ productName, count }));

  res.json({
    totalTransactions: transactions.length,
    successTransactions: success.length,
    totalRevenue,
    popularProducts,
  });
});

router.get("/", async (req, res) => {
  const rows = await db.select().from(transactionsTable).orderBy(desc(transactionsTable.createdAt));
  res.json(rows);
});

router.post("/", async (req, res) => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }

  const { productId, denominationId, targetId, targetServer, paymentMethod, customerEmail } = parsed.data;

  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) {
    res.status(404).json({ error: "Product not found" });
    return;
  }

  const denom = (product.denominations as any[]).find((d: any) => d.id === denominationId);
  if (!denom) {
    res.status(400).json({ error: "Invalid denomination" });
    return;
  }

  const [tx] = await db
    .insert(transactionsTable)
    .values({
      orderId: generateOrderId(),
      productId,
      productName: product.name,
      denominationLabel: denom.label,
      denominationPrice: denom.price,
      targetId,
      targetServer: targetServer ?? null,
      paymentMethod,
      customerEmail,
      status: "pending",
    })
    .returning();

  setTimeout(async () => {
    await db
      .update(transactionsTable)
      .set({ status: "processing", updatedAt: new Date() })
      .where(eq(transactionsTable.id, tx.id));
    setTimeout(async () => {
      await db
        .update(transactionsTable)
        .set({ status: "success", updatedAt: new Date() })
        .where(eq(transactionsTable.id, tx.id));
    }, 5000);
  }, 2000);

  res.status(201).json(tx);
});

router.get("/:id", async (req, res) => {
  const parsed = GetTransactionParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [tx] = await db.select().from(transactionsTable).where(eq(transactionsTable.id, parsed.data.id));
  if (!tx) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(tx);
});

export default router;
