"use client";

import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/public/theme-toggle";

const liens = [
  { href: "#accueil", libelle: "Accueil" },
  { href: "#a-propos", libelle: "À propos" },
  { href: "#competences", libelle: "Compétences" },
  { href: "#projets", libelle: "Projets" },
  { href: "#parcours", libelle: "Parcours" },
  { href: "#contact", libelle: "Contact" },
];

export default function Navigation() {
  const [ouvert, setOuvert] = useState(false);
  const pathname = usePathname();

  // Ferme le menu mobile avec la touche Échap
  useEffect(() => {
    function surTouche(e: KeyboardEvent) {
      if (e.key === "Escape") setOuvert(false);
    }
    document.addEventListener("keydown", surTouche);
    return () => document.removeEventListener("keydown", surTouche);
  }, []);

  if (pathname.startsWith("/admin")) return null;

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-principale focus:px-4 focus:py-2 focus:text-white"
      >
        Aller au contenu
      </a>

      <header className="sticky top-0 z-50 border-b border-bordure bg-fond">
        <nav
          aria-label="Navigation principale"
          className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-4 md:px-8"
        >
          <a
            href="#accueil"
            className="inline-flex items-center"
            aria-label="Retour à l’accueil"
          >
            <Image
              src="/logo.svg"
              alt="Ibrahima Beye"
              width={192}
              height={192}
              priority
            />
          </a>

          <ul className="hidden items-center gap-8 md:flex">
            {liens.map((lien) => (
              <li key={lien.href}>
                <a
                  href={lien.href}
                  className="public-nav-link font-medium text-texte transition-colors duration-300 hover:text-principale"
                >
                  {lien.libelle}
                </a>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-principale md:hidden"
              aria-expanded={ouvert}
              aria-controls="menu-mobile"
              aria-label={ouvert ? "Fermer le menu" : "Ouvrir le menu"}
              onClick={() => setOuvert(!ouvert)}
            >
              {ouvert ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </button>
          </div>
        </nav>

        {ouvert && (
          <div
            id="menu-mobile"
            className="mobile-menu fixed inset-x-0 bottom-0 top-16 bg-fond px-4 py-8 md:hidden"
          >
            <ul className="flex flex-col gap-2">
              {liens.map((lien) => (
                <li key={lien.href}>
                  <a
                    href={lien.href}
                    onClick={() => setOuvert(false)}
                    className="flex h-12 items-center rounded-lg px-4 text-xl font-medium text-texte transition-colors duration-200 hover:bg-fond-section hover:text-principale"
                  >
                    {lien.libelle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )}
      </header>
    </>
  );
}