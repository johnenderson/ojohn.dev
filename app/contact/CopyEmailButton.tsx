'use client';

import { useEffect, useRef, useState } from 'react';

import { faCheck, faCopy } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

type Status = 'idle' | 'copied' | 'failed';

const RESET_AFTER_MS = 2500;

/** Fallback para navegadores sem Clipboard API ou fora de contexto seguro. */
function copyWithSelection(text: string): boolean {
  const field = document.createElement('textarea');
  field.value = text;
  field.setAttribute('readonly', '');
  field.style.position = 'fixed';
  field.style.opacity = '0';
  document.body.appendChild(field);
  field.select();
  try {
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(field);
  }
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return copyWithSelection(text);
  }
}

/**
 * Único trecho de cliente da página. O endereço continua visível e com
 * `mailto:` ao lado, então sem JS ou com a cópia bloqueada a pessoa ainda
 * consegue usá-lo.
 */
export const CopyEmailButton = ({ text }: { text: string }) => {
  const [status, setStatus] = useState<Status>('idle');
  const timeout = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      clearTimeout(timeout.current);
    };
  }, []);

  const handleClick = async () => {
    const ok = await copyText(text);
    // A cópia é assíncrona: se o botão saiu da tela, não arma timeout novo.
    if (!mounted.current) return;
    setStatus(ok ? 'copied' : 'failed');
    clearTimeout(timeout.current);
    timeout.current = setTimeout(() => setStatus('idle'), RESET_AFTER_MS);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-md border border-site-border px-3 text-sm font-medium text-site-foreground transition-colors hover:border-site-primary hover:text-site-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-site-primary"
      >
        <FontAwesomeIcon
          icon={status === 'copied' ? faCheck : faCopy}
          aria-hidden="true"
          className="size-3.5"
        />
        Copiar e-mail
      </button>
      <span role="status" aria-live="polite" className="text-sm">
        {status === 'copied' ? 'Copiado!' : null}
        {status === 'failed'
          ? 'Não consegui copiar. Selecione o endereço acima.'
          : null}
      </span>
    </>
  );
};
