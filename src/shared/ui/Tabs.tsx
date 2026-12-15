import Link from "next/link";

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  href?: string;
}

export interface TabsProps {
  items: TabItem[];
  activeId: string;
  onChange?: (id: string) => void;
  className?: string;
}

/**
 * Pestañas de navegación horizontal con indicador inferior activo.
 */
export function Tabs({ items, activeId, onChange, className = "" }: TabsProps) {
  return (
    <div
      className={`flex items-center gap-6 overflow-x-auto border-b border-border-subtle ${className}`}
      role="tablist"
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        const baseClasses = `relative shrink-0 pb-3 text-sm transition-colors whitespace-nowrap ${
          isActive
            ? "font-semibold text-navy-900"
            : "font-medium text-ink-secondary hover:text-navy-900"
        }`;

        const content = (
          <>
            <span>{item.label}</span>
            {typeof item.count === "number" ? (
              <span className="ml-1.5 text-ink-muted">({item.count})</span>
            ) : null}
            {isActive ? (
              <span
                className="absolute right-0 bottom-0 left-0 h-0.5 rounded-full bg-navy-900"
                aria-hidden="true"
              />
            ) : null}
          </>
        );

        if (item.href) {
          return (
            <Link
              key={item.id}
              href={item.href}
              role="tab"
              aria-selected={isActive}
              className={baseClasses}
            >
              {content}
            </Link>
          );
        }

        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange?.(item.id)}
            className={`cursor-pointer ${baseClasses}`}
          >
            {content}
          </button>
        );
      })}
    </div>
  );
}
