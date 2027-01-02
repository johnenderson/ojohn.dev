'use client';

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';

import { SimTitle, buttonClass } from '../sims/kit';
import { faCirclePlay } from '@fortawesome/free-solid-svg-icons';

import { VIDEOS, type Scene, type Video, type VideoName } from './scenes';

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

const geometry = (video: Video, id: string) => {
  const { from, to, bend = 0 } = video.edges[id];
  const a = video.nodes[from];
  const b = video.nodes[to];
  const control = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + bend };
  const at = (t: number) => ({
    x: (1 - t) ** 2 * a.x + 2 * (1 - t) * t * control.x + t ** 2 * b.x,
    y: (1 - t) ** 2 * a.y + 2 * (1 - t) * t * control.y + t ** 2 * b.y,
  });
  return {
    d: `M${a.x} ${a.y} Q${control.x} ${control.y} ${b.x} ${b.y}`,
    at,
  };
};

export const VideoPlayer = ({ name }: { name: VideoName }) => {
  const video = VIDEOS[name];
  const durations = useMemo(() => video.scenes.map(duration), [video]);
  const total = durations.reduce((a, b) => a + b, 0);
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const container = useRef<HTMLDivElement>(null);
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
        role="region"
        aria-label="Diagrama da animação"
        tabIndex={0}
        className="overflow-x-auto [:fullscreen_&]:min-h-0 [:fullscreen_&]:flex-1"
      >
        <svg
          viewBox="0 0 640 340"
          role="img"
          aria-label={`Diagrama animado: ${video.title}`}
          className="w-full min-w-[36rem] cursor-pointer [:fullscreen_&]:h-full [:fullscreen_&]:min-w-0"
          fill="none"
          onClick={toggle}
        >
          {Object.entries(video.edges).map(([id, { label }]) => {
            if (!visible.has(id)) return null;
            const { d, at } = geometry(video, id);
            const middle = at(0.5);
            const node = video.edges[id];
            // Em aresta vertical o rótulo vai ao lado, para a linha não cortá-lo.
            const vertical =
              video.nodes[node.from].x === video.nodes[node.to].x;
            const gone = removed.has(node.from) || removed.has(node.to);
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
                  x={middle.x + (vertical ? 8 : 0)}
                  y={middle.y - 6}
                  textAnchor={vertical ? 'start' : 'middle'}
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
            const point = geometry(video, id).at(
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
          {Object.entries(video.nodes).map(([id, node]) => {
            if (!visible.has(id)) return null;
            const [title, detail] = labels[id]
              ? labels[id].split('|')
              : [node.label, node.detail];
            const on = highlighted.includes(id);
            return (
              <g key={id} opacity={removed.has(id) ? 0.35 : 1}>
                <rect
                  x={node.x - 58}
                  y={node.y - 25}
                  width={116}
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
        <button type="button" onClick={toggle} className={buttonClass()}>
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
