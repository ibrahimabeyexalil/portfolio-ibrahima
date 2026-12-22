"use client";

import {
  useState,
  type Dispatch,
  type FormEvent,
  type SetStateAction,
} from "react";
import {
  deleteAdminProject,
  importPortfolioProjects,
  saveAdminProject,
  type AdminProject,
} from "@/app/admin/project-actions";

const inputClassName =
  "mt-1 h-11 w-full rounded-lg border border-bordure bg-fond px-3 text-texte outline-none focus-visible:border-principale";
const textareaClassName =
  "mt-1 min-h-28 w-full rounded-lg border border-bordure bg-fond px-3 py-2 text-texte outline-none focus-visible:border-principale";
const projectCategories = ["Logo", "Création", "Site web", "Autre"] as const;

type ProjectsManagerProps = {
  projects: AdminProject[];
  setProjects: Dispatch<SetStateAction<AdminProject[]>>;
  loadError: string | null;
};

export default function ProjectsManager({
  projects,
  setProjects,
  loadError,
}: ProjectsManagerProps) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<AdminProject | null>(
    null,
  );
  const [pendingProjectId, setPendingProjectId] = useState<string | null>(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function openNewProjectForm() {
    setEditingProject(null);
    setEditorOpen(true);
    setError(null);
    setNotice(null);
  }

  function openEditProjectForm(project: AdminProject) {
    setEditingProject(project);
    setEditorOpen(true);
    setError(null);
    setNotice(null);
  }

  function handleSaved(project: AdminProject) {
    setProjects((currentProjects) => {
      const alreadyExists = currentProjects.some(
        (currentProject) => currentProject.id === project.id,
      );
      const updatedProjects = alreadyExists
        ? currentProjects.map((currentProject) =>
            currentProject.id === project.id ? project : currentProject,
          )
        : [...currentProjects, project];

      return updatedProjects.sort(
        (first, second) =>
          first.ordre - second.ordre ||
          first.titre.localeCompare(second.titre, "fr"),
      );
    });
    setEditorOpen(false);
    setEditingProject(null);
    setError(null);
    setNotice("Le projet a été enregistré.");
  }

  async function handleImport() {
    setImporting(true);
    setError(null);
    setNotice(null);

    try {
      const result = await importPortfolioProjects();

      if (!result.success) {
        setError(result.error);
        return;
      }

      if (result.data.length === 0) {
        setNotice("Les créations du portfolio sont déjà importées.");
        return;
      }

      setProjects((currentProjects) =>
        [...currentProjects, ...result.data].sort(
          (first, second) =>
            first.ordre - second.ordre ||
            first.titre.localeCompare(second.titre, "fr"),
        ),
      );
      setNotice(
        `${result.data.length} créations importées comme brouillons. Le site public n’a pas été modifié.`,
      );
    } catch (importError) {
      console.error("L’import des projets a échoué.", importError);
      setError("Les projets du portfolio n’ont pas pu être importés.");
    } finally {
      setImporting(false);
    }
  }

  async function handleDelete(project: AdminProject) {
    const confirmed = window.confirm(
      `Supprimer le projet « ${project.titre} » ? Cette action est définitive.`,
    );

    if (!confirmed) {
      return;
    }

    setPendingProjectId(project.id);
    setError(null);
    setNotice(null);

    try {
      const result = await deleteAdminProject(project.id);

      if (!result.success) {
        setError(result.error);
        return;
      }

      setProjects((currentProjects) =>
        currentProjects.filter(
          (currentProject) => currentProject.id !== result.data,
        ),
      );
      setNotice("Le projet a été supprimé.");
    } catch (deleteError) {
      console.error("La suppression du projet a échoué.", deleteError);
      setError("Le projet n’a pas pu être supprimé.");
    } finally {
      setPendingProjectId(null);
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
      {error && (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-titre text-xl font-bold text-texte">
            Projets enregistrés
          </h2>
          <p className="mt-1 text-sm text-texte-secondaire">
            {projects.length} projet{projects.length === 1 ? "" : "s"} dans
            Supabase
          </p>
        </div>
        <button
          type="button"
          onClick={openNewProjectForm}
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol"
        >
          Ajouter un projet
        </button>
      </div>

      {editorOpen && (
        <ProjectEditor
          key={editingProject?.id ?? "new-project"}
          project={editingProject}
          onCancel={() => {
            setEditorOpen(false);
            setEditingProject(null);
          }}
          onSaved={handleSaved}
        />
      )}

      {loadError ? (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {loadError}
        </p>
      ) : projects.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-bordure bg-fond-section p-8 text-center">
          <h3 className="font-titre text-xl font-bold text-texte">
            Aucun projet enregistré
          </h3>
          <p className="mt-2 max-w-xl text-texte-secondaire">
            Les projets affichés sur le portfolio public ne sont pas importés
            automatiquement. Ajoutez un projet ici pour l’enregistrer dans
            Supabase.
          </p>
          <button
            type="button"
            onClick={handleImport}
            disabled={importing}
            className="mt-6 inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
          >
            {importing ? "Importation…" : "Importer les créations du portfolio"}
          </button>
          <p className="mt-3 text-xs text-texte-secondaire">
            Elles seront ajoutées comme brouillons et ne changeront pas le site
            public.
          </p>
        </div>
      ) : (
        <div className="grid flex-1 content-start gap-4 md:grid-cols-2 2xl:grid-cols-3">
          {projects.map((project) => (
            <article
              key={project.id}
              className="flex flex-col rounded-xl border border-bordure bg-fond p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wide text-principale">
                    {project.categorie}
                  </p>
                  <h3 className="mt-2 break-words font-titre text-lg font-bold text-texte">
                    {project.titre}
                  </h3>
                </div>
                <span
                  className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                    project.publie
                      ? "bg-succes/10 text-succes"
                      : "bg-fond-section text-texte-secondaire"
                  }`}
                >
                  {project.publie ? "Publié" : "Brouillon"}
                </span>
              </div>

              <p className="mt-3 line-clamp-3 text-sm text-texte-secondaire">
                {project.description_courte}
              </p>

              <div className="mt-4 flex flex-wrap gap-2 text-xs text-texte-secondaire">
                <span className="rounded-full bg-fond-section px-3 py-1">
                  {project.slug}
                </span>
                {project.annee && (
                  <span className="rounded-full bg-fond-section px-3 py-1">
                    {project.annee}
                  </span>
                )}
                <span className="rounded-full bg-fond-section px-3 py-1">
                  {project.images.length} image
                  {project.images.length === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-auto flex flex-wrap gap-3 border-t border-bordure pt-4">
                <button
                  type="button"
                  onClick={() => openEditProjectForm(project)}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol"
                >
                  Modifier
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(project)}
                  disabled={pendingProjectId === project.id}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pendingProjectId === project.id ? "Suppression…" : "Supprimer"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

type ProjectEditorProps = {
  project: AdminProject | null;
  onCancel: () => void;
  onSaved: (project: AdminProject) => void;
};

function ProjectEditor({ project, onCancel, onSaved }: ProjectEditorProps) {
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setSaving(true);
    setError(null);

    try {
      const result = await saveAdminProject(formData);

      if (!result.success) {
        setError(result.error);
        return;
      }

      onSaved(result.data);
    } catch (saveError) {
      console.error("L’enregistrement du projet a échoué.", saveError);
      setError("Le projet n’a pas pu être enregistré.");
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
            {project ? "Modifier le projet" : "Nouveau projet"}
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
        <input type="hidden" name="id" value={project?.id ?? ""} />
        <label className="block text-sm font-semibold text-texte">
          Titre *
          <input
            className={inputClassName}
            name="titre"
            required
            maxLength={150}
            defaultValue={project?.titre ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Slug *
          <input
            className={inputClassName}
            name="slug"
            required
            maxLength={120}
            pattern="[a-z0-9]+(?:-[a-z0-9]+)*"
            placeholder="exemple-de-projet"
            defaultValue={project?.slug ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Catégorie *
          <select
            className={inputClassName}
            name="categorie"
            required
            defaultValue={project?.categorie ?? ""}
          >
            <option value="" disabled>
              Sélectionnez une catégorie
            </option>
            {project &&
              !projectCategories.some(
                (category) => category === project.categorie,
              ) && (
                <option value={project.categorie}>{project.categorie}</option>
              )}
            {projectCategories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold text-texte">
          Année
          <input
            className={inputClassName}
            name="annee"
            type="number"
            min={1900}
            max={2100}
            defaultValue={project?.annee ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte md:col-span-2">
          Description courte *
          <textarea
            className={textareaClassName}
            name="description_courte"
            required
            maxLength={300}
            defaultValue={project?.description_courte ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte md:col-span-2">
          Description détaillée
          <textarea
            className={`${textareaClassName} min-h-36`}
            name="description_longue"
            defaultValue={project?.description_longue ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Mon rôle
          <input
            className={inputClassName}
            name="mon_role"
            defaultValue={project?.mon_role ?? ""}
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
            defaultValue={project?.ordre ?? 0}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Images (une URL ou un chemin par ligne)
          <textarea
            className={textareaClassName}
            name="images"
            placeholder="/images/projet.webp"
            defaultValue={project?.images.join("\n") ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Technologies (une par ligne)
          <textarea
            className={textareaClassName}
            name="technologies"
            placeholder={"Figma\nNext.js"}
            defaultValue={project?.technologies.join("\n") ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Lien de démonstration
          <input
            className={inputClassName}
            name="lien_demo"
            type="url"
            placeholder="https://"
            defaultValue={project?.lien_demo ?? ""}
          />
        </label>
        <label className="block text-sm font-semibold text-texte">
          Lien du code
          <input
            className={inputClassName}
            name="lien_code"
            type="url"
            placeholder="https://"
            defaultValue={project?.lien_code ?? ""}
          />
        </label>
        <label className="flex items-center gap-3 text-sm font-semibold text-texte md:col-span-2">
          <input
            className="h-4 w-4 accent-principale"
            name="publie"
            type="checkbox"
            defaultChecked={project?.publie ?? false}
          />
          Publier ce projet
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
