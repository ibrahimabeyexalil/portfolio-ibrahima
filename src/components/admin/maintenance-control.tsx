"use client";

import { useState } from "react";
import { setMaintenanceMode } from "@/app/admin/maintenance-actions";

type MaintenanceControlProps = {
  enabled: boolean;
  loadError: string | null;
};

export default function MaintenanceControl({
  enabled: initialEnabled,
  loadError,
}: MaintenanceControlProps) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function toggleMaintenance() {
    setPending(true);
    setError(null);
    setNotice(null);

    try {
      const result = await setMaintenanceMode(!enabled);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setEnabled(result.enabled);
      setNotice(
        result.enabled
          ? "Le site public affiche maintenant la page de maintenance."
          : "Le site public est de nouveau accessible.",
      );
    } catch (actionError) {
      console.error("La modification du mode maintenance a échoué.", actionError);
      setError("Le mode maintenance n’a pas pu être modifié.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="flex flex-col gap-4 rounded-xl border border-bordure bg-fond p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
      <div>
        <h2 className="font-titre text-lg font-bold text-texte">
          Mode maintenance
        </h2>
        <p className="mt-1 text-sm text-texte-secondaire">
          {loadError
            ? "L’état du mode maintenance n’a pas pu être chargé."
            : enabled
              ? "Le site public est en maintenance. L’administration reste accessible."
              : "Le site public est accessible."}
        </p>
        {notice && (
          <p className="mt-2 text-sm text-succes" role="status">
            {notice}
          </p>
        )}
        {(error || loadError) && (
          <p className="mt-2 text-sm text-erreur" role="alert">
            {error ?? loadError}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={toggleMaintenance}
        disabled={pending || Boolean(loadError)}
        aria-pressed={enabled}
        className="inline-flex h-11 shrink-0 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? "Mise à jour…"
          : enabled
            ? "Désactiver la maintenance"
            : "Activer la maintenance"}
      </button>
    </section>
  );
}
