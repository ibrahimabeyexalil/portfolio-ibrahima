"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import Image from "next/image";
import { X, ZoomIn } from "lucide-react";
import {
  portfolioCreations as creations,
  portfolioLogos as logos,
} from "@/lib/data/portfolio-projects";

type LightboxImage = {
  src: string;
  titre: string;
  alt: string;
  width: number;
  height: number;
};

const categoryIds = ["logos", "creas"] as const;
type CategoryId = (typeof categoryIds)[number];

const categories: Record<
  CategoryId,
  { titre: string; description: string }
> = {
  logos: {
    titre: "Logos",
    description: "Logos et identités visuelles.",
  },
  creas: {
    titre: "Créations",
    description: "Designs et créations graphiques.",
  },
};

export default function ProjectCategories() {
  const [categorieActive, setCategorieActive] =
    useState<CategoryId>("logos");
  const [imageActive, setImageActive] = useState<LightboxImage | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);
  const categorie = categories[categorieActive];

  useEffect(() => {
    if (!imageActive) return;

    const dialog = lightboxRef.current;
    if (dialog && !dialog.open) dialog.showModal();

    function fermerAvecEchap(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        dialog?.close();
      }
    }

    document.addEventListener("keydown", fermerAvecEchap);
    return () => document.removeEventListener("keydown", fermerAvecEchap);
  }, [imageActive]);

  function fermerLightbox() {
    lightboxRef.current?.close();
  }

  function fermerSurArrierePlan(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) {
      fermerLightbox();
    }
  }

  return (
    <>
      <section
        id="projets"
        data-scroll-reveal
        className="mx-auto max-w-[1200px] scroll-mt-20 px-4 py-16 md:px-8 md:py-24"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
          Réalisations
        </p>
        <h2 className="mt-4 font-titre text-[28px] font-bold text-texte md:text-4xl">
          Mes projets
        </h2>
        <p className="mt-4 max-w-2xl text-texte-secondaire">
          Parcourez séparément mes logos et mes créations.
        </p>

        <div
          role="group"
          aria-label="Catégories de projets"
          className="mt-8 flex flex-wrap gap-4"
        >
          {categoryIds.map((id) => {
            const selectionnee = categorieActive === id;

            return (
              <button
                key={id}
                type="button"
                aria-pressed={selectionnee}
                onClick={() => setCategorieActive(id)}
                className={`project-tab inline-flex h-11 min-w-28 items-center justify-center rounded-lg border-2 px-6 font-semibold transition-colors duration-300 ${
                  selectionnee
                    ? "border-principale bg-principale text-white"
                    : "border-principale bg-transparent text-principale hover:bg-fond-section"
                }`}
              >
                {id === "logos" ? "Logos" : "Créas"}
              </button>
            );
          })}
        </div>

        <div aria-live="polite" className="mt-8">
          <h3 className="sr-only">{categorie.titre}</h3>
          {categorieActive === "logos" ? (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {logos.map((logo) => {
                const backgroundClassName =
                  "backgroundClassName" in logo
                    ? logo.backgroundClassName
                    : "bg-fond-section";

                return (
                  <figure
                    key={logo.src}
                    className={`project-card overflow-hidden rounded-xl border border-bordure bg-fond transition-shadow duration-300 hover:shadow-md ${
                      logo.slug === "logo-tpf-fond-fonce"
                        ? "project-card-dark-logo"
                        : ""
                    }`}
                  >
                    <div
                      className={`relative aspect-[4/3] ${backgroundClassName}`}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setImageActive({
                            src: logo.src,
                            titre: logo.titre,
                            alt: `Logo ${logo.titre}`,
                            width: logo.width,
                            height: logo.height,
                          })
                        }
                        aria-label={`Afficher le logo ${logo.titre} en grand`}
                        className="group absolute inset-0 flex cursor-zoom-in items-center justify-center"
                      >
                        <Image
                          src={logo.src}
                          alt=""
                          width={logo.width}
                          height={logo.height}
                          className="project-card-image absolute inset-0 h-full w-full object-contain p-3 sm:p-6"
                        />
                        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/20 group-focus-visible:bg-black/20">
                          <ZoomIn
                            aria-hidden="true"
                            className="text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                            size={32}
                          />
                        </span>
                      </button>
                    </div>
                    <figcaption className="sr-only">{logo.titre}</figcaption>
                  </figure>
                );
              })}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
              {creations.map((creation) => (
                <figure
                  key={creation.src}
                  className="project-card overflow-hidden rounded-xl border border-bordure bg-fond"
                >
                  <div className="relative aspect-square overflow-hidden bg-fond-section sm:aspect-video">
                    <button
                      type="button"
                      onClick={() =>
                        setImageActive({
                          src: creation.src,
                          titre: creation.titre,
                          alt: creation.alt,
                          width: creation.width,
                          height: creation.height,
                        })
                      }
                      aria-label={`Afficher ${creation.titre} en grand`}
                      className="group absolute inset-0 flex cursor-zoom-in items-center justify-center"
                    >
                      <Image
                        src={creation.src}
                        alt=""
                        width={creation.width}
                        height={creation.height}
                        className="project-card-image absolute inset-0 h-full w-full object-contain p-2"
                      />
                      <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-200 group-hover:bg-black/20 group-focus-visible:bg-black/20">
                        <ZoomIn
                          aria-hidden="true"
                          className="text-white opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
                          size={32}
                        />
                      </span>
                    </button>
                  </div>
                  <figcaption className="sr-only">
                    {creation.titre}
                  </figcaption>
                </figure>
              ))}
            </div>
          )}
        </div>
      </section>

      <dialog
        id="projets-lightbox"
        ref={lightboxRef}
        aria-label={imageActive ? imageActive.titre : "Image du projet agrandie"}
        onCancel={(event) => {
          event.preventDefault();
          fermerLightbox();
        }}
        onClose={() => setImageActive(null)}
        onClick={fermerSurArrierePlan}
        className="m-auto max-h-[90vh] w-[90vw] max-w-[1200px] overflow-visible border-0 bg-transparent p-0 backdrop:bg-black/80"
      >
        {imageActive && (
          <div className="rounded-xl bg-fond-projets p-4 shadow-xl sm:p-6">
            <div className="mb-3 flex items-center justify-between gap-4">
              <p className="font-semibold text-principale">{imageActive.titre}</p>
              <button
                type="button"
                onClick={fermerLightbox}
                aria-label="Fermer l’image agrandie"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-principale transition-colors hover:bg-fond-projets-hover"
              >
                <X aria-hidden="true" size={22} />
              </button>
            </div>
            <Image
              src={imageActive.src}
              alt={imageActive.alt}
              width={imageActive.width}
              height={imageActive.height}
              className="mx-auto max-h-[75vh] w-auto max-w-full object-contain"
            />
          </div>
        )}
      </dialog>
    </>
  );
}
