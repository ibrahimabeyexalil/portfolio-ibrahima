"use client";

import { useActionState } from "react";
import { sendContactMessage } from "@/app/contact-actions";
import {
  initialContactFormState,
} from "@/lib/validations/contact-message";

const fieldClassName =
  "mt-1 h-11 w-full rounded-lg border border-bordure bg-white px-3 text-texte outline-none focus-visible:border-principale";

export default function ContactForm() {
  const [state, formAction, pending] = useActionState(
    sendContactMessage,
    initialContactFormState,
  );

  return (
    <form
      action={formAction}
      className="relative space-y-4 rounded-xl bg-white p-5 text-texte sm:p-6"
    >
      <div>
        <label htmlFor="contact-nom" className="block text-sm font-semibold">
          Votre nom
        </label>
        <input
          id="contact-nom"
          name="nom"
          type="text"
          autoComplete="name"
          minLength={2}
          maxLength={100}
          required
          className={fieldClassName}
        />
      </div>

      <div>
        <label htmlFor="contact-email" className="block text-sm font-semibold">
          Adresse e-mail
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          autoComplete="email"
          maxLength={254}
          required
          className={fieldClassName}
        />
      </div>

      <div>
        <label htmlFor="contact-sujet" className="block text-sm font-semibold">
          Sujet
        </label>
        <input
          id="contact-sujet"
          name="sujet"
          type="text"
          minLength={2}
          maxLength={150}
          required
          className={fieldClassName}
        />
      </div>

      <div>
        <label htmlFor="contact-contenu" className="block text-sm font-semibold">
          Votre message
        </label>
        <textarea
          id="contact-contenu"
          name="contenu"
          minLength={10}
          maxLength={5000}
          rows={5}
          required
          className="mt-1 w-full resize-y rounded-lg border border-bordure bg-white px-3 py-2 text-texte outline-none focus-visible:border-principale"
        />
      </div>

      <div
        aria-hidden="true"
        className="absolute -left-[10000px] top-auto h-px w-px overflow-hidden"
      >
        <label htmlFor="contact-website">Ne pas remplir ce champ</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
        />
      </div>

      {state.message && (
        <p
          className={`text-sm ${
            state.status === "success" ? "text-succes" : "text-erreur"
          }`}
          role={state.status === "success" ? "status" : "alert"}
        >
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="inline-flex h-11 w-full items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
      >
        {pending ? "Envoi en cours…" : "Envoyer le message"}
      </button>
      <p className="text-xs text-texte-secondaire">
        Votre message et votre adresse e-mail seront enregistrés dans
        l’administration pour traiter votre demande.
      </p>
    </form>
  );
}
