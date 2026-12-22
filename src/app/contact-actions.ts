"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  contactMessageSchema,
  type ContactFormState,
} from "@/lib/validations/contact-message";

export async function sendContactMessage(
  _previousState: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const honeypot = formData.get("website");
  if (typeof honeypot === "string" && honeypot.trim()) {
    return {
      status: "error",
      message: "Le message n’a pas pu être envoyé.",
    };
  }

  const parsed = contactMessageSchema.safeParse({
    nom: formData.get("nom"),
    email: formData.get("email"),
    sujet: formData.get("sujet"),
    contenu: formData.get("contenu"),
  });

  if (!parsed.success) {
    return {
      status: "error",
      message:
        parsed.error.issues[0]?.message ??
        "Vérifiez les informations saisies.",
    };
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.from("messages").insert(parsed.data);

    if (error) {
      console.error("Impossible d’enregistrer le message de contact.", error);
      return {
        status: "error",
        message:
          "Votre message n’a pas pu être envoyé. Réessayez dans quelques instants.",
      };
    }

    revalidatePath("/admin");
    return {
      status: "success",
      message: "Votre message a bien été envoyé. Merci pour votre contact.",
    };
  } catch (error) {
    console.error("L’envoi du message de contact a échoué.", error);
    return {
      status: "error",
      message:
        "Le service de contact est momentanément indisponible. Réessayez plus tard.",
    };
  }
}
