import { z } from "zod";

const externalUrl = z
  .string()
  .trim()
  .min(1, "Le lien est obligatoire.")
  .max(2048)
  .refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Le lien doit être une adresse HTTP ou HTTPS valide.");

const nullableText = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null));

export const adminResourceSchema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.uuid().optional(),
  ),
  titre: z.string().trim().min(1, "Le titre est obligatoire.").max(150),
  url: externalUrl,
  plateforme: z
    .string()
    .trim()
    .min(1, "La plateforme ou la source est obligatoire.")
    .max(100),
  module: z.string().trim().min(1, "Le module est obligatoire.").max(120),
  thematique: z
    .string()
    .trim()
    .min(1, "La thématique est obligatoire.")
    .max(120),
  competence: z
    .string()
    .trim()
    .min(1, "La compétence est obligatoire.")
    .max(120),
  description: nullableText,
  publie: z.boolean(),
  ordre: z.preprocess(
    (value) => (value === "" || value === null ? 0 : Number(value)),
    z.number().int().min(0).max(9999),
  ),
});

