"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import ProjectsManager from "@/components/admin/projects-manager";
import MessagesManager from "@/components/admin/messages-manager";
import MaintenanceControl from "@/components/admin/maintenance-control";
import ProfileAvailabilityManager from "@/components/admin/profile-availability-manager";
import ResourcesManager from "@/components/admin/resources-manager";
import CertificationsManager from "@/components/admin/certifications-manager";
import type { AdminProject } from "@/app/admin/project-actions";
import type { AdminResource } from "@/app/admin/resource-actions";
import type { AdminCertification } from "@/app/admin/certification-actions";
import type { AvailabilityStatus } from "@/app/admin/profile-actions";
import type { Database } from "@/types/database";

type AdminMessage = Database["public"]["Tables"]["messages"]["Row"];

const sectionContent = {
  overview: {
    title: "Tableau de bord",
    description:
      "Vue d’ensemble du portfolio et accès rapide au site public.",
    panelTitle: "Bienvenue dans votre espace admin",
    panelDescription:
      "Choisissez une rubrique dans la barre latérale pour afficher son panneau de gestion ici.",
  },
  profile: {
    title: "Profil",
    description: "Gérer le badge de disponibilité affiché sur l’accueil.",
    panelTitle: "Statut de disponibilité",
    panelDescription: "Choisissez le statut affiché sur la photo d’accueil.",
  },
  skills: {
    title: "Compétences",
    description: "Organiser les savoir-faire affichés sur le portfolio.",
    panelTitle: "Gestion des compétences",
    panelDescription:
      "Les outils pour organiser les compétences seront affichés dans ce panneau.",
  },
  projects: {
    title: "Projets",
    description: "Gérer les projets enregistrés dans Supabase.",
    panelTitle: "Gestion des projets",
    panelDescription:
      "Les outils pour gérer les projets seront affichés dans ce panneau.",
  },
  experience: {
    title: "Parcours",
    description: "Gérer les expériences professionnelles.",
    panelTitle: "Gestion du parcours",
    panelDescription:
      "Les outils pour gérer les expériences professionnelles seront affichés dans ce panneau.",
  },
  messages: {
    title: "Messages",
    description: "Consulter et gérer les messages reçus via le formulaire.",
    panelTitle: "Gestion des messages",
    panelDescription:
      "Les messages reçus et leurs outils de gestion seront affichés dans ce panneau.",
  },
  resources: {
    title: "Ressources",
    description: "Gérer les ressources externes et leur classement.",
    panelTitle: "Gestion des ressources",
    panelDescription: "Ajouter et organiser des ressources externes.",
  },
  certifications: {
    title: "Certifications",
    description: "Gérer vos certifications et attestations.",
    panelTitle: "Gestion des certifications",
    panelDescription: "Ajouter et gérer les certifications obtenues.",
  },
  seo: {
    title: "Référencement",
    description: "Préparer les titres et descriptions des pages.",
    panelTitle: "Gestion du référencement",
    panelDescription:
      "Les outils pour gérer les titres et descriptions seront affichés dans ce panneau.",
  },
} as const;

const navigationItems = [
  { id: "overview" },
  { id: "profile" },
  { id: "skills" },
  { id: "projects" },
  { id: "resources" },
  { id: "certifications" },
  { id: "experience" },
  { id: "messages" },
  { id: "seo" },
] as const satisfies ReadonlyArray<{
  id: keyof typeof sectionContent;
}>;

type SectionId = (typeof navigationItems)[number]["id"];

type DashboardShellProps = {
  initialProjects: AdminProject[];
  projectLoadError: string | null;
  initialMessages: AdminMessage[];
  messageLoadError: string | null;
  initialMaintenanceMode: boolean;
  maintenanceLoadError: string | null;
  initialResources: AdminResource[];
  resourceLoadError: string | null;
  initialCertifications: AdminCertification[];
  certificationLoadError: string | null;
  initialAvailabilityStatus: AvailabilityStatus;
  initialAvailabilityPublished: boolean;
  availabilityLoadError: string | null;
};

