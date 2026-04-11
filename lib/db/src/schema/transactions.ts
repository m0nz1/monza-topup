import { pgTable, text, serial, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionsTable = pgTable("transactions", {
  id: serial("id").primaryKey(),
  orderId: text("order_id").notNull().unique(),
  productId: integer("product_id").notNull(),
  productName: text("product_name").notNull(),
  denominationLabel: text("denomination_label").notNull(),
  denominationPrice: integer("denomination_price").notNull(),
  targetId: text("target_id").notNull(),
  targetServer: text("target_server"),
  paymentMethod: text("payment_method").notNull(),
  customerEmail: text("customer_email").notNull(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
