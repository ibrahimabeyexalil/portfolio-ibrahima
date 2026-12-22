import { z } from "zod";

const nullableText = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null));

const nullableUrl = nullableText.pipe(z.url().nullable());

const textList = z.string().transform((value) =>
  value
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean),
);

export const adminProjectSchema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.uuid().optional(),
  ),
  titre: z.string().trim().min(1, "Le titre est obligatoire.").max(150),
  slug: z
    .string()
    .trim()
    .min(1, "Le slug est obligatoire.")
    .max(120)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "Le slug doit contenir uniquement des lettres minuscules, chiffres et tirets.",
    ),
  description_courte: z
    .string()
    .trim()
    .min(1, "La description courte est obligatoire.")
    .max(300),
  description_longue: nullableText,
  mon_role: nullableText,
  annee: z.preprocess(
    (value) => (value === "" || value === null ? null : Number(value)),
    z.number().int().min(1900).max(2100).nullable(),
  ),
  categorie: z.string().trim().min(1, "La catégorie est obligatoire.").max(80),
  images: textList,
  technologies: textList,
  lien_demo: nullableUrl,
  lien_code: nullableUrl,
  publie: z.boolean(),
  ordre: z.preprocess(
    (value) => (value === "" || value === null ? 0 : Number(value)),
    z.number().int().min(0).max(9999),
  ),
});

export type AdminProjectInput = z.infer<typeof adminProjectSchema>;
