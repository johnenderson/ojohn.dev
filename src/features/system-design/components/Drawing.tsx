import drawings from './drawings.json';

/*
 * Desenhos do System Design Casebook, de Arman Ajabkhani (armantik.com),
 * sob CC BY 4.0, com rótulos traduzidos e cores do ojohn.dev.
 * drawings.json contém só <path>, <circle>, <text> e <tspan>.
 */
export const Drawing = ({ id, caption }: { id: string; caption: string }) => (
  <figure className="my-6 overflow-x-auto">
    <svg
      viewBox="0 0 480 300"
      role="img"
      aria-label={caption}
      className="sd-drawing w-full min-w-[30rem]"
      dangerouslySetInnerHTML={{
        __html: drawings[id as keyof typeof drawings],
      }}
    />
    <figcaption className="text-center text-sm text-site-body-muted">
      {caption}
    </figcaption>
  </figure>
);
