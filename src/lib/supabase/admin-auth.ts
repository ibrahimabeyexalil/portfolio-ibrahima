import "server-only";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function requireAdmin() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();

  if (error) {
    console.error("Impossible de vérifier la session administrateur.", error);
    throw new Error("La session administrateur n’a pas pu être vérifiée.");
  }

  if (!data?.claims) {
    redirect("/admin/login");
  }

  const { data: isAdmin, error: adminError } =
    await supabase.rpc("is_admin");

  if (adminError) {
    console.error("Impossible de vérifier les droits administrateur.", adminError);
    throw new Error("Les droits administrateur n’ont pas pu être vérifiés.");
  }

  if (isAdmin !== true) {
    redirect("/admin/login");
  }

  return supabase;
}
