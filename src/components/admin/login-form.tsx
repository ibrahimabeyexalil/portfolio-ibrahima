"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { loginAdmin, type AdminLoginState } from "@/app/admin/actions";
import { adminLoginSchema } from "@/lib/validations/admin-auth";

const initialState: AdminLoginState = { error: null };

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    loginAdmin,
    initialState,
  );
  const [clientError, setClientError] = useState<string | null>(null);

  function validerAvantEnvoi(event: React.FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = adminLoginSchema.safeParse({
      email: formData.get("email"),
      password: formData.get("password"),
    });

    if (!parsed.success) {
      event.preventDefault();
      setClientError(parsed.error.issues[0]?.message ?? "Vérifiez le formulaire.");
      return;
    }

    setClientError(null);
  }

  return (
    <form action={formAction} onSubmit={validerAvantEnvoi} className="space-y-5">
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
          autoComplete="username"
          required
          className="h-11 w-full rounded-lg border border-bordure px-3 text-texte outline-none focus-visible:border-principale"
        />
      </div>

      <div>
        <label
          htmlFor="password"
          className="mb-2 block text-sm font-semibold text-texte"
        >
          Mot de passe
        </label>
        <input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11 w-full rounded-lg border border-bordure px-3 text-texte outline-none focus-visible:border-principale"
        />
        <div className="mt-2 text-right">
          <Link
            href="/admin/forgot-password"
            className="text-sm font-semibold text-principale underline-offset-4 hover:underline"
          >
            Mot de passe oublié ?
          </Link>
        </div>
      </div>

      {(clientError || state.error) && (
        <p className="text-sm text-erreur" role="alert">
          {clientError ?? state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
