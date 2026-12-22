import { z } from "zod";

const nullableText = z
  .string()
  .trim()
  .transform((value) => (value.length > 0 ? value : null));

const externalUrl = z
  .string()
  .trim()
  .min(1)
  .max(2048)
  .refine((value) => {
    try {
      return ["http:", "https:"].includes(new URL(value).protocol);
    } catch {
      return false;
    }
  }, "Le lien de vérification doit être une adresse HTTP ou HTTPS.");

const nullableUrl = nullableText.pipe(z.union([externalUrl, z.null()]));

const dateValue = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La date d’obtention est invalide.")
  .refine((value) => {
    const parsedDate = new Date(`${value}T00:00:00.000Z`);
    return (
      !Number.isNaN(parsedDate.getTime()) &&
      parsedDate.toISOString().slice(0, 10) === value
    );
  }, "La date d’obtention est invalide.");

export const adminCertificationSchema = z.object({
  id: z.preprocess(
    (value) => (value === "" || value === null ? undefined : value),
    z.uuid().optional(),
  ),
  titre: z.string().trim().min(1, "Le titre est obligatoire.").max(150),
  organisme: z.string().trim().min(1, "L’organisme est obligatoire.").max(150),
  description: nullableText,
  date_obtention: dateValue,
  lien_verification: nullableUrl,
  publie: z.boolean(),
  ordre: z.preprocess(
    (value) => (value === "" || value === null ? 0 : Number(value)),
    z.number().int().min(0).max(9999),
  ),
});

