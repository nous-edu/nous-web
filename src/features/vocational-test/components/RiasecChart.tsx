import { Badge, Card } from "@/shared/ui";
import { MAX_AREA_SCORE, RIASEC_META, RIASEC_ORDER } from "../constants";
import type { RiasecArea, RiasecScores } from "../types";

export interface RiasecChartProps {
  scores: RiasecScores;
  topAreas: RiasecArea[];
}

const CENTER_X = 140;
const CENTER_Y = 135;
const MAX_RADIUS = 90;
const GRID_LEVELS = [0.25, 0.5, 0.75, 1];

function getPoint(index: number, radius: number): { x: number; y: number } {
  const angle = (Math.PI * 2 * index) / RIASEC_ORDER.length - Math.PI / 2;
  return {
    x: Number((CENTER_X + radius * Math.cos(angle)).toFixed(2)),
    y: Number((CENTER_Y + radius * Math.sin(angle)).toFixed(2)),
  };
}

function buildPolygonPoints(radii: number[]): string {
  return radii
    .map((radius, index) => {
      const point = getPoint(index, radius);
      return `${point.x},${point.y}`;
    })
    .join(" ");
}

/**
 * Gráfico hexagonal SVG y desglose de puntajes del perfil RIASEC (sin librerías externas).
 */
export function RiasecChart({ scores, topAreas }: RiasecChartProps) {
  const maxObserved = Math.max(
    MAX_AREA_SCORE,
    ...RIASEC_ORDER.map((area) => scores[area] ?? 0),
  );

  const scorePoints = buildPolygonPoints(
    RIASEC_ORDER.map(
      (area) => ((scores[area] ?? 0) / maxObserved) * MAX_RADIUS,
    ),
  );

  const summaryLabel = RIASEC_ORDER.map(
    (area) =>
      `${RIASEC_META[area].label}: ${scores[area] ?? 0} de ${maxObserved}`,
  ).join(", ");

  return (
    <Card padding="lg" className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-navy-900">Tu perfil RIASEC</h2>
        <p className="mt-1 text-sm text-ink-secondary">
          Distribución de tus intereses en las 6 dimensiones vocacionales.
        </p>
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[280px_1fr]">
        <div className="mx-auto w-full max-w-[280px]">
          <svg
            viewBox="0 0 280 270"
            role="img"
            aria-label={`Gráfico de perfil RIASEC. ${summaryLabel}`}
            className="h-auto w-full"
          >
            {GRID_LEVELS.map((level) => (
              <polygon
                key={level}
                points={buildPolygonPoints(
                  RIASEC_ORDER.map(() => MAX_RADIUS * level),
                )}
                fill="none"
                stroke="var(--color-border-subtle)"
                strokeWidth="1"
              />
            ))}

            {RIASEC_ORDER.map((area, index) => {
              const outer = getPoint(index, MAX_RADIUS);
              const labelPoint = getPoint(index, MAX_RADIUS + 20);
              const isTop = topAreas.includes(area);

              return (
                <g key={area}>
                  <line
                    x1={CENTER_X}
                    y1={CENTER_Y}
                    x2={outer.x}
                    y2={outer.y}
                    stroke="var(--color-border-subtle)"
                    strokeWidth="1"
                  />
                  <text
                    x={labelPoint.x}
                    y={labelPoint.y}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className={`text-xs font-bold ${
                      isTop ? "fill-mint-600" : "fill-navy-900"
                    }`}
                  >
                    {area}
                  </text>
                </g>
              );
            })}

            <polygon
              points={scorePoints}
              fill="var(--color-mint-500)"
              fillOpacity="0.28"
              stroke="var(--color-mint-600)"
              strokeWidth="2.5"
              strokeLinejoin="round"
            />

            {RIASEC_ORDER.map((area, index) => {
              const point = getPoint(
                index,
                ((scores[area] ?? 0) / maxObserved) * MAX_RADIUS,
              );
              const isTop = topAreas.includes(area);
              return (
                <circle
                  key={`dot-${area}`}
                  cx={point.x}
                  cy={point.y}
                  r={isTop ? 5 : 3.5}
                  fill={
                    isTop ? "var(--color-navy-900)" : "var(--color-mint-600)"
                  }
                />
              );
            })}
          </svg>
        </div>

        <dl className="space-y-3">
          {RIASEC_ORDER.map((area) => {
            const value = scores[area] ?? 0;
            const percent = Math.round((value / maxObserved) * 100);
            const isTop = topAreas.includes(area);
            const meta = RIASEC_META[area];

            return (
              <div key={area} className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                    <span>
                      {meta.label} ({area})
                    </span>
                    {isTop ? <Badge variant="mint">Principal</Badge> : null}
                  </dt>
                  <dd className="text-xs font-medium text-ink-secondary">
                    {value} / {maxObserved}
                  </dd>
                </div>

                <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all ${
                      isTop ? "bg-mint-600" : "bg-navy-700"
                    }`}
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            );
          })}
        </dl>
      </div>
    </Card>
  );
}
