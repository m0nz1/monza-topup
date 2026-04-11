import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { ListProductsQueryParams, GetProductParams } from "@workspace/api-zod";

const router = Router();

router.get("/categories", async (req, res) => {
  const products = await db.select().from(productsTable);
  const categoryMap = new Map<string, { id: number; name: string; slug: string; icon: string; count: number }>();

  const categoryIcons: Record<string, string> = {
    mobile_legends: "⚔️",
    free_fire: "🔥",
    pubg: "🎯",
    genshin: "✨",
    valorant: "🎮",
    honor_of_kings: "👑",
    pulsa: "📱",
    token_listrik: "⚡",
    ewallet: "💳",
    voucher: "🎟️",
  };

  let catId = 1;
  for (const p of products) {
    if (!categoryMap.has(p.categorySlug)) {
      categoryMap.set(p.categorySlug, {
        id: catId++,
        name: p.category,
        slug: p.categorySlug,
        icon: categoryIcons[p.categorySlug] || "🎮",
        count: 0,
      });
    }
    const cat = categoryMap.get(p.categorySlug)!;
    cat.count++;
  }

  res.json(
    Array.from(categoryMap.values()).map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      productCount: c.count,
    }))
  );
});

router.get("/", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const category = parsed.success ? parsed.data.category : undefined;

  let query = db.select().from(productsTable);
  const rows = await (category
    ? db.select().from(productsTable).where(eq(productsTable.categorySlug, category))
    : db.select().from(productsTable));

  res.json(rows);
});

router.get("/:id", async (req, res) => {
  const parsed = GetProductParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }
  const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parsed.data.id));
  if (!product) {
    res.status(404).json({ error: "Not found" });
    return;
  }
  res.json(product);
});

export default router;
