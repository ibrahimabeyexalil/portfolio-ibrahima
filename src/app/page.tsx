export default function Home() {
  return (
    <main className="mx-auto max-w-[1200px] px-4 py-16 md:px-8">
      <h1>Ibrahima Beye</h1>
      <p className="mt-4 text-texte-secondaire">
        Référent digital. Page de test du design.
      </p>
      <div className="mt-8 flex flex-wrap gap-4">
        <a
          href="#"
          className="inline-flex h-11 items-center rounded-lg bg-principale px-6 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol"
        >
          Voir mes projets
        </a>
        <a
          href="#"
          className="inline-flex h-11 items-center rounded-lg border-2 border-principale px-6 font-semibold text-principale"
        >
          Me contacter
        </a>
      </div>
      <div className="mt-12 rounded-xl bg-fond-section p-6">
        Fond de section #F1F7FB
      </div>
    </main>
  );
}