import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, inArray, notInArray, asc } from "drizzle-orm";
import { ListProductsQueryParams, GetProductParams } from "@workspace/api-zod";

const router = Router();

const gameSlugs = new Set(["mobile_legends", "free_fire", "pubg", "genshin", "valorant", "honor_of_kings"]);
const removedSlugs = new Set(["token_listrik"]);

router.get("/categories", async (req, res) => {
  const products = await db.select().from(productsTable).orderBy(asc(productsTable.sortOrder));
  const categoryMap = new Map<string, { id: number; name: string; slug: string; icon: string; count: number }>();

  const categoryIcons: Record<string, string> = {
    game: "🎮",
    pulsa: "📱",
    ewallet: "💳",
    voucher: "🎟️",
  };

  let catId = 1;
  for (const p of products) {
    if (removedSlugs.has(p.categorySlug)) continue;

    const slug = gameSlugs.has(p.categorySlug) ? "game" : p.categorySlug;
    const name = gameSlugs.has(p.categorySlug) ? "Game" : p.category;

    if (!categoryMap.has(slug)) {
      categoryMap.set(slug, { id: catId++, name, slug, icon: categoryIcons[slug] || "🎮", count: 0 });
    }
    categoryMap.get(slug)!.count++;
  }

  res.json(
    Array.from(categoryMap.values()).map((c) => ({
      id: c.id, name: c.name, slug: c.slug, icon: c.icon, productCount: c.count,
    }))
  );
});

router.get("/", async (req, res) => {
  const parsed = ListProductsQueryParams.safeParse(req.query);
  const category = parsed.success ? parsed.data.category : undefined;

  const gameSlugsArr = Array.from(gameSlugs);
  const removedSlugsArr = Array.from(removedSlugs);

  let rows;
  if (category === "game") {
    rows = await db.select().from(productsTable).where(inArray(productsTable.categorySlug, gameSlugsArr)).orderBy(asc(productsTable.sortOrder));
  } else if (category) {
    rows = await db.select().from(productsTable).where(eq(productsTable.categorySlug, category)).orderBy(asc(productsTable.sortOrder));
  } else {
    rows = await db.select().from(productsTable).where(notInArray(productsTable.categorySlug, removedSlugsArr)).orderBy(asc(productsTable.sortOrder));
  }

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