import { ReactNode } from 'react';

/** Título (h3) dos blocos dentro de uma seção da /now. */
export const SubsectionTitle = ({
  id,
  children,
}: {
  id?: string;
  children: ReactNode;
}) => (
  <h3 id={id} className="m-0 mb-5 text-lg font-bold text-site-foreground">
    {children}
  </h3>
);
