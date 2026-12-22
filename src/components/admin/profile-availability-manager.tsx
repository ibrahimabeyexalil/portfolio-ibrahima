"use client";

import { useState } from "react";
import {
  saveAvailabilityStatus,
  type AvailabilityStatus,
} from "@/app/admin/profile-actions";

type ProfileAvailabilityManagerProps = {
  initialStatus: AvailabilityStatus;
  initialPublished: boolean;
  loadError: string | null;
};

const statusLabels: Record<AvailabilityStatus, string> = {
  "": "Ne pas afficher de badge",
  en_poste: "En poste",
  en_stage: "En stage",
  disponible: "Disponible",
  freelance: "Disponible en freelance",
};

const selectClassName =
  "mt-1 h-11 w-full rounded-lg border border-bordure bg-fond px-3 text-texte outline-none focus-visible:border-principale";

export default function ProfileAvailabilityManager({
  initialStatus,
  initialPublished,
  loadError,
}: ProfileAvailabilityManagerProps) {
  const [status, setStatus] = useState<AvailabilityStatus>(initialStatus);
  const [published, setPublished] = useState(initialPublished);
  const [selection, setSelection] = useState<AvailabilityStatus>(initialStatus);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function saveStatus() {
    setPending(true);
    setError(null);
    setNotice(null);

    try {
      const result = await saveAvailabilityStatus(selection);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setStatus(result.status);
      setPublished(result.status !== "");
      setSelection(result.status);
      setNotice(
        result.status
          ? `Le badge « ${statusLabels[result.status]} » est affiché sur le site public.`
          : "Le badge de disponibilité est masqué.",
      );
    } catch (saveError) {
      console.error("La mise à jour du profil a échoué.", saveError);
      setError("Le statut du profil n’a pas pu être enregistré.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="mt-8 rounded-xl border border-bordure bg-fond p-5 sm:p-7">
      <h2 className="font-titre text-xl font-bold text-texte">
        Badge de disponibilité
      </h2>
      <p className="mt-2 text-sm text-texte-secondaire">
        Ce badge s’affiche sur la photo de l’accueil public.
      </p>

      {loadError && (
        <p
          className="mt-5 rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {loadError}
        </p>
      )}
      {notice && (
        <p className="mt-5 text-sm text-succes" role="status">
          {notice}
        </p>
      )}
      {error && (
        <p
          className="mt-5 rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="mt-5 flex flex-wrap items-end gap-4">
        <label className="block min-w-64 flex-1 text-sm font-semibold text-texte">
          Statut
          <select
            className={selectClassName}
            value={selection}
            onChange={(event) =>
              setSelection(event.target.value as AvailabilityStatus)
            }
            disabled={Boolean(loadError || pending)}
          >
            {Object.entries(statusLabels).map(([value, label]) => (
              <option key={value || "none"} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={saveStatus}
          disabled={Boolean(
            loadError ||
              pending ||
              (selection === status && published === (selection !== "")),
          )}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
        >
          {pending ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </section>
  );
}

