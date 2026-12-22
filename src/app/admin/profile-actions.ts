"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin-auth";

const availabilitySchema = z.union([
  z.literal(""),
  z.enum(["en_poste", "en_stage", "disponible", "freelance"]),
]);

export type AvailabilityStatus = z.infer<typeof availabilitySchema>;

export type AvailabilityActionResult =
  | { success: true; status: AvailabilityStatus }
  | { success: false; error: string };

export async function saveAvailabilityStatus(
  status: string,
): Promise<AvailabilityActionResult> {
  const parsedStatus = availabilitySchema.safeParse(status);

  if (!parsedStatus.success) {
    return {
      success: false,
      error: "Le statut de disponibilité sélectionné est invalide.",
    };
  }

  const supabase = await requireAdmin();
  const { error } = await supabase.from("apparence").upsert(
    {
      cle: "availability_status",
      valeur: parsedStatus.data,
      publie: parsedStatus.data !== "",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "cle" },
  );

  if (error) {
    console.error("Impossible d’enregistrer le statut du profil.", error);
    return {
      success: false,
      error: "Le statut du profil n’a pas pu être enregistré.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, status: parsedStatus.data };
}

