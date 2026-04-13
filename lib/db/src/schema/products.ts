import { pgTable, text, serial, integer, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const denominationsSchema = z.array(z.object({
  id: z.number(),
  label: z.string(),
  amount: z.number(),
  price: z.number(),
  bonus: z.string().nullable().optional(),
}));

export const productsTable = pgTable("products", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(),
  categorySlug: text("category_slug").notNull(),
  description: text("description").notNull(),
  imageUrl: text("image_url").notNull(),
  publisher: text("publisher").notNull(),
  denominations: jsonb("denominations").notNull().$type<z.infer<typeof denominationsSchema>>(),
  isPopular: boolean("is_popular").notNull().default(false),
  isNew: boolean("is_new").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const insertProductSchema = createInsertSchema(productsTable).omit({ id: true });
export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof productsTable.$inferSelect;