export default function DashboardShell({
  initialProjects,
  projectLoadError,
  initialMessages,
  messageLoadError,
  initialMaintenanceMode,
  maintenanceLoadError,
  initialResources,
  resourceLoadError,
  initialCertifications,
  certificationLoadError,
  initialAvailabilityStatus,
  initialAvailabilityPublished,
  availabilityLoadError,
}: DashboardShellProps) {
  const [activeSection, setActiveSection] = useState<SectionId>("overview");
  const [projects, setProjects] = useState(initialProjects);
  const [messages, setMessages] = useState(initialMessages);
  const [resources, setResources] = useState(initialResources);
  const [certifications, setCertifications] = useState(initialCertifications);
  const section = sectionContent[activeSection];

  return (
    <div className="grid w-full flex-1 gap-4 md:gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="flex min-w-0 flex-col gap-3 rounded-xl bg-principale p-4 lg:min-h-[calc(100svh-7rem)]">
        <Link
          href="/"
          aria-label="Retour au site public"
          className="mx-auto mb-2 flex h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-white lg:h-20 lg:w-full"
        >
          <Image
            src="/logo.svg"
            alt=""
            width={160}
            height={160}
            className="h-full w-full object-cover"
          />
        </Link>
        <nav
          aria-label="Rubriques d’administration"
          className="flex gap-2 overflow-x-auto lg:flex-1 lg:flex-col lg:overflow-visible"
        >
          {navigationItems.map((item) => {
            const selected = activeSection === item.id;

            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveSection(item.id)}
                className={`flex shrink-0 items-center border-l-4 px-3 py-3 text-left text-lg transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                  selected
                    ? "border-white font-bold text-white"
                    : "border-transparent font-medium text-white hover:opacity-80"
                }`}
              >
                <span>{sectionContent[item.id].title}</span>
              </button>
            );
          })}
        </nav>
      </aside>

      <section
        aria-live="polite"
        className="flex min-h-[calc(100svh-7rem)] min-w-0 flex-col rounded-xl border border-bordure bg-fond p-6 sm:p-8 lg:p-10"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
          Espace privé
        </p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="font-titre text-3xl font-bold text-texte md:text-4xl">
              {section.title}
            </h1>
            <p className="mt-3 max-w-2xl text-texte-secondaire">
              {section.description}
            </p>
          </div>
          {(activeSection === "skills" ||
            activeSection === "experience" ||
            activeSection === "seo") && (
            <span className="inline-flex rounded-full bg-fond-section px-3 py-1 text-sm font-medium text-texte-secondaire">
              À configurer
            </span>
          )}
        </div>

        {activeSection === "projects" ? (
          <ProjectsManager
            projects={projects}
            setProjects={setProjects}
            loadError={projectLoadError}
          />
        ) : activeSection === "messages" ? (
          <MessagesManager
            messages={messages}
            setMessages={setMessages}
            loadError={messageLoadError}
          />
        ) : activeSection === "profile" ? (
          <ProfileAvailabilityManager
            initialStatus={initialAvailabilityStatus}
            initialPublished={initialAvailabilityPublished}
            loadError={availabilityLoadError}
          />
        ) : activeSection === "resources" ? (
          <ResourcesManager
            resources={resources}
            setResources={setResources}
            loadError={resourceLoadError}
          />
        ) : activeSection === "certifications" ? (
          <CertificationsManager
            certifications={certifications}
            setCertifications={setCertifications}
            loadError={certificationLoadError}
          />
        ) : activeSection === "overview" ? (
          <DashboardOverview
            projects={projects}
            projectLoadError={projectLoadError}
            messages={messages}
            messageLoadError={messageLoadError}
            maintenanceMode={initialMaintenanceMode}
            maintenanceLoadError={maintenanceLoadError}
            onOpenProjects={() => setActiveSection("projects")}
            onOpenMessages={() => setActiveSection("messages")}
          />
        ) : (
          <div className="mt-8 flex flex-1 flex-col justify-center rounded-xl border border-bordure bg-fond-section p-8 sm:p-12">
            <h2 className="font-titre text-xl font-bold text-texte">
              {section.panelTitle}
            </h2>
            <p className="mt-2 text-texte-secondaire">
              {section.panelDescription}
            </p>
            <p className="mt-6 border-t border-bordure pt-5 text-sm text-texte-secondaire">
              Le contenu de gestion de cette rubrique apparaîtra ici.
            </p>
          </div>
        )}
      </section>
    </div>
  );
}

