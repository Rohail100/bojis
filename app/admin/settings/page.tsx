import { eq } from "drizzle-orm";
import { withAdmin } from "@/lib/admin";
import { getDb } from "@/db/index";
import { settings } from "@/db/schema";
import SettingsForm from "@/components/admin/settings-form";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function AdminSettings() {
  await withAdmin();

  const db = getDb();
  const row = await db.select().from(settings).where(eq(settings.id, 1)).get();

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-200 via-sky-100 to-rose-100 dark:from-gray-950 dark:via-teal-950 dark:to-gray-950">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link
              href="/admin"
              className="text-sm text-gray-600 dark:text-gray-400 hover:text-teal-600 dark:hover:text-teal-400"
            >
              &larr; Dashboard
            </Link>
            <h1 className="text-3xl font-bold mt-2 text-gray-900 dark:text-white">Site Settings</h1>
          </div>
        </div>
        <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4 text-gray-900 dark:text-white">Hero Banner</h2>
          <SettingsForm initialData={row ? JSON.parse(JSON.stringify(row)) : undefined} />
        </div>
      </div>
    </div>
  );
}
