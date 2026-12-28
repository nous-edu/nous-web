"use client";

import { useState } from "react";
import { isApiError } from "@/shared/api";
import { Button } from "@/shared/ui";
import { addFavoriteProgram, removeFavoriteProgram } from "../api";

export interface FavoriteButtonProps {
  programId: string;
  initialIsFavorite?: boolean;
  fullWidth?: boolean;
}

/**
 * Botón para guardar o quitar un programa de favoritos (`POST/DELETE /api/me/favorites`).
 */
export function FavoriteButton({
  programId,
  initialIsFavorite = false,
  fullWidth = false,
}: FavoriteButtonProps) {
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleToggle = async () => {
    setIsPending(true);
    setErrorMessage(null);

    try {
      if (isFavorite) {
        await removeFavoriteProgram(programId);
        setIsFavorite(false);
      } else {
        await addFavoriteProgram(programId);
        setIsFavorite(true);
      }
    } catch (error) {
      if (isApiError(error) && error.status === 401) {
        setErrorMessage("Inicia sesión para guardar favoritos.");
      } else if (isApiError(error)) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("No se pudo actualizar favoritos.");
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className={fullWidth ? "w-full space-y-1.5" : "space-y-1.5"}>
      <Button
        type="button"
        variant={isFavorite ? "accent" : "secondary"}
        fullWidth={fullWidth}
        aria-pressed={isFavorite}
        disabled={isPending}
        onClick={handleToggle}
      >
        <svg
          viewBox="0 0 24 24"
          fill={isFavorite ? "currentColor" : "none"}
          stroke="currentColor"
          strokeWidth="1.8"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
          />
        </svg>
        {isFavorite ? "Guardado en favoritos" : "Guardar en favoritos"}
      </Button>

      {errorMessage ? (
        <p role="alert" className="text-xs text-red-600">
          {errorMessage}
        </p>
      ) : null}
    </div>
  );
}
