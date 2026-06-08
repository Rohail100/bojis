"use server";

import { eq } from "drizzle-orm";
import { settings } from "@/db/schema";
import { getDb } from "@/db/index";
import { withAdmin } from "@/lib/admin";
import { revalidatePath } from "next/cache";

export async function getBannerSettings() {
  const db = getDb();
  const row = await db.select().from(settings).where(eq(settings.id, 1)).get();
  return row ?? null;
}

export async function updateBannerSettings(formData: FormData) {
  await withAdmin();

  const headline = String(formData.get("headline") ?? "");
  const subheadline = String(formData.get("subheadline") ?? "");
  const ctaText = String(formData.get("ctaText") ?? "Shop Now");
  const ctaLink = String(formData.get("ctaLink") ?? "/products");
  const imageKey = String(formData.get("imageKey") ?? "");
  const socialFacebook = String(formData.get("socialFacebook") ?? "");
  const socialInstagram = String(formData.get("socialInstagram") ?? "");
  const socialWhatsapp = String(formData.get("socialWhatsapp") ?? "");
  const socialWhatsappUk = String(formData.get("socialWhatsappUk") ?? "");

  const db = getDb();
  const now = new Date().toISOString();

  db.insert(settings)
    .values({
      id: 1,
      headline,
      subheadline,
      ctaText,
      ctaLink,
      imageKey: imageKey || null,
      socialFacebook,
      socialInstagram,
      socialWhatsapp,
      socialWhatsappUk,
      updatedAt: now,
    })
    .onConflictDoUpdate({
      target: settings.id,
      set: {
        headline,
        subheadline,
        ctaText,
        ctaLink,
        imageKey: imageKey || null,
        socialFacebook,
        socialInstagram,
        socialWhatsapp,
        socialWhatsappUk,
        updatedAt: now,
      },
    })
    .run();

  revalidatePath("/");
}