type DashboardOverviewProps = {
  projects: AdminProject[];
  projectLoadError: string | null;
  messages: AdminMessage[];
  messageLoadError: string | null;
  maintenanceMode: boolean;
  maintenanceLoadError: string | null;
  onOpenProjects: () => void;
  onOpenMessages: () => void;
};

function DashboardOverview({
  projects,
  projectLoadError,
  messages,
  messageLoadError,
  maintenanceMode,
  maintenanceLoadError,
  onOpenProjects,
  onOpenMessages,
}: DashboardOverviewProps) {
  const publishedCount = projects.filter((project) => project.publie).length;
  const draftCount = projects.length - publishedCount;
  const unreadMessageCount = messages.filter((message) => !message.lu).length;
  const statistics = [
    {
      label: "Projets enregistrés",
      value: projectLoadError ? "—" : projects.length,
      detail: "dans l’administration",
    },
    {
      label: "Marqués publiés",
      value: projectLoadError ? "—" : publishedCount,
      detail: "dans Supabase",
    },
    {
      label: "Brouillons",
      value: projectLoadError ? "—" : draftCount,
      detail: "à finaliser",
    },
    {
      label: "Messages non lus",
      value: messageLoadError ? "—" : unreadMessageCount,
      detail: "dans la boîte de réception",
    },
  ];

  return (
    <div className="mt-8 flex flex-1 flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl bg-fond-section p-6">
        <div>
          <h2 className="font-titre text-xl font-bold text-texte">
            Vue d’ensemble du portfolio
          </h2>
          <p className="mt-1 text-sm text-texte-secondaire">
            Consultez l’état des projets et accédez rapidement au site.
          </p>
        </div>
        <a
          href="/"
          target="_blank"
          rel="noreferrer"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-5 font-semibold text-white transition-colors hover:bg-principale-survol"
        >
          Voir le site public
        </a>
      </div>

      {projectLoadError && (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {projectLoadError}
        </p>
      )}
      {messageLoadError && (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {messageLoadError}
        </p>
      )}

      <MaintenanceControl
        enabled={maintenanceMode}
        loadError={maintenanceLoadError}
      />

      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statistics.map((statistic) => (
          <article
            key={statistic.label}
            className="rounded-xl border border-bordure bg-fond p-5"
          >
            <p className="text-sm font-medium text-texte-secondaire">
              {statistic.label}
            </p>
            <p className="mt-2 font-titre text-3xl font-bold text-principale">
              {statistic.value}
            </p>
            <p className="mt-1 text-xs text-texte-secondaire">
              {statistic.detail}
            </p>
          </article>
        ))}
      </div>

      <div className="grid flex-1 content-start gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(15rem,0.6fr)]">
        <section className="rounded-xl border border-bordure bg-fond p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-titre text-lg font-bold text-texte">
                Aperçu des projets
              </h2>
              <p className="mt-1 text-sm text-texte-secondaire">
                Les projets enregistrés dans l’administration. Leur statut ne
                synchronise pas encore la galerie publique.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenProjects}
              className="text-sm font-semibold text-principale underline-offset-4 hover:underline"
            >
              Gérer les projets
            </button>
          </div>

          {!projectLoadError && projects.length === 0 ? (
            <p className="mt-6 rounded-lg bg-fond-section p-4 text-sm text-texte-secondaire">
              Aucun projet n’est encore enregistré.
            </p>
          ) : (
            <ul className="mt-5 divide-y divide-bordure">
              {projects.slice(0, 5).map((project) => (
                <li
                  key={project.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0 last:pb-0"
                >
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-texte">
                      {project.titre}
                    </p>
                    <p className="text-sm text-texte-secondaire">
                      {project.categorie}
                    </p>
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
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside className="flex flex-col justify-between gap-5 rounded-xl border border-bordure bg-fond-section p-5 sm:p-6">
          <div>
            <h2 className="font-titre text-lg font-bold text-texte">
              Messages
            </h2>
            <p className="mt-2 text-sm text-texte-secondaire">
              {messageLoadError
                ? "Les messages ne peuvent pas être chargés."
                : unreadMessageCount === 0
                  ? "Aucun nouveau message à consulter."
                  : `${unreadMessageCount} message${unreadMessageCount === 1 ? "" : "s"} en attente de lecture.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenMessages}
            className="inline-flex h-10 items-center justify-center self-start rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol"
          >
            Ouvrir les messages
          </button>
        </aside>
      </div>
    </div>
  );
}
