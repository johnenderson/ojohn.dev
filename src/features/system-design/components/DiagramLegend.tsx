/* Legenda dos diagramas, da ficha de escala da fonte (ver NOTICE.md). */

const SHAPES = [
  ['Serviço', 'código sem estado'],
  ['Armazenamento', 'banco, cache'],
  ['Fila', 'buffer'],
  ['Externo', 'CDN, DNS, PSP'],
  ['Cliente', 'navegador, app'],
] as const;

const LINES = [
  ['requisição', 'var(--site-body-muted)', undefined],
  ['acrescentado neste passo', 'var(--sd-b)', undefined],
  ['caminho em foco', 'var(--sd-r)', undefined],
  ['assíncrono', 'var(--site-body-muted)', '5 4'],
] as const;

const Shape = ({ kind }: { kind: number }) => {
  const line = {
    fill: 'none',
    stroke: 'var(--site-body-muted)',
    strokeWidth: 1.5,
  };
  return (
    <svg viewBox="0 0 120 44" className="h-11 w-30" aria-hidden="true">
      {kind === 1 ? (
        <>
          <path d="M2 8v28c0 8 116 8 116 0V8" {...line} />
          <ellipse cx="60" cy="8" rx="58" ry="6" {...line} />
        </>
      ) : (
        <rect
          x="2"
          y="2"
          width="116"
          height="40"
          rx={kind === 4 ? 18 : 4}
          strokeDasharray={kind === 3 ? '5 4' : undefined}
          {...line}
        />
      )}
      {kind === 2 ? <path d="M98 2v40M108 2v40" {...line} /> : null}
    </svg>
  );
};

export const DiagramLegend = () => (
  <figure className="sd-sim my-6 flex flex-col gap-3 rounded-md border border-site-border-muted bg-site-card p-4">
    <ul className="m-0 flex list-none flex-wrap gap-3 p-0 text-sm">
      {SHAPES.map(([name, detail], kind) => (
        <li key={name} className="m-0 flex flex-col items-center">
          <Shape kind={kind} />
          <strong className="text-site-foreground">{name}</strong>
          <span className="text-xs text-site-body-muted">{detail}</span>
        </li>
      ))}
    </ul>
    <ul className="m-0 flex list-none flex-wrap gap-4 p-0 text-xs">
      {LINES.map(([name, color, dash]) => (
        <li key={name} className="m-0 flex items-center gap-2">
          <svg viewBox="0 0 40 8" className="h-2 w-10" aria-hidden="true">
            <path
              d="M0 4h40"
              stroke={color}
              strokeWidth="2"
              strokeDasharray={dash}
            />
          </svg>
          {name}
        </li>
      ))}
    </ul>
    <figcaption className="text-sm text-site-body-muted">
      <strong>Como ler os diagramas deste guia.</strong> As formas dizem o que o
      componente é. O azul marca o que o passo atual acrescenta, o vermelho
      marca o caminho em discussão e as linhas tracejadas são assíncronas.
    </figcaption>
  </figure>
);
