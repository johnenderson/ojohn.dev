import { ImageTile, ImageTileTooltip } from './ImageTile';
import type { SpotifyLibraryItem } from '@/types/Spotify';

/** Capa de programa ou audiolivro, no visual do `ArtistCard`. */
export const CoverCard = ({
  item,
  index,
}: {
  item: SpotifyLibraryItem;
  index: number;
}) => (
  <ImageTile
    href={item.url}
    label={item.name}
    imageUrl={item.imageUrl}
    ariaLabel={item.subtitle ? `${item.name}, ${item.subtitle}` : item.name}
    tooltip={
      <ImageTileTooltip title={item.name}>{item.subtitle}</ImageTileTooltip>
    }
    index={index}
  />
);

/**
 * Faixa de capas da biblioteca (audiolivros e programas juntos), na largura
 * da seção: capas menores, em quantas colunas couberem.
 */
export const CoverGrid = ({ items }: { items: SpotifyLibraryItem[] }) => (
  <div className="grid grid-cols-4 gap-3 sm:grid-cols-6 lg:grid-cols-8">
    {items.map((item, index) => (
      <CoverCard key={item.id} item={item} index={index} />
    ))}
  </div>
);
