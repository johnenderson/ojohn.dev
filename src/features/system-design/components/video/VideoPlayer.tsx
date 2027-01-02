'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { useWidth } from '../sims/chart';
import { SimTitle, buttonClass } from '../sims/kit';
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons';

import {
  VIDEOS,
  type Node,
  type Scene,
  type Video,
  type VideoName,
} from './scenes';

const STEP = 900; // ms de cada passo da bolinha

const noSubscribe = () => () => {};

const words = (value?: string) => value?.split(' ').filter(Boolean) ?? [];

const duration = (scene: Scene) =>
  Math.max(
    4000,
    scene.caption.split(' ').length * 330,
    words(scene.flow).length * STEP + 800,
  );

const timestamp = (ms: number) => {
  const seconds = Math.round(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
};

// Estado acumulado até a cena pedida.
const stateAt = (video: Video, index: number) => {
  const visible = new Set<string>();
  const removed = new Set<string>();
  let labels: Record<string, string> = {};
  let cut = '';
  for (const scene of video.scenes.slice(0, index + 1)) {
    words(scene.add).forEach((id) => visible.add(id));
    words(scene.remove).forEach((id) => removed.add(id));
    labels = { ...labels, ...scene.labels };
    cut = scene.cut ?? cut;
  }
  return { visible, removed, labels, cut };
};

type Layout = {
  nodes: Record<string, Node>;
  edges: Video['edges'];
  narrow: boolean;
};

const layoutFor = (video: Video, narrow: boolean): Layout => ({
  narrow,
  nodes: narrow
    ? Object.fromEntries(
        Object.entries(video.nodes).map(([id, node]) => {
          const [x, y] = video.narrow.nodes[id];
          return [id, { ...node, x, y }];
        }),
      )
    : video.nodes,
  edges: video.edges,
});

const geometry = (video: Video, layout: Layout, id: string) => {
  const { from, to, bend = 0 } = layout.edges[id];
  const [bx, by] = layout.narrow
    ? video.narrow.bends?.[id] ?? [0, bend]
    : [0, bend];
  const a = layout.nodes[from];
  const b = layout.nodes[to];
  const control = { x: (a.x + b.x) / 2 + bx, y: (a.y + b.y) / 2 + by };
  const at = (t: number) => ({
    x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * control.x + t ** 2 * b.x,
    y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * control.y + t ** 2 * b.y,
  });
  return {
    d: `M${a.x} ${a.y} Q${control.x} ${control.y} ${b.x} ${b.y}`,
    at,
  };
};

// O quadro abraça o diagrama inteiro, para não sobrar vazio.
const viewBox = (video: Video, layout: Layout) => {
  const ys = [
    ...Object.values(layout.nodes).flatMap(({ y }) => [y - 29, y + 29]),
    ...Object.keys(layout.edges).map(
      (id) => geometry(video, layout, id).at(0.5).y - 20,
    ),
  ];
  const top = Math.min(...ys);
  return `0 ${top} ${layout.narrow ? 340 : 640} ${Math.max(...ys) - top}`;
};

export const VideoPlayer = ({ name }: { name: VideoName }) => {
  const video = VIDEOS[name];
  const durations = useMemo(() => video.scenes.map(duration), [video]);
  const total = durations.reduce((a, b) => a + b, 0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const container = useRef<HTMLDivElement>(null);
  const [diagram, width] = useWidth();
  const layout = layoutFor(video, width < 520);
  const size = layout.narrow ? 106 : 116;
  // O iPhone não tem tela cheia para elementos.
  const canFullscreen = useSyncExternalStore(
    noSubscribe,
    () => document.fullscreenEnabled,
    () => false,
  );

  useEffect(() => {
    if (!playing) return;
    const timer = setInterval(
      () => setTime((t) => Math.min(total, t + 50 * speed)),
      50,
    );
    return () => clearInterval(timer);
  }, [playing, speed, total]);

  const running = playing && time < total;

  const startOf = (index: number) =>
    durations.slice(0, index).reduce((a, b) => a + b, 0);
  const found = durations.findIndex((_, i) => time < startOf(i + 1));
  const index = found < 0 ? durations.length - 1 : found;
  const scene = video.scenes[index];
  const elapsed = time - startOf(index);
  const { visible, removed, labels, cut } = stateAt(video, index);
  const highlighted = words(scene.highlight);
  const step = words(scene.flow)[Math.floor(elapsed / STEP)];
  const progress = (elapsed % STEP) / STEP;

  const toggle = () => {
    if (time >= total) setTime(0);
    setPlaying(!running);
  };

  return (
    <div
      ref={container}
      className="sd-sim my-8 flex flex-col gap-3 rounded-md border border-site-border-muted bg-site-card p-4 [&:fullscreen]:justify-center [&:fullscreen]:overflow-auto [&:fullscreen]:bg-site-background"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <SimTitle icon={faCirclePlay}>Vídeo: {video.title}</SimTitle>
        {scene.tradeoff ? (
          <span
            className="font-mono text-xs tracking-wider uppercase"
            style={{ color: 'var(--sd-o)' }}
          >
            Tradeoff
          </span>
        ) : null}
      </div>
      <div
        ref={diagram}
        className="[:fullscreen_&]:min-h-0 [:fullscreen_&]:flex-1"
      >
        <svg
          viewBox={viewBox(video, layout)}
          role="img"
          aria-label={`Diagrama animado: ${video.title}`}
          className="mx-auto block w-full cursor-pointer [:fullscreen_&]:h-full"
          fill="none"
          onClick={toggle}
        >
          {Object.entries(video.edges).map(([id, { label }]) => {
            if (!visible.has(id)) return null;
            const { d, at } = geometry(video, layout, id);
            const middle = at(0.5);
            const node = layout.edges[id];
            // Em aresta vertical o rótulo vai ao lado, para a linha não cortá-lo.
            const vertical =
              layout.nodes[node.from].x === layout.nodes[node.to].x;
            const gone = removed.has(node.from) || removed.has(node.to);
            const centered =
              layout.narrow && video.narrow.centered?.includes(id);
            const stroke =
              cut === id
                ? 'var(--sd-r)'
                : highlighted.includes(id)
                ? 'var(--sd-o)'
                : 'var(--site-body-muted)';
            return (
              <g key={id} opacity={gone ? 0.15 : 1}>
                <path
                  d={d}
                  stroke={stroke}
                  strokeWidth={highlighted.includes(id) ? 2.5 : 1.2}
                  strokeDasharray={cut === id ? '6 6' : undefined}
                />
                <text
                  x={middle.x + (vertical && !centered ? 8 : 0)}
                  y={middle.y + (centered ? 4 : -6)}
                  textAnchor={vertical && !centered ? 'start' : 'middle'}
                  // Contorno na cor do painel: a linha não risca o texto.
                  paintOrder="stroke"
                  stroke="var(--site-card)"
                  strokeWidth={4}
                  fontSize={12}
                  fill="var(--site-body-muted)"
                >
                  {labels[id] ?? label}
                </text>
              </g>
            );
          })}
          {step?.split('+').map((token) => {
            const reverse = token.endsWith('<');
            const id = reverse ? token.slice(0, -1) : token;
            const point = geometry(video, layout, id).at(
              reverse ? 1 - progress : progress,
            );
            return (
              <circle
                key={token}
                cx={point.x}
                cy={point.y}
                r={7}
                fill="var(--sd-b)"
              />
            );
          })}
          {Object.entries(layout.nodes).map(([id, node]) => {
            // O que ainda não entrou em cena fica esboçado.
            const pending = !visible.has(id);
            const [title, detail] = labels[id]
              ? labels[id].split('|')
              : [node.label, node.detail];
            const on = highlighted.includes(id);
            return (
              <g key={id} opacity={pending ? 0.2 : removed.has(id) ? 0.35 : 1}>
                <rect
                  x={node.x - size / 2}
                  y={node.y - 25}
                  width={size}
                  strokeDasharray={pending ? '4 4' : undefined}
                  height={50}
                  rx={8}
                  fill="var(--site-background)"
                  stroke={on ? 'var(--sd-o)' : 'var(--site-body-muted)'}
                  strokeWidth={on ? 2.5 : 1.2}
                />
                <text
                  x={node.x}
                  y={node.y + (detail ? -2 : 5)}
                  textAnchor="middle"
                  fontSize={14}
                  fontWeight={700}
                  fill="var(--site-foreground)"
                >
                  {title}
                </text>
                <text
                  x={node.x}
                  y={node.y + 15}
                  textAnchor="middle"
                  fontSize={11}
                  fill="var(--site-body-muted)"
                >
                  {detail}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      <p aria-live="polite" className="m-0 min-h-16 text-base text-site-body">
        {scene.caption}
      </p>
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <button type="button" onClick={toggle} className={buttonClass(true)}>
          {running ? 'Pausar' : time >= total ? 'Repetir' : 'Reproduzir'}
        </button>
        <div className="flex min-w-32 flex-1 gap-1">
          {video.scenes.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Parte ${i + 1}`}
              onClick={() => setTime(startOf(i))}
              className="flex h-11 min-w-6 cursor-pointer items-center border-0 bg-transparent p-0"
              style={{ flexGrow: durations[i] }}
            >
              <span
                className="h-2 w-full rounded-sm"
                style={{
                  background: `linear-gradient(to right, var(--sd-b) ${
                    Math.max(
                      0,
                      Math.min(1, (time - startOf(i)) / durations[i]),
                    ) * 100
                  }%, var(--site-border-muted) 0)`,
                }}
              />
            </button>
          ))}
        </div>
        <span className="font-mono text-xs text-site-body-muted">
          {timestamp(time)} / {timestamp(total)}
        </span>
        <button
          type="button"
          aria-label={`Velocidade ${speed}×`}
          onClick={() =>
            setSpeed((s) => (s === 1 ? 1.5 : s === 1.5 ? 0.75 : 1))
          }
          className={buttonClass()}
        >
          {speed}×
        </button>
        {canFullscreen ? (
          <button
            type="button"
            onClick={() =>
              document.fullscreenElement
                ? document.exitFullscreen()
                : container.current?.requestFullscreen()
            }
            className={buttonClass()}
          >
            Tela cheia
          </button>
        ) : null}
      </div>
    </div>
  );
};
