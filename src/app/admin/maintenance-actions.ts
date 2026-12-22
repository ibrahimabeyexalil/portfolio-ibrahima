"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export type MaintenanceActionResult =
  | { success: true; enabled: boolean }
  | { success: false; error: string };

export async function setMaintenanceMode(
  enabled: boolean,
): Promise<MaintenanceActionResult> {
  if (typeof enabled !== "boolean") {
    return { success: false, error: "Le statut de maintenance est invalide." };
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.from("apparence").upsert(
    {
      cle: "maintenance_mode",
      valeur: String(enabled),
      publie: enabled,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "cle" },
  );

  if (error) {
    console.error("Impossible de modifier le mode maintenance.", error);
    return {
      success: false,
      error: "Le mode maintenance n’a pas pu être modifié.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, enabled };
}
