"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { adminPasswordUpdateSchema } from "@/lib/validations/admin-auth";

type ResetStatus =
  | "checking"
  | "ready"
  | "pending"
  | "updated"
  | "invalid"
  | "error";

export default function ResetPasswordForm() {
  const [status, setStatus] = useState<ResetStatus>("checking");
  const [message, setMessage] = useState<string | null>(null);
  const [supabase, setSupabase] = useState<ReturnType<typeof createClient> | null>(
    null,
  );

  useEffect(() => {
    let active = true;

    async function verifierLien() {
      try {
        const client = createClient();
        const { data, error } = await client.auth.getSession();

        if (error) {
          console.error("La session de réinitialisation n’a pas pu être vérifiée.", error);
          if (active) {
            setStatus("error");
            setMessage("Impossible de vérifier le lien. Réessayez plus tard.");
          }
          return;
        }

        if (!data.session) {
          if (active) setStatus("invalid");
          return;
        }

        const { data: isAdmin, error: adminError } =
          await client.rpc("is_admin");

        if (adminError) {
          console.error(
            "Les droits administrateur n’ont pas pu être vérifiés.",
            adminError,
          );
          if (active) {
            setStatus("error");
            setMessage("Impossible de vérifier les droits de ce compte.");
          }
          return;
        }

        if (isAdmin !== true) {
          if (active) setStatus("invalid");
          return;
        }

        if (active) {
          setSupabase(client);
          setStatus("ready");
        }
      } catch (error) {
        console.error("La vérification du lien de réinitialisation a échoué.", error);
        if (active) {
          setStatus("error");
          setMessage("Le service est momentanément indisponible. Réessayez plus tard.");
        }
      }
    }

    void verifierLien();
    return () => {
      active = false;
    };
  }, []);

  async function modifierMotDePasse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const parsed = adminPasswordUpdateSchema.safeParse({
      password: formData.get("password"),
      confirmation: formData.get("confirmation"),
    });

    if (!parsed.success) {
      setMessage(
        parsed.error.issues[0]?.message ?? "Vérifiez le nouveau mot de passe.",
      );
      return;
    }

    if (!supabase) {
      setStatus("invalid");
      return;
    }

    setStatus("pending");

    try {
      const { error } = await supabase.auth.updateUser({
        password: parsed.data.password,
      });

      if (error) {
        console.error("La modification du mot de passe a échoué.", error);
        setStatus("error");
        setMessage(
          "Le mot de passe n’a pas pu être modifié. Le lien a peut-être expiré.",
        );
        return;
      }

      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) {
        console.error(
          "La fermeture de la session après réinitialisation a échoué.",
          signOutError,
        );
      }

      setStatus("updated");
    } catch (error) {
      console.error("La modification du mot de passe a échoué.", error);
      setStatus("error");
      setMessage("Le mot de passe n’a pas pu être modifié. Réessayez plus tard.");
    }
  }

  if (status === "checking") {
    return (
      <p className="text-sm text-texte-secondaire" role="status">
        Vérification du lien…
      </p>
    );
  }

  if (status === "invalid") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-erreur" role="alert">
          Ce lien est invalide ou a expiré. Demandez-en un nouveau.
        </p>
        <Link
          href="/admin/forgot-password"
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white hover:bg-principale-survol"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  if (status === "updated") {
    return (
      <div className="space-y-4">
        <p className="text-sm text-succes" role="status">
          Votre mot de passe a été modifié.
        </p>
        <Link
          href="/admin/login"
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white hover:bg-principale-survol"
        >
          Retour à la connexion
        </Link>
      </div>
    );
  }

  if (status === "error" && !supabase) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-erreur" role="alert">
          {message}
        </p>
        <Link
          href="/admin/forgot-password"
          className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white hover:bg-principale-survol"
        >
          Demander un nouveau lien
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={modifierMotDePasse} className="space-y-5">
      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-texte"
        >
          Nouveau mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="h-11 w-full rounded-lg border border-bordure px-3 text-texte outline-none focus-visible:border-principale"
        />
      </div>

      <div>
        <label
          htmlFor="confirmation"
          className="mb-2 block text-sm font-semibold text-texte"
        >
          Confirmer le mot de passe
        </label>
        <input
          id="confirmation"
          name="confirmation"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
          className="h-11 w-full rounded-lg border border-bordure px-3 text-texte outline-none focus-visible:border-principale"
        />
      </div>

      {message && (
        <p className="text-sm text-erreur" role="alert">
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "pending"}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "pending" ? "Modification…" : "Modifier le mot de passe"}
      </button>
    </form>
  );
}
