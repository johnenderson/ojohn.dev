/** "faltam 12 min" / "faltam 1 h 05 min" — arredonda para cima o minuto. */
export const formatRemaining = (positionMs: number, durationMs: number) => {
  const minutes = Math.max(1, Math.ceil((durationMs - positionMs) / 60_000));

  if (minutes < 60) return `faltam ${minutes} min`;

  const hours = Math.floor(minutes / 60);
  return `faltam ${hours} h ${String(minutes % 60).padStart(2, '0')} min`;
};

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
