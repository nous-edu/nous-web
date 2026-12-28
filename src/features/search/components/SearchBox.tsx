"use client";

import { FormEvent, KeyboardEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, Select } from "@/shared/ui";
import { useCareerSuggestions } from "../hooks/useCareerSuggestions";

const CIUDADES = [
  { label: "Todas las ciudades", value: "" },
  { label: "Medellín", value: "medellin" },
  { label: "Bogotá", value: "bogota" },
  { label: "Cali", value: "cali" },
  { label: "Barranquilla", value: "barranquilla" },
  { label: "Bucaramanga", value: "bucaramanga" },
];

export function SearchBox() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [city, setCity] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const { suggestions, isLoading } = useCareerSuggestions(query);

  const goToResults = (careerName: string) => {
    const params = new URLSearchParams({ q: careerName });
    if (city) params.set("ciudad", city);
    router.push(`/buscar?${params.toString()}`);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (query.trim()) goToResults(query.trim());
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return;

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActiveIndex((current) =>
        current >= suggestions.length - 1 ? 0 : current + 1,
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActiveIndex((current) =>
        current <= 0 ? suggestions.length - 1 : current - 1,
      );
    } else if (event.key === "Enter" && activeIndex >= 0) {
      event.preventDefault();
      goToResults(suggestions[activeIndex].name);
    } else if (event.key === "Escape") {
      setIsOpen(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative grid gap-2.5 sm:grid-cols-[1fr_200px_auto]"
      role="search"
    >
      <div className="relative">
        <Input
          name="q"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
            setActiveIndex(-1);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          onBlur={() => window.setTimeout(() => setIsOpen(false), 100)}
          placeholder="Ej. Ingeniería de Sistemas, Psicología..."
          aria-label="Buscar carrera o programa"
          role="combobox"
          aria-expanded={isOpen}
          aria-controls="career-suggestions"
          aria-autocomplete="list"
          leftIcon={
            <svg
              viewBox="0 0 20 20"
              fill="currentColor"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M9 3.5a5.5 5.5 0 100 11 5.5 5.5 0 000-11zM2 9a7 7 0 1112.452 4.391l3.328 3.329a.75.75 0 11-1.06 1.06l-3.329-3.328A7 7 0 012 9z"
                clipRule="evenodd"
              />
            </svg>
          }
        />

        {isOpen && query.trim() ? (
          <div
            id="career-suggestions"
            role="listbox"
            className="absolute z-20 mt-1 max-h-72 w-full overflow-y-auto rounded-lg border border-border-subtle bg-surface-card p-1 shadow-lg"
          >
            {isLoading ? (
              <p className="px-3 py-2 text-sm text-ink-muted">Buscando...</p>
            ) : suggestions.length > 0 ? (
              suggestions.map((career, index) => (
                <button
                  key={career.id}
                  type="button"
                  role="option"
                  aria-selected={activeIndex === index}
                  className={`w-full rounded-md px-3 py-2 text-left transition-colors ${
                    activeIndex === index
                      ? "bg-mint-50 text-navy-900"
                      : "text-ink-primary hover:bg-surface-page"
                  }`}
                  onMouseDown={(event) => event.preventDefault()}
                  onClick={() => goToResults(career.name)}
                >
                  <span className="block text-sm font-semibold">
                    {career.name}
                  </span>
                  <span className="block text-xs text-ink-muted">
                    {career.knowledgeArea} · {career.programsCount} programas
                  </span>
                </button>
              ))
            ) : (
              <p className="px-3 py-2 text-sm text-ink-muted">
                No encontramos carreras para esa búsqueda.
              </p>
            )}
          </div>
        ) : null}
      </div>

      <Select
        name="ciudad"
        aria-label="Filtrar por ciudad"
        value={city}
        onChange={(event) => setCity(event.target.value)}
        options={CIUDADES}
      />

      <Button type="submit" size="md" className="px-6">
        Buscar
      </Button>
    </form>
  );
}
