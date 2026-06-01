import { cache } from "react";
import { eq } from "drizzle-orm";
import { settings } from "@/db/schema";
import { getDbAsync } from "@/db/index";

export const getBannerSettings = cache(async () => {
  const db = await getDbAsync();
  return db.select().from(settings).where(eq(settings.id, 1)).get();
});
