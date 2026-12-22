import type { Metadata } from "next";
import ResetPasswordForm from "@/components/admin/reset-password-form";
import ThemeToggle from "@/components/public/theme-toggle";

export const metadata: Metadata = {
  title: "Nouveau mot de passe | Ibrahima Beye",
  robots: { index: false, follow: false },
};

export default function ResetPasswordPage() {
  return (
    <section className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-fond-section px-4 py-12">
      <div className="w-full max-w-md rounded-xl border border-bordure bg-fond p-6 shadow-sm sm:p-8">
        <div className="mb-4 flex justify-end">
          <ThemeToggle />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.16em] text-principale">
          Espace sécurisé
        </p>
        <h1 className="mt-3 font-titre text-3xl font-bold text-texte">
          Nouveau mot de passe
        </h1>
        <p className="mt-3 text-texte-secondaire">
          Choisissez un nouveau mot de passe pour votre compte administrateur.
        </p>
        <div className="mt-8">
          <ResetPasswordForm />
        </div>
      </div>
    </section>
  );
}
