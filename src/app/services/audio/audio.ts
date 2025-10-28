import { Injectable } from '@angular/core';
import { AudioPlayer } from '@capawesome-team/capacitor-audio-player';
import {
  Filesystem,
  Directory as FilesystemDirectory,
} from '@capacitor/filesystem';
import { MediaSessionPlaybackState } from '@capawesome-team/capacitor-media-session';
import { MediaSessionService } from '../media-session/media-session';
// import { CapacitorHttp, HttpResponse } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class AudioService {
  private duration = 0;

  constructor(private mediaSession: MediaSessionService) {}

  /** 🎧 Play from bundled web asset */
  async playFromWebAsset() {
    await AudioPlayer.play({
      src: '/assets/audio.mp3',
      loop: false,
      volume: 100,
      position: 0,
    });

    await this.syncMetadata();
  }

  /** 📱 Play from native device storage file */
  async playFromNativeFile() {
    const { uri } = await Filesystem.getUri({
      directory: FilesystemDirectory.Documents,
      path: 'audio.mp3',
    });

    await AudioPlayer.play({
      uri,
      loop: false,
      volume: 100,
      position: 0,
    });

    await this.syncMetadata();
  }

  /** 🌐 Play from a remote or blob source */
  async play(url: string) {
    // const response = await fetch(url);
    // const blob = await response.blob();

    // const response = await Http.get({ url: fileUrl, responseType: 'blob' });
    const options = {
      url,
      // responseType: 'arraybuffer', // important for binary data like audio
    };
    // // Fetch the file natively (CORS-safe)
    // const response: HttpResponse = await CapacitorHttp.get(options);

    // // Convert the data into a Blob
    // const blob = new Blob([response.data], { type: 'audio/ogg' });

    await AudioPlayer.play({
      // blob,
      src: url,
      loop: false,
      volume: 100,
      position: 0,
    });

    await this.syncMetadata();
  }

  /** 🧠 Sync metadata with media session */
  private async syncMetadata() {
    const { duration } = await AudioPlayer.getDuration();
    this.duration = duration;

    await this.mediaSession.setMetadata({
      title: 'Demo Track',
      artist: 'Unknown Artist',
      album: 'Demo Album',
      artwork: [
        {
          src: 'https://placehold.co/512x512',
          sizes: '512x512',
          type: 'image/png',
        },
      ],
    });

    await this.mediaSession.setPositionState({
      duration: duration / 1000, // Convert to seconds
      position: 0,
      playbackRate: 1,
    });

    await this.mediaSession.registerDefaultHandlers();
    await this.mediaSession.addActionListener();
  }

  async pause() {
    await AudioPlayer.pause();
    await this.mediaSession.setPlaybackState(MediaSessionPlaybackState.Paused);
  }

  async resume() {
    await AudioPlayer.resume();
    await this.mediaSession.setPlaybackState(MediaSessionPlaybackState.Playing);
  }

  async stop() {
    await AudioPlayer.stop();
    await this.mediaSession.setPlaybackState(MediaSessionPlaybackState.None);
  }

  async seekTo(seconds: number) {
    await AudioPlayer.seekTo({ position: seconds * 1000 });
    await this.mediaSession.setPositionState({
      duration: this.duration / 1000,
      position: seconds,
      playbackRate: 1,
    });
  }

  async setVolume(volume: number) {
    await AudioPlayer.setVolume({ volume });
  }

  async getCurrentPosition() {
    const { position } = await AudioPlayer.getCurrentPosition();
    return position;
  }

  async getDuration() {
    const { duration } = await AudioPlayer.getDuration();
    return duration;
  }

  async isPlaying() {
    const { isPlaying } = await AudioPlayer.isPlaying();
    return isPlaying;
  }
}
