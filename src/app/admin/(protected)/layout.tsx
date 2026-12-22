import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { logoutAdmin } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import ThemeToggle from "@/components/public/theme-toggle";

export const instant = false;

export default function ProtectedAdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense
      fallback={
        <div className="min-h-[calc(100svh-4rem)] bg-fond-section px-4 py-10 text-center text-texte-secondaire">
          Vérification de la session…
        </div>
      }
    >
      <ProtectedAdminContent>{children}</ProtectedAdminContent>
    </Suspense>
  );
}

async function ProtectedAdminContent({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  await connection();
  await requireAdmin();

  return (
    <div className="flex min-h-dvh flex-col bg-fond-section">
      <header className="border-b border-bordure bg-fond">
        <div className="flex min-h-16 w-full items-center justify-between gap-4 px-4 md:px-8 lg:px-10">
          <Link
            href="/admin"
            className="font-titre text-lg font-bold text-principale"
          >
            Administration
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <form action={logoutAdmin}>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center rounded-lg bg-principale px-4 font-semibold text-white transition-colors duration-300 hover:bg-principale-survol"
              >
                Déconnexion
              </button>
            </form>
          </div>
        </div>
      </header>
      <div className="mx-auto flex w-full max-w-none flex-1 px-4 py-4 md:px-8 md:py-6 lg:px-10">
        {children}
      </div>
    </div>
  );
}
