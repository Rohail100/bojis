import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  price: real("price").notNull(),
  category: text("category").notNull().default(""),
  imageKey: text("image_key").notNull().default(""),
  featured: integer("featured").notNull().default(0),
  active: integer("active").notNull().default(1),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});

export const categories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  priority: integer("priority").notNull().default(0),
  active: integer("active").notNull().default(1),
  imageKey: text("image_key"),
  createdAt: text("created_at").notNull(),
  updatedAt: text("updated_at").notNull(),
});
