/** "54 min" / "1 h 05 min" (mínimo de 1 min). */
export const formatMinutes = (totalMinutes: number) => {
  const minutes = Math.max(1, totalMinutes);

  if (minutes < 60) return `${minutes} min`;

  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(
    2,
    '0',
  )} min`;
};

/** "faltam 12 min" — arredonda o minuto para cima. */
export const formatRemaining = (positionMs: number, durationMs: number) =>
  `faltam ${formatMinutes(Math.ceil((durationMs - positionMs) / 60_000))}`;

export const getProgressPercent = (positionMs: number, durationMs: number) =>
  durationMs > 0
    ? Math.min(100, Math.max(0, Math.round((positionMs / durationMs) * 100)))
    : 0;

/** Barra fina de progresso de episódio, na cor do Spotify. */
export const ListeningProgress = ({
  positionMs,
  durationMs,
  label,
}: {
  positionMs: number;
  durationMs: number;
  /** Nome lido por leitores de tela (o percentual entra no valor). */
  label: string;
}) => {
  const percent = getProgressPercent(positionMs, durationMs);

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-1 w-full overflow-hidden rounded-full bg-site-card-hover"
    >
      <div
        className="h-full rounded-full bg-spotify"
        style={{ width: `${percent}%` }}
      />
    </div>
  );
};
