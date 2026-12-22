"use client";

import { useState, type Dispatch, type FormEvent, type SetStateAction } from "react";
import {
  deleteAdminResource,
  saveAdminResource,
  type AdminResource,
} from "@/app/admin/resource-actions";

const inputClassName =
  "mt-1 h-11 w-full rounded-lg border border-bordure bg-fond px-3 text-texte outline-none focus-visible:border-principale";
const textareaClassName =
  "mt-1 min-h-28 w-full rounded-lg border border-bordure bg-fond px-3 py-2 text-texte outline-none focus-visible:border-principale";

type ResourcesManagerProps = {
  resources: AdminResource[];
  setResources: Dispatch<SetStateAction<AdminResource[]>>;
  loadError: string | null;
};

export default function ResourcesManager({
  resources,
  setResources,
  loadError,
}: ResourcesManagerProps) {
  const [editingResource, setEditingResource] = useState<AdminResource | null>(
    null,
  );
  const [editorOpen, setEditorOpen] = useState(false);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function handleSaved(resource: AdminResource) {
    setResources((currentResources) => {
      const exists = currentResources.some((item) => item.id === resource.id);
      const updatedResources = exists
        ? currentResources.map((item) =>
            item.id === resource.id ? resource : item,
          )
        : [...currentResources, resource];

      return updatedResources.sort(
        (first, second) =>
          first.ordre - second.ordre ||
          first.titre.localeCompare(second.titre, "fr"),
      );
    });
    setEditorOpen(false);
    setEditingResource(null);
    setError(null);
    setNotice("La ressource a été enregistrée.");
  }

  async function handleDelete(resource: AdminResource) {
    if (
      !window.confirm(
        `Supprimer la ressource « ${resource.titre} » ? Cette action est définitive.`,
      )
    ) {
      return;
    }

    setPendingId(resource.id);
    setError(null);
    setNotice(null);

    try {
      const result = await deleteAdminResource(resource.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setResources((currentResources) =>
        currentResources.filter((item) => item.id !== result.data),
      );
      setNotice("La ressource a été supprimée.");
    } catch (deleteError) {
      console.error("La suppression de la ressource a échoué.", deleteError);
      setError("La ressource n’a pas pu être supprimée.");
    } finally {
      setPendingId(null);
    }
  }

  return (
    <div className="mt-8 flex flex-1 flex-col gap-6">
      {(notice || error) && (
        <p
          className={`rounded-lg border px-4 py-3 text-sm ${
            error
              ? "border-erreur/30 bg-erreur/10 text-erreur"
              : "border-succes/30 bg-succes/10 text-succes"
          }`}
          role={error ? "alert" : "status"}
        >
          {error ?? notice}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-titre text-xl font-bold text-texte">
            Ressources externes
          </h2>
          <p className="mt-1 text-sm text-texte-secondaire">
            {resources.length} ressource{resources.length === 1 ? "" : "s"}{" "}
            enregistrée{resources.length === 1 ? "" : "s"}
          </p>
          <p className="mt-1 text-sm text-texte-secondaire">
            Ces ressources sont réservées à l’espace d’administration.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditingResource(null);
            setEditorOpen(true);
            setError(null);
            setNotice(null);
          }}
          disabled={Boolean(loadError)}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
        >
          Ajouter une ressource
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
            <ResourceEditor
              key={editingResource?.id ?? "new-resource"}
              resource={editingResource}
              onCancel={() => {
                setEditorOpen(false);
                setEditingResource(null);
              }}
              onSaved={handleSaved}
            />
          )}

          {resources.length === 0 ? (
            <div className="rounded-xl border border-dashed border-bordure bg-fond-section p-8 text-center">
              <h3 className="font-titre text-xl font-bold text-texte">
                Aucune ressource enregistrée
              </h3>
              <p className="mt-2 text-texte-secondaire">
                Ajoutez des liens vers des vidéos, articles ou formations, puis
                classez-les par module, thématique et compétence.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
              {resources.map((resource) => (
                <article
                  key={resource.id}
                  className="flex flex-col rounded-xl border border-bordure bg-fond p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-xs font-semibold uppercase tracking-wide text-principale">
                        {resource.plateforme}
                      </p>
                      <h3 className="mt-2 break-words font-titre text-lg font-bold text-texte">
                        {resource.titre}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 break-all text-sm text-texte-secondaire">
                    {resource.url}
                  </p>
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 self-start text-sm font-semibold text-principale underline underline-offset-4"
                  >
                    Ouvrir la ressource
                  </a>
                  {resource.description && (
                    <p className="mt-3 text-sm text-texte-secondaire">
                      {resource.description}
                    </p>
                  )}
                  <dl className="mt-4 grid gap-2 text-sm">
                    <div>
                      <dt className="font-semibold text-texte">Module</dt>
                      <dd className="text-texte-secondaire">{resource.module}</dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-texte">Thématique</dt>
                      <dd className="text-texte-secondaire">
                        {resource.thematique}
                      </dd>
                    </div>
                    <div>
                      <dt className="font-semibold text-texte">Compétence</dt>
                      <dd className="text-texte-secondaire">
                        {resource.competence}
                      </dd>
                    </div>
                  </dl>
                  <div className="mt-auto flex flex-wrap gap-3 border-t border-bordure pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingResource(resource);
                        setEditorOpen(true);
                        setError(null);
                        setNotice(null);
                      }}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol"
                    >
                      Modifier
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(resource)}
                      disabled={pendingId === resource.id}
                      className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {pendingId === resource.id ? "Suppression…" : "Supprimer"}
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

function ResourceEditor({
  resource,
  onCancel,
  onSaved,
}: {
  resource: AdminResource | null;
  onCancel: () => void;
  onSaved: (resource: AdminResource) => void;
}) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);

    try {
      const result = await saveAdminResource(
        new FormData(event.currentTarget),
      );

      if (!result.success) {
        setError(result.error);
        return;
      }

      onSaved(result.data);
    } catch (saveError) {
      console.error("L’enregistrement de la ressource a échoué.", saveError);
      setError("La ressource n’a pas pu être enregistrée.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-bordure bg-fond p-5 sm:p-7"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-titre text-xl font-bold text-texte">
            {resource ? "Modifier la ressource" : "Nouvelle ressource"}
          </h3>
          <p className="mt-1 text-sm text-texte-secondaire">
            Les champs marqués d’un astérisque sont obligatoires.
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
        <input type="hidden" name="id" value={resource?.id ?? ""} />
        <label className="block text-sm font-semibold text-texte">
          Titre *
          <input
            className={inputClassName}
            name="titre"
            required
            maxLength={150}
            defaultValue={resource?.titre ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Lien externe *
          <input
            className={inputClassName}
            name="url"
            type="url"
            required
            placeholder="https://"
            defaultValue={resource?.url ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Plateforme ou source *
          <input
            className={inputClassName}
            name="plateforme"
            required
            maxLength={100}
            placeholder="YouTube, article, Coursera…"
            defaultValue={resource?.plateforme ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Module *
          <input
            className={inputClassName}
            name="module"
            required
            maxLength={120}
            defaultValue={resource?.module ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Thématique *
          <input
            className={inputClassName}
            name="thematique"
            required
            maxLength={120}
            defaultValue={resource?.thematique ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Compétence *
          <input
            className={inputClassName}
            name="competence"
            required
            maxLength={120}
            defaultValue={resource?.competence ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte md:col-span-2">
          Description
          <textarea
            className={textareaClassName}
            name="description"
            maxLength={1000}
            defaultValue={resource?.description ?? ""}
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
            defaultValue={resource?.ordre ?? 0}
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

