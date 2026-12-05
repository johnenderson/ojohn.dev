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

/** Grade de 3 colunas de capas da biblioteca. */
export const CoverGrid = ({ items }: { items: SpotifyLibraryItem[] }) => (
  <div className="grid grid-cols-3 gap-3">
    {items.map((item, index) => (
      <CoverCard key={item.id} item={item} index={index} />
    ))}
  </div>
);
