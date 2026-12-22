import { Suspense } from "react";
import { connection } from "next/server";
import Image from "next/image";
import HeroSection from "@/components/public/hero-section";
import ProjectCategories from "@/components/public/project-categories";
import ProfileFromSupabase from "@/components/public/profile-from-supabase";
import ContactForm from "@/components/public/contact-form";
import WhatsAppButton from "@/components/public/whatsapp-button";
import { createClient } from "@/lib/supabase/server";

const sections = [
  {
    id: "a-propos",
    numero: "01",
    titre: "À propos",
    description:
      "Référent digital passionné par la création et l’innovation numérique.",
  },
  {
    id: "competences",
    numero: "02",
    titre: "Compétences",
    description: "Design, développement et stratégie digitale.",
  },
  {
    id: "projets",
    numero: "03",
    titre: "Projets",
    description: "Logos et créations à découvrir.",
  },
  {
    id: "parcours",
    numero: "04",
    titre: "Parcours",
    description: "Ma formation et mes principales réalisations.",
  },
];

const competences = [
  "Graphisme et design",
  "UX/UI Design et recherche utilisateur",
  "Développement web",
  "Communication digitale",
  "Marketing digital",
  "Gestion de projet",
  "Intelligence artificielle générative",
  "Prompt Engineering",
];

function getAvailabilityLabel(status: string): string | null {
  switch (status) {
    case "en_poste":
      return "En poste";
    case "en_stage":
      return "En stage";
    case "disponible":
      return "Disponible";
    case "freelance":
      return "Disponible en freelance";
    default:
      return null;
  }
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<HomeLoading />}>
        <HomeContent />
      </Suspense>
      <WhatsAppButton />
    </>
  );
}

