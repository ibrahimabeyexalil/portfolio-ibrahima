"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { createClient } from "@/lib/supabase/client";
import { adminPasswordResetRequestSchema } from "@/lib/validations/admin-auth";

type RequestStatus = "idle" | "pending" | "sent" | "error";

export default function ForgotPasswordForm() {
  const [status, setStatus] = useState<RequestStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);

  async function envoyerLien(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    const formData = new FormData(event.currentTarget);
    const parsed = adminPasswordResetRequestSchema.safeParse({
      email: formData.get("email"),
    });

    if (!parsed.success) {
      setStatus("error");
      setMessage(
        parsed.error.issues[0]?.message ?? "Saisissez une adresse e-mail valide.",
      );
      return;
    }

    setStatus("pending");

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.resetPasswordForEmail(
        parsed.data.email,
        {
          redirectTo: `${window.location.origin}/admin/reset-password`,
        },
      );

      if (error) {
        console.error("L’envoi du lien de réinitialisation a échoué.", error);
        setStatus("error");
        setMessage(
          "Le lien n’a pas pu être envoyé. Vérifiez la configuration et réessayez.",
        );
        return;
      }

      setStatus("sent");
      setMessage(
        "Si cette adresse correspond à un compte, un lien de réinitialisation vient d’être envoyé.",
      );
    } catch (error) {
      console.error("La demande de réinitialisation a échoué.", error);
      setStatus("error");
      setMessage("Le service est momentanément indisponible. Réessayez plus tard.");
    }
  }

  return (
    <form onSubmit={envoyerLien} className="space-y-5">
      <div>
        <label
          htmlFor="email"
          className="mb-2 block text-sm font-semibold text-texte"
        >
          Adresse e-mail
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          className="h-11 w-full rounded-lg border border-bordure px-3 text-texte outline-none focus-visible:border-principale"
        />
      </div>

      {message && (
        <p
          className={`text-sm ${status === "error" ? "text-erreur" : "text-succes"}`}
          role={status === "error" ? "alert" : "status"}
        >
          {message}
        </p>
      )}

      <button
        type="submit"
        disabled={status === "pending"}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
      >
        {status === "pending" ? "Envoi…" : "Envoyer le lien"}
      </button>

      <p className="text-center text-sm text-texte-secondaire">
        <Link
          href="/admin/login"
          className="font-semibold text-principale underline-offset-4 hover:underline"
        >
          Retour à la connexion
        </Link>
      </p>
    </form>
  );
}
