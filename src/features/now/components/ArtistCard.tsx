import { ImageTile, ImageTileTooltip } from './ImageTile';
import { MusicArtist } from '@/types/Music';

export const ArtistCard = ({
  artist,
  index,
}: {
  artist: MusicArtist;
  index: number;
}) => (
  <ImageTile
    href={
      artist.imageSource === 'spotify' && artist.spotifyUrl
        ? artist.spotifyUrl
        : artist.url
    }
    label={artist.name}
    imageUrl={artist.imageUrl}
    ariaLabel={
      artist.playcount === null
        ? `${artist.name}, número ${index + 1} do mês`
        : `${artist.name}, ${artist.playcount} plays no mês`
    }
    tooltip={
      <ImageTileTooltip title={artist.name}>
        {artist.playcount === null ? (
          <>
            <span className="text-site-foreground">#{index + 1}</span> do mês
          </>
        ) : (
          <>
            <span className="text-site-foreground">{artist.playcount}</span>{' '}
            plays
          </>
        )}
      </ImageTileTooltip>
    }
    index={index}
  />
);
