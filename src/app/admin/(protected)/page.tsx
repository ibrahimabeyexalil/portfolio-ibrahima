import { Suspense } from "react";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import DashboardShell from "@/components/admin/dashboard-shell";
import type { AdminCertification } from "@/app/admin/certification-actions";
import type { AvailabilityStatus } from "@/app/admin/profile-actions";
import type { Database } from "@/types/database";

type CertificationRow =
  Database["public"]["Tables"]["certifications"]["Row"];

const availabilityStatuses = [
  "en_poste",
  "en_stage",
  "disponible",
  "freelance",
] as const;

function isAvailabilityStatus(value: string): value is Exclude<
  AvailabilityStatus,
  ""
> {
  return availabilityStatuses.some((status) => status === value);
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-fond-section p-8 text-texte-secondaire">
          Chargement de l’espace d’administration…
        </div>
      }
    >
      <AdminDashboardContent />
    </Suspense>
  );
}

async function AdminDashboardContent() {
  await connection();
  const supabase = await createClient();
  const [
    projectResult,
    messageResult,
    maintenanceResult,
    resourceResult,
    certificationResult,
    availabilityResult,
  ] = await Promise.all([
    supabase
      .from("projets")
      .select("*")
      .order("ordre", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase.from("messages").select("*").order("created_at", { ascending: false }),
    supabase
      .from("apparence")
      .select("valeur")
      .eq("cle", "maintenance_mode")
      .maybeSingle(),
    supabase
      .from("ressources_externes")
      .select("*")
      .order("ordre", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("certifications")
      .select("*")
      .order("ordre", { ascending: true })
      .order("date_obtention", { ascending: false }),
    supabase
      .from("apparence")
      .select("valeur, publie")
      .eq("cle", "availability_status")
      .maybeSingle(),
  ]);

  if (projectResult.error) {
    console.error(
      "Impossible de charger les projets administrateur.",
      projectResult.error,
    );
  } else if (!projectResult.data) {
    console.error(
      "La requête administrateur n’a renvoyé aucune liste de projets.",
    );
  }

  if (messageResult.error) {
    console.error(
      "Impossible de charger les messages administrateur.",
      messageResult.error,
    );
  } else if (!messageResult.data) {
    console.error(
      "La requête administrateur n’a renvoyé aucune liste de messages.",
    );
  }

  if (maintenanceResult.error) {
    console.error(
      "Impossible de charger le mode maintenance.",
      maintenanceResult.error,
    );
  }

  if (resourceResult.error) {
    console.error(
      "Impossible de charger les ressources externes.",
      resourceResult.error,
    );
  }

  if (certificationResult.error) {
    console.error(
      "Impossible de charger les certifications.",
      certificationResult.error,
    );
  }

  if (availabilityResult.error) {
    console.error(
      "Impossible de charger le statut de disponibilité du profil.",
      availabilityResult.error,
    );
  }

  const certifications: AdminCertification[] = await Promise.all(
    (certificationResult.data ?? []).map(
      async (certification: CertificationRow) => {
        const { data, error } = await supabase.storage
          .from("certifications")
          .createSignedUrl(certification.fichier_path, 60 * 60);

        if (error) {
          console.error(
            "Impossible de créer un lien temporaire pour le certificat.",
            error,
          );
        }

        return {
          ...certification,
          fichier_url: data?.signedUrl ?? null,
        };
      },
    ),
  );
  const storedAvailability = availabilityResult.data?.valeur ?? "";
  const initialAvailabilityStatus =
    isAvailabilityStatus(storedAvailability) ? storedAvailability : "";

  return (
    <DashboardShell
      initialProjects={projectResult.data ?? []}
      projectLoadError={
        projectResult.error || !projectResult.data
          ? "Les projets n’ont pas pu être chargés depuis Supabase."
          : null
      }
      initialMessages={messageResult.data ?? []}
      messageLoadError={
        messageResult.error || !messageResult.data
          ? "Les messages n’ont pas pu être chargés depuis Supabase."
          : null
      }
      initialMaintenanceMode={maintenanceResult.data?.valeur === "true"}
      maintenanceLoadError={
        maintenanceResult.error
          ? "Le mode maintenance n’a pas pu être chargé depuis Supabase."
          : null
      }
      initialResources={resourceResult.data ?? []}
      resourceLoadError={
        resourceResult.error
          ? "Les ressources n’ont pas pu être chargées. Appliquez le schéma de supabase/schema.sql, puis rechargez."
          : null
      }
      initialCertifications={certifications}
      certificationLoadError={
        certificationResult.error
          ? "Les certifications n’ont pas pu être chargées. Appliquez le schéma de supabase/schema.sql, puis rechargez."
          : null
      }
      initialAvailabilityStatus={initialAvailabilityStatus}
      initialAvailabilityPublished={availabilityResult.data?.publie ?? false}
      availabilityLoadError={
        availabilityResult.error
          ? "Le statut du profil n’a pas pu être chargé depuis Supabase."
          : null
      }
    />
  );
}
