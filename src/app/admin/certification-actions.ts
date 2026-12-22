"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/supabase/admin-auth";
import { adminCertificationSchema } from "@/lib/validations/admin-certification";
import type { Database } from "@/types/database";

const bucketName = "certifications";
const maximumFileSize = 8 * 1024 * 1024;
const allowedFileTypes = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
} as const;

type CertificationRow =
  Database["public"]["Tables"]["certifications"]["Row"];

export type AdminCertification = CertificationRow & {
  fichier_url: string | null;
};

export type CertificationActionResult<T> =
  | { success: true; data: T; warning?: string }
  | { success: false; error: string; warning?: string };

function getFormValue(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

async function getCertificationWithSignedUrl(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  certification: CertificationRow,
): Promise<AdminCertification> {
  const { data, error } = await supabase.storage
    .from(bucketName)
    .createSignedUrl(certification.fichier_path, 60 * 60);

  if (error) {
    console.error(
      "Impossible de créer un lien temporaire pour le certificat.",
      error,
    );
  }

  return {
    ...certification,
    fichier_url: data?.signedUrl ?? null,
  };
}

async function removeUploadedFile(
  supabase: Awaited<ReturnType<typeof requireAdmin>>,
  path: string,
) {
  const { error } = await supabase.storage.from(bucketName).remove([path]);

  if (error) {
    console.error(
      "Impossible de nettoyer un fichier de certification envoyé sans enregistrement.",
      error,
    );
    return "Le fichier temporaire n’a pas pu être nettoyé.";
  }

  return null;
}

export async function saveAdminCertification(
  formData: FormData,
): Promise<CertificationActionResult<AdminCertification>> {
  const supabase = await requireAdmin();
  const parsed = adminCertificationSchema.safeParse({
    id: getFormValue(formData, "id"),
    titre: getFormValue(formData, "titre"),
    organisme: getFormValue(formData, "organisme"),
    description: getFormValue(formData, "description"),
    date_obtention: getFormValue(formData, "date_obtention"),
    lien_verification: getFormValue(formData, "lien_verification"),
    publie: false,
    ordre: getFormValue(formData, "ordre"),
  });

  if (!parsed.success) {
    return {
      success: false,
      error:
        parsed.error.issues[0]?.message ??
        "Vérifiez les champs de la certification.",
    };
  }

  const { id, ...certificationInput } = parsed.data;
  let existingCertification: CertificationRow | null = null;

  if (id) {
    const { data, error } = await supabase
      .from("certifications")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Impossible de charger la certification à modifier.", error);
      return {
        success: false,
        error: "La certification à modifier n’a pas pu être chargée.",
      };
    }

    if (!data) {
      return {
        success: false,
        error: "Cette certification n’existe plus.",
      };
    }

    existingCertification = data;
  }

  const fileValue = formData.get("fichier");
  const file =
    fileValue instanceof File && fileValue.size > 0 ? fileValue : null;

  if (file) {
    if (
      !Object.hasOwn(allowedFileTypes, file.type) ||
      file.size > maximumFileSize
    ) {
      return {
        success: false,
        error:
          "Le fichier doit être un PDF, JPG, PNG ou WebP de 8 Mo maximum.",
      };
    }
  } else if (!existingCertification) {
    return {
      success: false,
      error: "Ajoutez le fichier PDF ou image de la certification.",
    };
  }

  let filePath = existingCertification?.fichier_path ?? null;
  let uploadedFilePath: string | null = null;

  if (file) {
    const extension = allowedFileTypes[file.type as keyof typeof allowedFileTypes];
    const newPath = `${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from(bucketName)
      .upload(newPath, file, { contentType: file.type, upsert: false });

    if (error) {
      console.error("Impossible d’envoyer le fichier de certification.", error);
      return {
        success: false,
        error: "Le fichier de certification n’a pas pu être envoyé.",
      };
    }

    filePath = newPath;
    uploadedFilePath = newPath;
  }

  if (!filePath) {
    return {
      success: false,
      error: "Le fichier de certification est obligatoire.",
    };
  }

  const certificationData = {
    ...certificationInput,
    fichier_path: filePath,
    updated_at: new Date().toISOString(),
  };
  const result = id
    ? await supabase
        .from("certifications")
        .update(certificationData)
        .eq("id", id)
        .select("*")
        .single()
    : await supabase
        .from("certifications")
        .insert(certificationData)
        .select("*")
        .single();

  if (result.error || !result.data) {
    if (result.error) {
      console.error("Impossible d’enregistrer la certification.", result.error);
    } else {
      console.error(
        "L’enregistrement de la certification n’a renvoyé aucune donnée.",
      );
    }

    const cleanupWarning = uploadedFilePath
      ? await removeUploadedFile(supabase, uploadedFilePath)
      : null;

    return {
      success: false,
      error: "La certification n’a pas pu être enregistrée.",
      ...(cleanupWarning ? { warning: cleanupWarning } : {}),
    };
  }

  let warning: string | undefined;

  if (
    uploadedFilePath &&
    existingCertification &&
    existingCertification.fichier_path !== uploadedFilePath
  ) {
    const { error } = await supabase.storage
      .from(bucketName)
      .remove([existingCertification.fichier_path]);

    if (error) {
      console.error(
        "La certification est enregistrée, mais l’ancien fichier n’a pas pu être supprimé.",
        error,
      );
      warning =
        "La certification est enregistrée, mais l’ancien fichier n’a pas pu être supprimé.";
    }
  }

  const data = await getCertificationWithSignedUrl(supabase, result.data);
  revalidatePath("/");
  revalidatePath("/admin");
  return { success: true, data, ...(warning ? { warning } : {}) };
}

export async function deleteAdminCertification(
  certificationId: string,
): Promise<CertificationActionResult<string>> {
  const parsedId = z.uuid().safeParse(certificationId);

  if (!parsedId.success) {
    return {
      success: false,
      error: "L’identifiant de la certification est invalide.",
    };
  }

  const supabase = await requireAdmin();
  const { data: certification, error: loadError } = await supabase
    .from("certifications")
    .select("id, fichier_path")
    .eq("id", parsedId.data)
    .maybeSingle();

  if (loadError) {
    console.error("Impossible de charger la certification à supprimer.", loadError);
    return {
      success: false,
      error: "La certification n’a pas pu être chargée.",
    };
  }

  if (!certification) {
    return { success: false, error: "Cette certification n’existe plus." };
  }

  const { data, error } = await supabase
    .from("certifications")
    .delete()
    .eq("id", parsedId.data)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Impossible de supprimer la certification.", error);
    return {
      success: false,
      error: "La certification n’a pas pu être supprimée.",
    };
  }

  if (!data) {
    return { success: false, error: "Cette certification n’existe plus." };
  }

  const { error: fileError } = await supabase.storage
    .from(bucketName)
    .remove([certification.fichier_path]);

  if (fileError) {
    console.error(
      "La certification est supprimée, mais son fichier n’a pas pu être effacé.",
      fileError,
    );
  }

  revalidatePath("/");
  revalidatePath("/admin");
  return {
    success: true,
    data: data.id,
    ...(fileError
      ? { warning: "La certification est supprimée, mais son fichier n’a pas pu être effacé." }
      : {}),
  };
}

