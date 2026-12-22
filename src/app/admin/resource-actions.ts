"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { adminResourceSchema } from "@/lib/validations/admin-resource";
import type { Database } from "@/types/database";

export type AdminResource =
  Database["public"]["Tables"]["ressources_externes"]["Row"];

export type ResourceActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveAdminResource(
  formData: FormData,
): Promise<ResourceActionResult<AdminResource>> {
  const supabase = await requireAdmin();
  const parsed = adminResourceSchema.safeParse({
    id: getFormValue(formData, "id"),
    titre: getFormValue(formData, "titre"),
    url: getFormValue(formData, "url"),
    plateforme: getFormValue(formData, "plateforme"),
    module: getFormValue(formData, "module"),
    thematique: getFormValue(formData, "thematique"),
    competence: getFormValue(formData, "competence"),
    description: getFormValue(formData, "description"),
    publie: false,
    ordre: getFormValue(formData, "ordre"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "Vérifiez les champs de la ressource.",
    };
  }

  const { id, ...resourceInput } = parsed.data;
  const resourceData = {
    ...resourceInput,
    updated_at: new Date().toISOString(),
  };
  const result = id
    ? await supabase
        .from("ressources_externes")
        .update(resourceData)
        .eq("id", id)
        .select("*")
        .single()
    : await supabase
        .from("ressources_externes")
        .insert(resourceData)
        .select("*")
        .single();

  if (result.error) {
    console.error("Impossible d’enregistrer la ressource.", result.error);
    return {
      success: false,
      error: "La ressource n’a pas pu être enregistrée.",
    };
  }

  if (!result.data) {
    console.error("L’enregistrement de la ressource n’a renvoyé aucune donnée.");
    return {
      success: false,
      error: "La ressource n’a pas pu être enregistrée.",
    };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, data: result.data };
}

export async function deleteAdminResource(
  resourceId: string,
): Promise<ResourceActionResult<string>> {
  const parsedId = z.uuid().safeParse(resourceId);

  if (!parsedId.success) {
    return { success: false, error: "L’identifiant de la ressource est invalide." };
  }

  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("ressources_externes")
    .delete()
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Impossible de supprimer la ressource.", error);
    return {
      success: false,
      error: "La ressource n’a pas pu être supprimée.",
    };
  }

  if (!data) {
    return { success: false, error: "Cette ressource n’existe plus." };
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, data: data.id };
}

