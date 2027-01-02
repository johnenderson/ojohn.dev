'use client';

import { useState } from 'react';

import { Check, Note, Readout, Row, Segmented, Sim } from './kit';

// 120 cliques, 2 por segundo; o 25º pode chegar só aos 27 s.
const countWindows = (late: boolean, lateness: number) => {
  const counts = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 120; i += 1) {
    const happened = 0.5 * i + 0.25;
    const arrived = late && i === 24 ? 27 : happened;
    const window = Math.floor(happened / 10);
    if (arrived <= 10 * (window + 1) + lateness) counts[window] += 1;
  }
  return counts;
};

export const WindowSim = () => {
  const [late, setLate] = useState(false);
  const [lateness, setLateness] = useState(0);

  const counts = countWindows(late, lateness);
  const total = counts.reduce((a, b) => a + b, 0);

  let note =
    'Todo clique chega no horário, então o stream e o job batch concordam. O stream tem cada resposta logo depois da janela; o batch não tem nada até o minuto acabar.';
  if (!late && lateness) {
    note = `Todo clique chega no horário, então o stream e o job batch concordam. Com ${lateness} s de atraso permitido, cada contagem final do stream sai ${lateness} s depois do fim da janela, sem mudar nenhum número.`;
  } else if (late && total < 120) {
    note =
      'O clique de 12,25 s chegou aos 27 s, depois de a janela fechar aos 20 s. O stream o descartou e soma 119; o batch conta todo clique guardado e chega a 120. Permita 10 s de atraso para mantê-lo, ao preço de esperar mais por cada contagem final.';
  } else if (late) {
    note = `O clique atrasado é contado: a janela de 10 a 20 s ficou aberta até ${
      20 + lateness
    } s. Agora toda contagem final sai ${lateness} s depois.`;
  }

  return (
    <Sim
      title="Simulador: contando cliques, agora ou depois"
      intro="120 cliques chegam ao longo de um minuto, dois por segundo. O stream conta em seis janelas de 10 s conforme chegam; o job batch conta tudo depois do minuto. Faça um clique chegar atrasado e veja quem ainda o conta."
    >
      <Row>
        <Check checked={late} onChange={setLate}>
          Um clique chega cerca de 15 s atrasado
        </Check>
        <span>Atraso permitido</span>
        <Segmented
          label="Atraso permitido"
          value={lateness}
          options={[
            [0, '0 s'],
            [10, '10 s'],
            [20, '20 s'],
          ]}
          onChange={setLateness}
        />
      </Row>
      <div className="flex items-end gap-2 font-mono text-xs">
        {counts.map((count, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <span>{count}</span>
            <span
              className="w-full rounded-sm"
              style={{
                height: count * 5,
                background: count < 20 ? 'var(--sd-r)' : 'var(--sd-b)',
              }}
            />
            <span className="text-site-body-muted">
              {i * 10}–{i * 10 + 10} s
            </span>
          </div>
        ))}
      </div>
      <Readout
        items={[
          ['Stream por janela', counts.join(', ')],
          ['Total do stream', total],
          ['Cliques descartados', 120 - total],
          ['Total do batch, após 60 s', 120],
        ]}
      />
      <Note>{note}</Note>
    </Sim>
  );
};
