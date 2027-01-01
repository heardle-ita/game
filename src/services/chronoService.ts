import { artists } from "../components/utils/artists";
import { banWords } from "../components/utils/constants";
import { getAudioPreview } from "./function";
import { ChronoSong } from "../types/interfaces/chronoSong";

interface SpotifyChronoTrack {
  id: string;
  name: string;
  preview_url?: string | null;
  artists: { name: string }[];
  album: { release_date: string };
}

function shuffled<T>(values: T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const randomIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[randomIndex]] = [result[randomIndex], result[index]];
  }
  return result;
}

async function searchArtist(
  artist: string,
  accessToken: string
): Promise<SpotifyChronoTrack[]> {
  const params = new URLSearchParams({
    q: `artist:${artist}`,
    type: "track",
    market: "IT",
    limit: "20"
  });
  const response = await fetch(
    `https://api.spotify.com/v1/search?${params.toString()}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );

  if (!response.ok) {
    throw new Error(`Spotify song search failed (${response.status}).`);
  }

  const data = await response.json();
  return data.tracks?.items || [];
}

export async function getChronoSongs(
  accessToken: string,
  excludedTrackIds: string[] = []
): Promise<ChronoSong[]> {
  const selectedArtists = shuffled(Array.from(new Set(artists))).slice(0, 30);
  const songs: ChronoSong[] = [];
  const usedTrackIds = new Set(excludedTrackIds);
  const usedArtists = new Set<string>();

  for (let offset = 0; offset < selectedArtists.length && songs.length < 10; offset += 5) {
    const artistBatch = selectedArtists.slice(offset, offset + 5);
    const results = await Promise.all(
      artistBatch.map((artist) => searchArtist(artist, accessToken))
    );
    const candidates = results
      .map((tracks) =>
        shuffled(
          tracks.filter((track) => {
            const year = Number(track.album?.release_date?.slice(0, 4));
            return (
              track.id &&
              !usedTrackIds.has(track.id) &&
              track.name &&
              track.artists?.[0]?.name &&
              !usedArtists.has(track.artists[0].name.toLowerCase()) &&
              Number.isFinite(year) &&
              year > 0 &&
              !new RegExp(banWords.join("|")).test(track.name.toLowerCase())
            );
          })
        )[0]
      )
      .filter((track): track is SpotifyChronoTrack => track !== undefined);

    const tracksWithPreviews = await Promise.all(
      candidates.map(async (track) => {
        const audioUrl = track.preview_url || (await getAudioPreview(track.id));
        if (!audioUrl) return null;

        return {
          id: track.id,
          title: track.name,
          artist: track.artists[0].name,
          year: Number(track.album.release_date.slice(0, 4)),
          audioUrl,
        };
      })
    );

    tracksWithPreviews.forEach((song) => {
      if (
        song &&
        songs.length < 10 &&
        !usedTrackIds.has(song.id) &&
        !usedArtists.has(song.artist.toLowerCase())
      ) {
        songs.push(song);
        usedTrackIds.add(song.id);
        usedArtists.add(song.artist.toLowerCase());
      }
    });
  }

  if (songs.length < 10) {
    throw new Error(
      "Impossibile trovare 10 brani con anteprima audio. Riprova tra poco."
    );
  }

  return shuffled(songs);
}
