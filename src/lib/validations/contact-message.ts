import { z } from "zod";

export const contactMessageSchema = z.object({
  nom: z
    .string()
    .trim()
    .min(2, "Saisissez votre nom (2 caractères minimum).")
    .max(100, "Le nom ne doit pas dépasser 100 caractères."),
  email: z.email("Saisissez une adresse e-mail valide."),
  sujet: z
    .string()
    .trim()
    .min(2, "Le sujet doit contenir au moins 2 caractères.")
    .max(150, "Le sujet ne doit pas dépasser 150 caractères."),
  contenu: z
    .string()
    .trim()
    .min(10, "Votre message doit contenir au moins 10 caractères.")
    .max(5000, "Votre message ne doit pas dépasser 5 000 caractères."),
});

export type ContactFormState = {
  status: "idle" | "success" | "error";
  message: string | null;
};

export const initialContactFormState: ContactFormState = {
  status: "idle",
  message: null,
};
