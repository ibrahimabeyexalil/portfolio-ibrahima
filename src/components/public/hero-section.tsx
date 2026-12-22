"use client";

import Image from "next/image";
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import type { PointerEvent } from "react";

type HeroSectionProps = {
  availabilityBadge: string | null;
};

export default function HeroSection({
  availabilityBadge,
}: HeroSectionProps) {
  const shouldReduceMotion = useReducedMotion();
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const portraitX = useSpring(pointerX, { stiffness: 100, damping: 22 });
  const portraitY = useSpring(pointerY, { stiffness: 100, damping: 22 });
  const cursorPointerX = useMotionValue(-100);
  const cursorPointerY = useMotionValue(-100);
  const cursorX = useSpring(cursorPointerX, { stiffness: 500, damping: 35 });
  const cursorY = useSpring(cursorPointerY, { stiffness: 500, damping: 35 });
  const cursorOpacity = useMotionValue(0);

  function handlePointerMove(event: PointerEvent<HTMLElement>) {
    if (shouldReduceMotion || event.pointerType !== "mouse") return;

    const bounds = event.currentTarget.getBoundingClientRect();
    pointerX.set(((event.clientX - bounds.left) / bounds.width - 0.5) * 8);
    pointerY.set(((event.clientY - bounds.top) / bounds.height - 0.5) * -8);
    cursorPointerX.set(event.clientX - bounds.left - 7);
    cursorPointerY.set(event.clientY - bounds.top - 7);
    cursorOpacity.set(1);
  }

  function resetPortraitPosition() {
    pointerX.set(0);
    pointerY.set(0);
    cursorOpacity.set(0);
  }

  return (
    <section
      id="accueil"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPortraitPosition}
      className="hero-section relative isolate mx-auto grid min-h-[calc(100svh-4rem)] max-w-[1200px] grid-cols-12 items-center gap-y-8 px-4 py-10 md:gap-y-0 md:px-8 md:py-8"
    >
      <div
        aria-hidden="true"
        className="hero-orbit pointer-events-none absolute right-[4%] top-[7%] hidden aspect-square w-[min(38vw,32rem)] rounded-full border border-secondaire/60 md:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-[14%] top-[15%] hidden h-3 w-3 rounded-full bg-secondaire md:block"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[14%] right-[8%] hidden h-px w-24 bg-principale/50 md:block"
      />
      <motion.span
        aria-hidden="true"
        style={{ x: cursorX, y: cursorY, opacity: cursorOpacity }}
        className="hero-cursor"
      />

      <div className="hero-copy relative z-20 col-span-12 py-4 md:col-span-9 md:col-start-1 md:row-start-1">
        <p className="mb-5 inline-flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.2em] text-principale sm:text-sm">
          <span aria-hidden="true" className="h-px w-8 bg-principale" />
          Portfolio
        </p>

        <h1 className="hero-name font-titre text-[clamp(3.25rem,16vw,5rem)] leading-[0.82] font-bold tracking-[-0.075em] text-texte md:text-[clamp(5.5rem,9vw,8.5rem)]">
          <span className="block">IBRAHIMA</span>
          <span className="hero-name-second block text-principale md:ml-[clamp(4rem,11vw,8rem)]">
            BEYE
          </span>
        </h1>

        <p className="mt-6 text-sm font-semibold uppercase tracking-[0.18em] text-principale md:ml-16">
          Référent Digital
        </p>
        <h2 className="mt-3 max-w-xl font-titre text-xl leading-snug font-bold text-texte md:ml-16 md:text-2xl">
          Des produits numériques simples et utiles.
        </h2>
        <p className="mt-4 max-w-md text-base leading-relaxed text-texte-secondaire md:ml-16">
          Je suis Ibrahima Beye. J’aide les organisations à concevoir des
          expériences numériques claires, utiles et adaptées à leurs besoins.
        </p>

        <div className="mt-7 flex flex-wrap gap-3 sm:gap-4 md:ml-16">
          <a
            href="#projets"
            className="hero-action inline-flex h-11 items-center justify-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol"
          >
            Voir mes projets
          </a>
          <a
            href="#a-propos"
            className="hero-action inline-flex h-11 items-center justify-center rounded-lg border-2 border-principale px-6 font-semibold text-principale transition-colors duration-300 hover:bg-fond-section"
          >
            En savoir plus
          </a>
        </div>
      </div>

      <motion.div
        style={{ x: portraitX, y: portraitY }}
        className="hero-portrait-motion relative z-10 col-span-10 col-start-2 row-start-3 sm:col-span-8 sm:col-start-3 md:col-span-5 md:col-start-8 md:row-start-1 md:mt-24"
      >
        <div className="hero-portrait-float relative">
          <div
            aria-hidden="true"
            className="absolute right-[-4%] top-[10%] z-0 h-[82%] w-[92%] rounded-[48%_48%_1.5rem_1.5rem] bg-fond-section md:right-[-8%]"
          />
          <figure className="hero-portrait-frame relative z-10 ml-auto w-full max-w-[22rem] overflow-hidden rounded-[2rem_2rem_2rem_5rem] border-[5px] border-principale bg-principale p-1 md:max-w-none">
            <div className="relative aspect-[1199/1312] overflow-hidden rounded-[1.75rem_1.75rem_1.75rem_4.75rem]">
              <Image
                src="/portrait-ibrahima.webp"
                alt="Portrait d’Ibrahima Beye"
                width={1199}
                height={1312}
                sizes="(min-width: 768px) 41.67vw, (min-width: 640px) 66.67vw, 83.33vw"
                className="hero-portrait-image absolute inset-0 h-full w-full object-contain"
                priority
              />
              {availabilityBadge && (
                <span className="availability-badge absolute bottom-4 right-4 z-10 inline-flex max-w-[calc(100%-2rem)] items-center rounded-full bg-white/95 px-4 py-2 text-sm font-semibold text-principale shadow-lg backdrop-blur">
                  {availabilityBadge}
                </span>
              )}
            </div>
          </figure>
        </div>
      </motion.div>
    </section>
  );
}
