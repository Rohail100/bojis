import { sqliteTable, text, integer, real, customType } from "drizzle-orm/sqlite-core";

const jsonStringArray = customType<{ data: string[] }>({
  dataType: () => "text",
  fromDriver: (value: unknown) => { try { return JSON.parse(value as string) as string[]; } catch { return []; } },
  toDriver: (value: string[]) => JSON.stringify(value),
});

export const products = sqliteTable("products", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  slug: text("slug").notNull().unique(),
  description: text("description").notNull().default(""),
  price: real("price").notNull(),
  category: text("category").notNull().default(""),
  brand: text("brand").notNull().default(""),
  imageKeys: jsonStringArray("image_keys").notNull().default([]),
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

export const productVariants = sqliteTable("product_variants", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  productId: integer("product_id").notNull(),
  name: text("name").notNull(),
  price: real("price").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  headline: text("headline").notNull().default(""),
  subheadline: text("subheadline").notNull().default(""),
  ctaText: text("cta_text").notNull().default("Shop Now"),
  ctaLink: text("cta_link").notNull().default("/products"),
  imageKey: text("image_key"),
  socialFacebook: text("social_facebook").default(""),
  socialInstagram: text("social_instagram").default(""),
  socialWhatsapp: text("social_whatsapp").default(""),
  socialWhatsappUk: text("social_whatsapp_uk").default(""),
  updatedAt: text("updated_at").notNull(),
});
