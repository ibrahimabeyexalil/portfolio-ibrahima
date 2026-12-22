import { z } from "zod";

export const adminLoginSchema = z.object({
  email: z.email("Saisissez une adresse e-mail valide."),
  password: z.string().min(1, "Saisissez votre mot de passe."),
});

export const adminPasswordResetRequestSchema = z.object({
  email: z.email("Saisissez une adresse e-mail valide."),
});

export const adminPasswordUpdateSchema = z
  .object({
    password: z.string().min(8, "Le mot de passe doit contenir au moins 8 caractères."),
    confirmation: z.string(),
  })
  .refine((fields) => fields.password === fields.confirmation, {
    message: "Les mots de passe ne correspondent pas.",
    path: ["confirmation"],
  });

export type AdminLoginFields = z.infer<typeof adminLoginSchema>;
