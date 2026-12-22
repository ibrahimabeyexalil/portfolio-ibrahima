"use client";

import { useState, type Dispatch, type SetStateAction } from "react";
import {
  deleteAdminMessage,
  setAdminMessageReadStatus,
} from "@/app/admin/message-actions";
import type { Database } from "@/types/database";

type AdminMessage = Database["public"]["Tables"]["messages"]["Row"];

type MessagesManagerProps = {
  messages: AdminMessage[];
  setMessages: Dispatch<SetStateAction<AdminMessage[]>>;
  loadError: string | null;
};

export default function MessagesManager({
  messages,
  setMessages,
  loadError,
}: MessagesManagerProps) {
  const [pendingMessageId, setPendingMessageId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function toggleReadStatus(message: AdminMessage) {
    setPendingMessageId(message.id);
    setError(null);
    setNotice(null);

    try {
      const result = await setAdminMessageReadStatus(message.id, !message.lu);
      if (!result.success) {
        setError(result.error);
        return;
      }

      setMessages((currentMessages) =>
        currentMessages
          .map((currentMessage) =>
            currentMessage.id === result.data.id ? result.data : currentMessage,
          )
          .sort((first, second) =>
            second.created_at.localeCompare(first.created_at),
          ),
      );
      setNotice(result.data.lu ? "Message marqué comme lu." : "Message marqué comme non lu.");
    } catch (actionError) {
      console.error("La mise à jour du message a échoué.", actionError);
      setError("Le statut du message n’a pas pu être modifié.");
    } finally {
      setPendingMessageId(null);
    }
  }

  async function removeMessage(message: AdminMessage) {
    if (!window.confirm(`Supprimer le message de ${message.nom} ?`)) {
      return;
    }

    setPendingMessageId(message.id);
    setError(null);
    setNotice(null);

    try {
      const result = await deleteAdminMessage(message.id);
      if (!result.success) {
        setError(result.error);
        return;
      }

      setMessages((currentMessages) =>
        currentMessages.filter(
          (currentMessage) => currentMessage.id !== result.data,
        ),
      );
      setNotice("Le message a été supprimé.");
    } catch (actionError) {
      console.error("La suppression du message a échoué.", actionError);
      setError("Le message n’a pas pu être supprimé.");
    } finally {
      setPendingMessageId(null);
    }
  }

  return (
    <div className="mt-8 flex flex-1 flex-col gap-5">
      {notice && (
        <p
          className="rounded-lg border border-succes/30 bg-succes/10 px-4 py-3 text-sm text-succes"
          role="status"
        >
          {notice}
        </p>
      )}
      {(error || loadError) && (
        <p
          className="rounded-lg border border-erreur/30 bg-erreur/10 px-4 py-3 text-sm text-erreur"
          role="alert"
        >
          {error ?? loadError}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-titre text-xl font-bold text-texte">
            Messages reçus
          </h2>
          <p className="mt-1 text-sm text-texte-secondaire">
            {loadError
              ? "Le nombre de messages n’est pas disponible."
              : `${messages.length} message${messages.length === 1 ? "" : "s"} reçu${messages.length === 1 ? "" : "s"}`}
          </p>
        </div>
      </div>

      {loadError ? null : messages.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-bordure bg-fond-section p-8 text-center">
          <h3 className="font-titre text-xl font-bold text-texte">
            Aucun message pour le moment
          </h3>
          <p className="mt-2 text-texte-secondaire">
            Les messages envoyés depuis le formulaire de contact apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="grid content-start gap-4">
          {messages.map((message) => (
            <article
              key={message.id}
              className="rounded-xl border border-bordure bg-fond p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-sm text-texte-secondaire">
                    {message.nom} ·{" "}
                    <a
                      href={`mailto:${message.email}`}
                      className="font-medium text-principale underline-offset-4 hover:underline"
                    >
                      {message.email}
                    </a>
                  </p>
                  <h3 className="mt-2 font-titre text-lg font-bold text-texte">
                    {message.sujet}
                  </h3>
                  <time
                    dateTime={message.created_at}
                    className="mt-1 block text-xs text-texte-secondaire"
                  >
                    Reçu le {message.created_at.slice(0, 10)}
                  </time>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    message.lu
                      ? "bg-fond-section text-texte-secondaire"
                      : "bg-principale/10 text-principale"
                  }`}
                >
                  {message.lu ? "Lu" : "Non lu"}
                </span>
              </div>

              <p className="mt-4 whitespace-pre-wrap border-t border-bordure pt-4 text-sm text-texte">
                {message.contenu}
              </p>

              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => toggleReadStatus(message)}
                  disabled={pendingMessageId === message.id}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {pendingMessageId === message.id
                    ? "Mise à jour…"
                    : message.lu
                      ? "Marquer comme non lu"
                      : "Marquer comme lu"}
                </button>
                <button
                  type="button"
                  onClick={() => removeMessage(message)}
                  disabled={pendingMessageId === message.id}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-principale px-4 text-sm font-semibold text-white transition-colors hover:bg-principale-survol disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Supprimer
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
