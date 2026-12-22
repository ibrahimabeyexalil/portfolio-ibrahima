"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { portfolioProjectSeeds } from "@/lib/data/portfolio-projects";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { adminProjectSchema } from "@/lib/validations/admin-project";
import type { Database } from "@/types/database";

export type AdminProject =
  Database["public"]["Tables"]["projets"]["Row"];

export type ProjectActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string };

export async function importPortfolioProjects(): Promise<
  ProjectActionResult<AdminProject[]>
> {
  const supabase = await requireAdmin();
  const { data: existingProjects, error: existingError } = await supabase
    .from("projets")
    .select("slug");

  if (existingError) {
    console.error(
      "Impossible de vérifier les projets avant import.",
      existingError,
    );
    return {
      success: false,
      error: "Les projets existants n’ont pas pu être vérifiés.",
    };
  }

  if (!existingProjects) {
    console.error("La vérification des projets n’a renvoyé aucune liste.");
    return {
      success: false,
      error: "Les projets existants n’ont pas pu être vérifiés.",
    };
  }

  const existingSlugs = new Set(existingProjects.map((project) => project.slug));
  const projectsToImport = portfolioProjectSeeds
    .filter((project) => !existingSlugs.has(project.slug))
    .map((project) => ({
      ...project,
      description_longue: null,
      mon_role: null,
      annee: null,
      technologies: [],
      lien_demo: null,
      lien_code: null,
      publie: false,
    }));

  if (projectsToImport.length === 0) {
    return { success: true, data: [] };
  }

  const { data, error } = await supabase
    .from("projets")
    .insert(projectsToImport)
    .select("*");

  if (error) {
    console.error("Impossible d’importer les projets du portfolio.", error);
    return {
      success: false,
      error: "Les projets du portfolio n’ont pas pu être importés.",
    };
  }

  if (!data) {
    console.error("L’import des projets n’a renvoyé aucune liste.");
    return {
      success: false,
      error: "Les projets du portfolio n’ont pas pu être importés.",
    };
  }

  revalidatePath("/admin");
  return { success: true, data };
}

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function saveAdminProject(
  formData: FormData,
): Promise<ProjectActionResult<AdminProject>> {
  const supabase = await requireAdmin();
  const parsed = adminProjectSchema.safeParse({
    id: getFormValue(formData, "id"),
    titre: getFormValue(formData, "titre"),
    slug: getFormValue(formData, "slug"),
    description_courte: getFormValue(formData, "description_courte"),
    description_longue: getFormValue(formData, "description_longue"),
    mon_role: getFormValue(formData, "mon_role"),
    annee: getFormValue(formData, "annee"),
    categorie: getFormValue(formData, "categorie"),
    images: getFormValue(formData, "images"),
    technologies: getFormValue(formData, "technologies"),
    lien_demo: getFormValue(formData, "lien_demo"),
    lien_code: getFormValue(formData, "lien_code"),
    publie: formData.get("publie") === "on",
    ordre: getFormValue(formData, "ordre"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.issues[0]?.message ?? "Vérifiez les champs du projet.",
    };
  }

  const { id, ...projectInput } = parsed.data;
  const projectData = {
    ...projectInput,
    updated_at: new Date().toISOString(),
  };
  const result = id
    ? await supabase
        .from("projets")
        .update(projectData)
        .eq("id", id)
        .select("*")
        .single()
    : await supabase
        .from("projets")
        .insert(projectData)
        .select("*")
        .single();

  if (result.error) {
    console.error("Impossible d’enregistrer le projet.", result.error);
    return {
      success: false,
      error:
        result.error.code === "23505"
          ? "Ce slug est déjà utilisé par un autre projet."
          : "Le projet n’a pas pu être enregistré.",
    };
  }

  if (!result.data) {
    console.error("L’enregistrement du projet n’a renvoyé aucune donnée.");
    return {
      success: false,
      error: "Le projet n’a pas pu être enregistré.",
    };
  }

  revalidatePath("/admin");
  return { success: true, data: result.data };
}

export async function deleteAdminProject(
  projectId: string,
): Promise<ProjectActionResult<string>> {
  const parsedId = z.uuid().safeParse(projectId);

  if (!parsedId.success) {
    return { success: false, error: "L’identifiant du projet est invalide." };
  }

  const supabase = await requireAdmin();
  const { data, error } = await supabase
    .from("projets")
    .delete()
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Impossible de supprimer le projet.", error);
    return {
      success: false,
      error: "Le projet n’a pas pu être supprimé.",
    };
  }

  if (!data) {
    return { success: false, error: "Ce projet n’existe plus." };
  }

  revalidatePath("/admin");
  return { success: true, data: data.id };
}
