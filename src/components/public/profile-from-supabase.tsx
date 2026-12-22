"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Database } from "@/types/database";

type Profil = Pick<
  Database["public"]["Tables"]["profil"]["Row"],
  "nom" | "titre" | "presentation"
>;

type EtatChargement =
  | { statut: "chargement" }
  | { statut: "vide" }
  | { statut: "erreur" }
  | { statut: "charge"; profil: Profil };

export default function ProfileFromSupabase() {
  const [etat, setEtat] = useState<EtatChargement>({
    statut: "chargement",
  });

  useEffect(() => {
    let actif = true;

    async function chargerProfil() {
      try {
        const { data, error } = await createClient()
          .from("profil")
          .select("nom, titre, presentation")
          .eq("publie", true)
          .maybeSingle();

        if (error) {
          console.error("Impossible de charger le profil depuis Supabase.", error);
          if (actif) setEtat({ statut: "erreur" });
          return;
        }

        if (!actif) return;
        setEtat(
          data
            ? { statut: "charge", profil: data }
            : { statut: "vide" },
        );
      } catch (error) {
        console.error("Impossible de se connecter à Supabase.", error);
        if (actif) setEtat({ statut: "erreur" });
      }
    }

    void chargerProfil();
    return () => {
      actif = false;
    };
  }, []);

  if (etat.statut === "chargement") {
    return (
      <p className="max-w-2xl text-lg text-texte-secondaire" aria-live="polite">
        Chargement de la présentation…
      </p>
    );
  }

  if (etat.statut === "vide") {
    return (
      <p className="max-w-2xl text-lg text-texte-secondaire">
        Aucun profil publié n’est disponible pour le moment.
      </p>
    );
  }

  if (etat.statut === "erreur") {
    return (
      <p className="max-w-2xl text-lg text-erreur" role="alert">
        La présentation n’a pas pu être chargée. Vérifiez la connexion à
        Supabase.
      </p>
    );
  }

  return (
    <p className="max-w-2xl text-lg text-texte-secondaire">
      {etat.profil.presentation}
    </p>
  );
}
