"use client";

import { useEffect, useState } from "react";
import { searchCareers } from "../api";
import type { CareerSuggestion } from "../types";

export function useCareerSuggestions(query: string) {
  const [suggestions, setSuggestions] = useState<CareerSuggestion[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const normalizedQuery = query.trim();
    let isActive = true;

    if (!normalizedQuery) {
      return () => {
        isActive = false;
      };
    }

    const timeoutId = window.setTimeout(() => {
      setIsLoading(true);
      void searchCareers(normalizedQuery).then((response) => {
        if (isActive) {
          setSuggestions(response.items);
          setIsLoading(false);
        }
      });
    }, 300);

    return () => {
      isActive = false;
      window.clearTimeout(timeoutId);
    };
  }, [query]);

  return {
    suggestions: query.trim() ? suggestions : [],
    isLoading: query.trim() ? isLoading : false,
  };
}
