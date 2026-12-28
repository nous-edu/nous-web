"use client";

import { useState } from "react";
import { Button } from "@/shared/ui";
import { FavoriteButton } from "./FavoriteButton";
import { InfoRequestModal } from "./InfoRequestModal";

export interface ProgramActionsProps {
  programId: string;
  programTitle: string;
  universityName: string;
  curriculumUrl: string | null;
}

function isSafeHttpUrl(rawUrl: string | null): rawUrl is string {
  if (!rawUrl) return false;
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

/**
 * Acciones principales del detalle de programa: solicitar información, favorito y pensum.
 */
export function ProgramActions({
  programId,
  programTitle,
  universityName,
  curriculumUrl,
}: ProgramActionsProps) {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="space-y-2.5">
        <Button
          type="button"
          fullWidth
          size="lg"
          onClick={() => setModalOpen(true)}
        >
          Solicitar información
        </Button>

        <FavoriteButton programId={programId} fullWidth />

        {isSafeHttpUrl(curriculumUrl) ? (
          <a
            href={curriculumUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block"
          >
            <Button type="button" variant="ghost" fullWidth>
              Ver pensum
            </Button>
          </a>
        ) : null}
      </div>

      <InfoRequestModal
        programId={programId}
        programTitle={programTitle}
        universityName={universityName}
        open={modalOpen}
        onClose={() => setModalOpen(false)}
      />
    </>
  );
}
