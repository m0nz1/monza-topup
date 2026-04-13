import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const router = Router();

router.get("/products", async (req, res) => {
  const products = await db.select().from(productsTable).orderBy(asc(productsTable.sortOrder));
  res.json(products);
});

router.post("/products", async (req, res) => {
  const body = req.body;
  if (!body.name || !body.category || !body.categorySlug || !body.publisher) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }
  const allProducts = await db.select().from(productsTable);
  const maxOrder = allProducts.length > 0 ? Math.max(...allProducts.map(p => p.sortOrder)) : 0;

  const [product] = await db.insert(productsTable).values({
    name: body.name,
    category: body.category,
    categorySlug: body.categorySlug,
    description: body.description ?? "",
    imageUrl: body.imageUrl ?? "",
    publisher: body.publisher,
    isPopular: body.isPopular ?? false,
    isNew: body.isNew ?? false,
    denominations: body.denominations ?? [],
    sortOrder: maxOrder + 1,
  }).returning();
  res.status(201).json(product);
});

router.put("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const body = req.body;
  const updateData: Record<string, unknown> = {};
  if (body.name !== undefined) updateData.name = body.name;
  if (body.category !== undefined) updateData.category = body.category;
  if (body.categorySlug !== undefined) updateData.categorySlug = body.categorySlug;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.imageUrl !== undefined) updateData.imageUrl = body.imageUrl;
  if (body.publisher !== undefined) updateData.publisher = body.publisher;
  if (body.isPopular !== undefined) updateData.isPopular = body.isPopular;
  if (body.isNew !== undefined) updateData.isNew = body.isNew;
  if (body.denominations !== undefined) updateData.denominations = body.denominations;
  if (body.sortOrder !== undefined) updateData.sortOrder = body.sortOrder;

  const [updated] = await db.update(productsTable).set(updateData).where(eq(productsTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "Not found" }); return; }
  res.json(updated);
});

// Endpoint baru untuk reorder semua produk sekaligus
router.post("/products/reorder", async (req, res) => {
  const { ids } = req.body as { ids: number[] };
  if (!Array.isArray(ids)) { res.status(400).json({ error: "ids must be array" }); return; }
  await Promise.all(ids.map((id, index) =>
    db.update(productsTable).set({ sortOrder: index }).where(eq(productsTable.id, id))
  ));
  res.json({ success: true });
});

router.delete("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (isNaN(id)) { res.status(400).json({ error: "Invalid id" }); return; }
  const [deleted] = await db.delete(productsTable).where(eq(productsTable.id, id)).returning();
  if (!deleted) { res.status(404).json({ error: "Not found" }); return; }
  res.json({ success: true });
});

export default router;