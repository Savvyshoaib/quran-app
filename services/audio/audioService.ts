import { createAudioPlayer, setAudioModeAsync, type AudioPlayer, type AudioStatus } from 'expo-audio';
import { getReciter } from './reciters';

function pad3(n: number): string {
  return String(n).padStart(3, '0');
}

/** Builds a per-ayah recitation URL from everyayah.com's public CDN. */
export function getAyahAudioUrl(reciterId: string, surahNumber: number, ayahNumber: number): string {
  const reciter = getReciter(reciterId);
  return `https://everyayah.com/data/${reciter.audioFolder}/${pad3(surahNumber)}${pad3(ayahNumber)}.mp3`;
}

export type PlaybackStatusListener = (status: AudioStatus) => void;

/**
 * Thin wrapper around expo-audio so the rest of the app never touches the
 * Audio API directly (spec §10 background/lock-screen audio architecture).
 * Methods stay `async` even where the underlying expo-audio call is
 * synchronous, so callers (store/audioStore.ts) don't need to change.
 */
class AudioPlayerService {
  private player: AudioPlayer | null = null;
  private removeListener: (() => void) | null = null;

  async configure() {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'duckOthers',
    });
  }

  async play(url: string, onStatusUpdate?: PlaybackStatusListener) {
    await this.unload();
    const player = createAudioPlayer({ uri: url });
    this.player = player;
    if (onStatusUpdate) {
      const subscription = player.addListener('playbackStatusUpdate', onStatusUpdate);
      this.removeListener = () => subscription.remove();
    }
    player.play();
  }

  async pause() {
    this.player?.pause();
  }

  async resume() {
    this.player?.play();
  }

  async seekTo(millis: number) {
    await this.player?.seekTo(millis / 1000);
  }

  async setRate(rate: number) {
    this.player?.setPlaybackRate(rate);
  }

  async unload() {
    this.removeListener?.();
    this.removeListener = null;
    if (this.player) {
      this.player.remove();
      this.player = null;
    }
  }
}

export const audioPlayerService = new AudioPlayerService();
