import { db, productsTable } from "@workspace/db";
import { eq, asc } from "drizzle-orm";

const products = await db.select().from(productsTable).orderBy(asc(productsTable.id));
for (let i = 0; i < products.length; i++) {
  await db.update(productsTable).set({ sortOrder: i }).where(eq(productsTable.id, products[i].id));
}
console.log("Done:", products.length, "products updated");
process.exit(0);