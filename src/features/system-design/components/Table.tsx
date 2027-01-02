import {
  Children,
  isValidElement,
  type ReactElement,
  type ReactNode,
  type TableHTMLAttributes,
} from 'react';

type Node = ReactElement<{ children?: ReactNode }>;

const elements = (node: ReactNode) =>
  Children.toArray(node).filter((child): child is Node =>
    isValidElement(child),
  );

const text = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) =>
      isValidElement(child)
        ? text((child as Node).props.children)
        : String(child),
    )
    .join('');

/*
 * Tabela das fichas. Com três colunas ou mais e frases nas células, cada linha
 * vira um cartão no celular, rotulado pelo cabeçalho (estilos em globals.css).
 */
export const Table = ({
  children,
  ...props
}: TableHTMLAttributes<HTMLTableElement>) => {
  const [head, body] = elements(children);
  const labels = elements(
    elements(head?.props.children)[0]?.props.children,
  ).map((cell) => text(cell.props.children));
  const rows = elements(body?.props.children).map((row) =>
    elements(row.props.children),
  );
  const stack =
    labels.length > 2 &&
    rows.some((cells) =>
      cells.some((cell) => text(cell.props.children).length > 40),
    );

  return (
    <table {...props} className={stack ? 'sd-table sd-stack' : 'sd-table'}>
      {head}
      <tbody>
        {rows.map((cells, row) => (
          <tr key={row}>
            {cells.map((cell, column) => (
              <td key={column} data-label={labels[column]}>
                {cell.props.children}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
};
