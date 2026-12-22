"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import {
  deleteAdminCertification,
  saveAdminCertification,
  type AdminCertification,
} from "@/app/admin/certification-actions";

const inputClassName =
  "mt-1 h-11 w-full rounded-lg border border-bordure bg-fond px-3 text-texte outline-none focus-visible:border-principale";
const textareaClassName =
  "mt-1 min-h-28 w-full rounded-lg border border-bordure bg-fond px-3 py-2 text-texte outline-none focus-visible:border-principale";

type CertificationsManagerProps = {
  certifications: AdminCertification[];
  setCertifications: Dispatch<SetStateAction<AdminCertification[]>>;
  loadError: string | null;
};

export default function CertificationsManager({
  certifications,
  setCertifications,
  loadError,
}: CertificationsManagerProps) {
  const [editingCertification, setEditingCertification] =
    useState<AdminCertification | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function handleSaved(certification: AdminCertification, saveWarning?: string) {
    setCertifications((currentCertifications) => {
      const exists = currentCertifications.some(
        (item) => item.id === certification.id,
      );
      const updatedCertifications = exists
        ? currentCertifications.map((item) =>
            item.id === certification.id ? certification : item,
          )
        : [...currentCertifications, certification];

      return updatedCertifications.sort(
        (first, second) =>
          first.ordre - second.ordre ||
          first.titre.localeCompare(second.titre, "fr"),
      );
    });
    setEditorOpen(false);
    setEditingCertification(null);
    setError(null);
    setWarning(saveWarning ?? null);
    setNotice("La certification a été enregistrée.");
  }

  async function handleDelete(certification: AdminCertification) {
    if (
      !window.confirm(
        `Supprimer la certification « ${certification.titre} » et son fichier ? Cette action est définitive.`,
      )
    ) {
      return;
    }

    setPendingId(certification.id);
    setError(null);
    setWarning(null);
    setNotice(null);

    try {
      const result = await deleteAdminCertification(certification.id);

      if (!result.success) {
        setError(result.error);
        setWarning(result.warning ?? null);
        return;
      }

      setCertifications((currentCertifications) =>
        currentCertifications.filter((item) => item.id !== result.data),
      );
      setNotice("La certification a été supprimée.");
      setWarning(result.warning ?? null);
    } catch (deleteError) {
      console.error("La suppression de la certification a échoué.", deleteError);
      setError("La certification n’a pas pu être supprimée.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="mt-8 flex flex-1 flex-col gap-6">
      {notice && (
        <p
          className="rounded-lg border border-succes/30 bg-succes/10 px-4 py-3 text-sm text-succes"
          role="status"
        >
          {notice}
        </p>
      )}
      {(error || warning) && (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {[error, warning].filter(Boolean).join(" ")}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-titre text-xl font-bold text-texte">
            Certifications et attestations
          </h2>
          <p className="mt-1 text-sm text-texte-secondaire">
            {certifications.length} certification
            {certifications.length === 1 ? "" : "s"} enregistrée
            {certifications.length === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-sm text-texte-secondaire">
            Les certificats et attestations sont visibles uniquement dans l’admin.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingCertification(null);
            setEditorOpen(true);
            setError(null);
            setWarning(null);
            setNotice(null);
          }}
          disabled={Boolean(loadError)}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ajouter une certification
        </button>
      </div>

      {loadError ? (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {loadError}
        </p>
      ) : (
        <>
          {editorOpen && (
            <CertificationEditor
              key={editingCertification?.id ?? "new-certification"}
              certification={editingCertification}
              onCancel={() => {
                setEditorOpen(false);
                setEditingCertification(null);
              }}
              onSaved={handleSaved}
            />
          )}

          {certifications.length === 0 ? (
            <div className="rounded-xl border border-dashed border-bordure bg-fond-section p-8 text-center">
              <h3 className="font-titre text-xl font-bold text-texte">
                Aucune certification enregistrée
              </h3>
              <p className="mt-2 text-texte-secondaire">
                Ajoutez une certification avec son attestation, sa date
                d’obtention et, si disponible, son lien de vérification.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {certifications.map((certification) => (
                <article
                  key={certification.id}
                  className="flex flex-col rounded-xl border border-bordure bg-fond p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-principale">
                        {certification.organisme}
                      </p>
                      <h3 className="mt-2 break-words font-titre text-lg font-bold text-texte">
                        {certification.titre}
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3 text-sm text-texte-secondaire">
                    Obtenue le{" "}
                    {new Intl.DateTimeFormat("fr-FR", {
                      dateStyle: "long",
                      timeZone: "UTC",
                    }).format(new Date(certification.date_obtention))}
                  </p>
                  {certification.description && (
                    <p className="mt-3 text-sm text-texte-secondaire">
                      {certification.description}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap gap-3 text-sm">
                    {certification.fichier_url ? (
                      <a
                        href={certification.fichier_url}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-principale underline underline-offset-4"
                      >
                        Consulter l’attestation
                      </a>
                    ) : (
                      <span className="text-texte-secondaire">
                        Lien temporaire vers l’attestation indisponible.
                      </span>
                    )}
                    {certification.lien_verification && (
                      <a
                        href={certification.lien_verification}
                        target="_blank"
                        rel="noreferrer"
                        className="font-semibold text-principale underline underline-offset-4"
                      >
                        Vérifier
                      </a>
                    )}
                  </div>
                  <div className="mt-auto flex flex-wrap gap-3 border-t border-bordure pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCertification(certification);
                        setEditorOpen(true);
                        setError(null);
                        setWarning(null);
                        setNotice(null);
                      }}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(certification)}
                      disabled={pendingId === certification.id}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {pendingId === certification.id
                        ? "Suppression…"
                        : "Supprimer"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

function CertificationEditor({
  certification,
  onCancel,
  onSaved,
}: {
  certification: AdminCertification | null;
  onCancel: () => void;
  onSaved: (certification: AdminCertification, warning?: string) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const result = await saveAdminCertification(
        new FormData(event.currentTarget),
      );

      if (!result.success) {
        setError(
          result.warning
            ? `${result.error} ${result.warning}`
            : result.error,
        );
        return;
      }

      onSaved(result.data, result.warning);
    } catch (saveError) {
      console.error(
        "L’enregistrement de la certification a échoué.",
        saveError,
      );
      setError("La certification n’a pas pu être enregistrée.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      encType="multipart/form-data"
      className="rounded-xl border border-bordure bg-fond p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-titre text-xl font-bold text-texte">
            {certification
              ? "Modifier la certification"
              : "Nouvelle certification"}
          </h3>
          <p className="mt-1 text-sm text-texte-secondaire">
            PDF, JPG, PNG ou WebP, 8 Mo maximum.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="h-10 rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol"
        >
          Fermer
        </button>
      </div>

      {error && (
        <p
          className="mt-5 rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <input
          type="hidden"
          name="id"
          value={certification?.id ?? ""}
        />
        <label className="block text-sm font-semibold text-texte">
          Intitulé *
          <input
            className={inputClassName}
            name="titre"
            required
            maxLength={150}
            defaultValue={certification?.titre ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Organisme *
          <input
            className={inputClassName}
            name="organisme"
            required
            maxLength={150}
            defaultValue={certification?.organisme ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Date d’obtention *
          <input
            className={inputClassName}
            name="date_obtention"
            type="date"
            required
            defaultValue={certification?.date_obtention ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Attestation ou certificat {certification ? "(facultatif)" : "*"}
          <input
            className={inputClassName}
            name="fichier"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
            required={!certification}
          />
        </label>
        <label className="block text-sm font-semibold text-texte md:col-span-2">
          Lien de vérification (facultatif)
          <input
            className={inputClassName}
            name="lien_verification"
            type="url"
            placeholder="https://"
            defaultValue={certification?.lien_verification ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte md:col-span-2">
          Description
          <textarea
            className={textareaClassName}
            name="description"
            maxLength={1000}
            defaultValue={certification?.description ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Ordre d’affichage
          <input
            className={inputClassName}
            name="ordre"
            type="number"
            min={0}
            max={9999}
            defaultValue={certification?.ordre ?? 0}
          />
        </label>
      </div>

      <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-bordure pt-5">
        <button
          type="button"
          onClick={onCancel}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol"
        >
          Annuler
        </button>
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? "Enregistrement…" : "Enregistrer"}
        </button>
      </div>
    </form>
  );
}

