"use server";

import { redirect } from "next/navigation";
import { adminLoginSchema } from "@/lib/validations/admin-auth";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/admin-auth";

export type AdminLoginState = {
  error: string | null;
};

export async function loginAdmin(
  _previousState: AdminLoginState,
  formData: FormData,
): Promise<AdminLoginState> {
  const parsed = adminLoginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: "Vérifiez l’adresse e-mail et le mot de passe saisis." };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.signInWithPassword(parsed.data);

    if (error) {
      console.error("Échec de la connexion administrateur.", error);
      return {
        error:
          process.env.NODE_ENV === "development"
            ? `Diagnostic local : Supabase a refusé la connexion (${error.code ?? error.name}).`
            : "Identifiants invalides ou compte non autorisé.",
      };
    }

    const { data: isAdmin, error: adminError } =
      await supabase.rpc("is_admin");

    if (adminError) {
      console.error("Impossible de vérifier les droits administrateur.", adminError);
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error("La fermeture de la session a échoué.", signOutError);
      }
      return {
        error:
          process.env.NODE_ENV === "development"
            ? `Diagnostic local : Supabase n’a pas pu vérifier les droits (${adminError.code ?? adminError.name}).`
            : "Les droits de ce compte n’ont pas pu être vérifiés.",
      };
    }

    if (isAdmin !== true) {
      console.error(
        "La session Auth est valide, mais le compte n’est pas autorisé dans admin_users.",
      );
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error("La fermeture de la session non autorisée a échoué.", signOutError);
      }
      return {
        error:
          process.env.NODE_ENV === "development"
            ? "Diagnostic local : la connexion Supabase réussit, mais is_admin() retourne false. Le compte n’est pas reconnu comme administrateur."
            : "Identifiants invalides ou compte non autorisé.",
      };
    }
  } catch (error) {
    console.error("La connexion administrateur a échoué.", error);
    return { error: "La connexion est momentanément indisponible." };
  }

  redirect("/admin");
}

export async function logoutAdmin() {
  const supabase = await requireAdmin();
  const { error } = await supabase.auth.signOut();

  if (error) {
    console.error("La déconnexion administrateur a échoué.", error);
    throw new Error("La déconnexion n’a pas pu être effectuée.");
  }

  redirect("/admin/login");
}
