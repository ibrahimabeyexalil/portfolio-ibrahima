"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import type { Database } from "@/types/database";

type AdminMessage = Database["public"]["Tables"]["messages"]["Row"];

type MessageActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function setAdminMessageReadStatus(
  messageId: string,
  lu: boolean,
): Promise<MessageActionResult<AdminMessage>> {
  const parsedId = z.uuid().safeParse(messageId);
  if (!parsedId.success || typeof lu !== "boolean") {
    return { success: false, error: "Les informations du message sont invalides." };
  }

  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("messages")
    .update({ lu })
    .eq("id", parsedId.data)
    .select("*")
    .single();

  if (error) {
    console.error("Impossible de mettre à jour le statut du message.", error);
    return { success: false, error: "Le statut du message n’a pas pu être modifié." };
  }

  revalidatePath("/admin");
  return { success: true, data };
}

export async function deleteAdminMessage(
  messageId: string,
): Promise<MessageActionResult<string>> {
  const parsedId = z.uuid().safeParse(messageId);
  if (!parsedId.success) {
    return { success: false, error: "L’identifiant du message est invalide." };
  }

  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("messages")
    .delete()
    .eq("id", parsedId.data)
    .select("id")
    .single();

  if (error) {
    console.error("Impossible de supprimer le message.", error);
    return { success: false, error: "Le message n’a pas pu être supprimé." };
  }

  revalidatePath("/admin");
  return { success: true, data: data.id };
}
