import Link from "next/link";
import { User, ArrowRight, Mail } from "lucide-react";

export default function Hero() {
  return (
    <section
      id="accueil"
      className="mx-auto max-w-[1200px] px-4 py-12 md:px-8 md:py-20"
    >
      <div className="grid items-center gap-10 md:grid-cols-2">
        {/* Texte */}
        <div className="order-2 md:order-1">
          <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-principale">
            Bienvenue sur mon portfolio
          </p>

          <h1 className="font-titre text-4xl font-bold text-slate-900 md:text-6xl">
            Ibrahima Beye
          </h1>

          <p className="mt-2 font-titre text-xl font-semibold text-principale md:text-2xl">
            Référent digital
          </p>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-600 md:text-lg">
            J’aide les organisations à transformer leurs idées en produits
            numériques simples, utiles et accessibles.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="#projets"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-principale px-6 py-3 font-semibold text-white transition hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principale"
            >
              Voir mes projets
              <ArrowRight size={18} aria-hidden="true" />
            </Link>

            <Link
              href="#contact"
              className="inline-flex items-center justify-center gap-2 rounded-lg border-2 border-principale px-6 py-3 font-semibold text-principale transition hover:bg-[#F1F7FB] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-principale"
            >
              <Mail size={18} aria-hidden="true" />
              Me contacter
            </Link>
          </div>
        </div>

        {/* Photo (emplacement temporaire) */}
        <div className="order-1 md:order-2">
          <div
            role="img"
            aria-label="Emplacement de la photo d’Ibrahima Beye"
            className="mx-auto flex aspect-square w-full max-w-sm items-center justify-center rounded-2xl bg-[#F1F7FB] text-principale"
          >
            <User size={96} aria-hidden="true" />
          </div>
        </div>
      </div>
    </section>
  );
}