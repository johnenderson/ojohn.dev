'use client';

import { useState } from 'react';

// Só fala com o YouTube depois do clique, e pelo domínio sem cookies.
export const YouTubeEmbed = ({ id, title }: { id: string; title: string }) => {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="my-6 aspect-video overflow-hidden rounded-md border border-site-border-muted bg-site-card">
      {loaded ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
          className="size-full border-0"
        />
      ) : (
        <button
          type="button"
          onClick={() => setLoaded(true)}
          className="size-full cursor-pointer bg-transparent p-4 text-base font-medium text-site-foreground hover:text-site-primary-hover focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-site-primary"
        >
          ▶ Reproduzir: {title}
          <span className="mt-2 block text-sm font-normal text-site-body-muted">
            Seu navegador só acessa o YouTube depois do clique.
          </span>
        </button>
      )}
    </div>
  );
};
