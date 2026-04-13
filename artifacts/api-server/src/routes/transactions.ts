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
  res.json({ totalTransactions: transactions.length, successTransactions: success.length, totalRevenue, popularProducts });
});

router.get("/", async (req, res) => {
  const rows = await db.select().from(transactionsTable).orderBy(desc(transactionsTable.createdAt));
  res.json(rows);
});

router.put("/admin/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const { status, customerEmail, targetId, targetServer } = req.body;
  const updateData: Record<string, unknown> = { updatedAt: new Date() };
  if (status !== undefined) updateData.status = status;
  if (customerEmail !== undefined) updateData.customerEmail = customerEmail;
  if (targetId !== undefined) updateData.targetId = targetId;
  if (targetServer !== undefined) updateData.targetServer = targetServer;
  const [updated] = await db.update(transactionsTable).set(updateData).where(eq(transactionsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

router.delete("/admin/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [deleted] = await db.delete(transactionsTable).where(eq(transactionsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ success: true });
});

router.post("/", async (req, res) => {
  const parsed = CreateTransactionBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid body", details: parsed.error.issues });
    return;
  }
  const { productId, denominationId, targetId, targetServer, paymentMethod, customerEmail } = parsed.data;
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, productId));
  if (!product) { res.status(404).json({ error: "Product not found" }); return; }
  const denom = (product.denominations as any[]).find((d: any) => d.id === denominationId);
  if (!denom) { res.status(400).json({ error: "Invalid denomination" }); return; }
  const [tx] = await db.insert(transactionsTable).values({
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
  }).returning();
  res.status(201).json(tx);
});

router.get("/:id", async (req, res) => {
  const parsed = GetTransactionParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) { res.status(400).json({ error: "Invalid id" }); return; }
  const [tx] = await db.select().from(transactionsTable).where(eq(transactionsTable.id, parsed.data.id));
  if (!tx) { res.status(404).json({ error: "Not found" }); return; }
  res.json(tx);
});

export default router;