async function HomeContent() {
  await connection();
  let availabilityBadge: string | null = null;

  try {
    const supabase = await createClient();
    const [maintenanceResult, availabilityResult] = await Promise.all([
      supabase
        .from("apparence")
        .select("valeur")
        .eq("cle", "maintenance_mode")
        .maybeSingle(),
      supabase
        .from("apparence")
        .select("valeur, publie")
        .eq("cle", "availability_status")
        .eq("publie", true)
        .maybeSingle(),
    ]);

    if (maintenanceResult.error) {
      console.error(
        "Impossible de vérifier le mode maintenance.",
        maintenanceResult.error,
      );
    } else if (maintenanceResult.data?.valeur === "true") {
      return (
        <MaintenanceScreen
          title="Site en maintenance"
          message="Nous effectuons actuellement des améliorations. Le site sera de retour très bientôt."
        />
      );
    }

    if (availabilityResult.error) {
      console.error(
        "Impossible de charger le badge de disponibilité du profil.",
        availabilityResult.error,
      );
    } else {
      availabilityBadge = availabilityResult.data?.publie
        ? getAvailabilityLabel(availabilityResult.data.valeur)
        : null;
    }
  } catch (error) {
    console.error("Supabase est indisponible. Le site public reste affiché.", error);
  }

  return (
    <>
      <HeroSection availabilityBadge={availabilityBadge} />

      <div className="bg-fond-section">
        <div
          data-scroll-reveal
          className="mx-auto grid max-w-[1200px] grid-cols-2 gap-3 px-4 py-12 sm:gap-4 sm:px-8 sm:py-16 lg:grid-cols-4"
        >
          {sections.map((section) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="section-shortcut rounded-xl border border-bordure bg-fond p-4 transition-colors duration-300 hover:border-principale sm:p-6"
            >
              <span className="text-sm font-semibold text-principale">
                {section.numero}
              </span>
              <h2 className="mt-3 font-titre text-base font-bold text-texte sm:mt-4 sm:text-xl">
                {section.titre}
              </h2>
              <p className="mt-1 text-xs text-texte-secondaire sm:mt-2 sm:text-sm">
                {section.description}
              </p>
            </a>
          ))}
        </div>
      </div>

      <section
        data-scroll-reveal
        className="mx-auto max-w-[1200px] px-4 py-16 md:px-8 md:py-24"
      >
        <div className="grid gap-8 md:grid-cols-[1fr_2fr] md:gap-16">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
              Mon approche
            </p>
            <h2
              id="a-propos"
              className="mt-4 font-titre text-[28px] font-bold text-texte md:text-4xl"
            >
              Le numérique au service des besoins réels.
            </h2>
          </div>
          <ProfileFromSupabase />
        </div>
      </section>

      <section
        id="competences"
        data-scroll-reveal
        className="scroll-mt-20 bg-fond-section px-4 py-16 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-[1200px]">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
            Savoir-faire
          </p>
          <h2 className="mt-4 font-titre text-[28px] font-bold text-texte md:text-4xl">
            Compétences
          </h2>
          <p className="mt-4 max-w-2xl text-texte-secondaire">
            Mes domaines d’expertise en création, expérience utilisateur et
            stratégie numérique.
          </p>
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {competences.map((competence) => (
              <article
                key={competence}
                className="skill-card flex min-h-32 items-center justify-center rounded-xl border-[3px] border-principale bg-fond p-3 text-center transition-shadow duration-300 hover:shadow-md sm:aspect-[408/280] sm:p-5"
              >
                <h3 className="font-titre text-base font-bold leading-snug text-texte sm:text-lg">
                  {competence}
                </h3>
              </article>
            ))}
          </div>
        </div>
      </section>

      <ProjectCategories />

      <section
        id="parcours"
        data-scroll-reveal
        className="scroll-mt-20 bg-fond-section px-4 py-16 md:px-8 md:py-24"
      >
        <div className="mx-auto max-w-[1200px]">
          <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
            Expériences
          </p>
          <h2 className="mt-4 font-titre text-[28px] font-bold text-texte md:text-4xl">
            Mon parcours
          </h2>
          <p className="mt-4 max-w-2xl text-texte-secondaire">
            Découvrez mon profil, ma formation et mes principales réalisations.
          </p>
          <Image
            src="/parcours-ibrahima-beye.png"
            alt="Parcours d’Ibrahima Beye : présentation, formations, réalisations et ambition"
            width={1653}
            height={2339}
            sizes="(min-width: 1280px) 1200px, (min-width: 768px) calc(100vw - 4rem), calc(100vw - 2rem)"
            className="mt-8 h-auto w-full"
          />
        </div>
      </section>

      <section
        id="contact"
        data-scroll-reveal
        className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 md:px-8 md:py-24"
      >
        <div className="relative overflow-hidden rounded-xl bg-principale px-6 py-12 text-white md:px-12">
          <Image
            src="/motif-logo-fonce.jpeg"
            alt=""
            width={768}
            height={768}
            className="contact-pattern absolute inset-0 h-full w-full object-cover"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-principale/85"
          />
          <div className="relative z-10 grid items-start gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
            <div className="py-2">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-white">
                Contact
              </p>
              <h2 className="mt-4 font-titre text-[28px] font-bold md:text-4xl">
                Parlons de votre projet.
              </h2>
              <p className="mt-4 max-w-xl text-white">
                Décrivez votre besoin dans le formulaire. Votre message sera
                consultable dans l’espace d’administration.
              </p>
            </div>
            <ContactForm />
          </div>
        </div>
      </section>

      <footer className="bg-principale px-4 py-6 text-center text-white md:px-8">
        <p className="mx-auto max-w-[1200px] text-sm">
          © Ibrahima Beye. Tous droits réservés.
        </p>
      </footer>
    </>
  );
}

function HomeLoading() {
  return (
    <div className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-fond px-4 py-16 text-texte-secondaire">
      Chargement du site…
    </div>
  );
}

function MaintenanceScreen({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <section className="fixed inset-0 z-[60] flex min-h-dvh flex-col items-center justify-center bg-fond px-4 py-12 text-center">
      <Image
        src="/logo.svg"
        alt="Ibrahima Beye"
        width={96}
        height={96}
        className="mb-8 h-20 w-20 object-contain"
      />
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
        Portfolio
      </p>
      <h1 className="mt-4 font-titre text-3xl font-bold text-texte md:text-4xl">
        {title}
      </h1>
      <p className="mt-4 max-w-xl text-texte-secondaire">{message}</p>
    </section>
  );
}
