"use client";

import { useState } from "react";
import Image from "next/image";
import {
  portfolioCreations as creations,
  portfolioLogos as logos,
} from "@/lib/data/portfolio-projects";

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
  const categorie = categories[categorieActive];

  return (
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
                    <Image
                      src={logo.src}
                      alt={`Logo ${logo.titre}`}
                      width={logo.width}
                      height={logo.height}
                      className="project-card-image absolute inset-0 h-full w-full object-contain p-3 sm:p-6"
                    />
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
                  <Image
                    src={creation.src}
                    alt={creation.alt}
                    width={creation.width}
                    height={creation.height}
                    className="project-card-image absolute inset-0 h-full w-full object-contain p-2"
                  />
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
  );
}
