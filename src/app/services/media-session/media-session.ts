import { Injectable } from '@angular/core';
import {
  MediaSession,
  MediaSessionAction,
  MediaSessionPlaybackState,
} from '@capawesome-team/capacitor-media-session';
import { AudioPlayer } from '@capawesome-team/capacitor-audio-player';
import type { PluginListenerHandle } from '@capacitor/core';

@Injectable({
  providedIn: 'root',
})
export class MediaSessionService {
  private actionListener?: PluginListenerHandle;

  /** Set media metadata (title, artist, album, artwork) */
  async setMetadata(opts: {
    title: string;
    artist: string;
    album: string;
    artwork: { src: string; sizes?: string; type?: string }[];
  }) {
    await MediaSession.setMetadata(opts);
  }

  /** Register default media session action handlers */
  async registerDefaultHandlers() {
    const actions = [
      MediaSessionAction.Play,
      MediaSessionAction.Pause,
      MediaSessionAction.SeekBackward,
      MediaSessionAction.SeekForward,
      MediaSessionAction.SeekTo,
      MediaSessionAction.Stop,
    ];

    for (const action of actions) {
      try {
        await MediaSession.registerActionHandler({ action });
      } catch (err) {
        console.warn('Failed to register handler for', action, err);
      }
    }
  }

  /** Listen for media hardware/notification actions (Play/Pause/Seek/Stop) */
  async addActionListener() {
    if (this.actionListener) return; // avoid duplicates

    this.actionListener = await MediaSession.addListener(
      'action',
      async (event) => {
        switch (event.action) {
          case MediaSessionAction.Play:
            await AudioPlayer.resume();
            await this.setPlaybackState(MediaSessionPlaybackState.Playing);
            break;

          case MediaSessionAction.Pause:
            await AudioPlayer.pause();
            await this.setPlaybackState(MediaSessionPlaybackState.Paused);
            break;

          case MediaSessionAction.SeekBackward: {
            const { position } = await AudioPlayer.getCurrentPosition();
            const offset = (event.seekOffset ?? 10) * 1000; // 10s default
            await AudioPlayer.seekTo({ position: Math.max(0, position - offset) });
            break;
          }

          case MediaSessionAction.SeekForward: {
            const { position } = await AudioPlayer.getCurrentPosition();
            const { duration } = await AudioPlayer.getDuration();
            const offset = (event.seekOffset ?? 10) * 1000;
            await AudioPlayer.seekTo({ position: Math.min(duration, position + offset) });
            break;
          }

          case MediaSessionAction.SeekTo:
            if (event.seekTime !== undefined) {
              await AudioPlayer.seekTo({ position: event.seekTime * 1000 });
            }
            break;

          case MediaSessionAction.Stop:
            await AudioPlayer.stop();
            await this.setPlaybackState(MediaSessionPlaybackState.None);
            break;
        }
      }
    );
  }

  /** Set playback state (Playing, Paused, etc.) */
  async setPlaybackState(state: MediaSessionPlaybackState) {
    await MediaSession.setPlaybackState({ playbackState: state });
  }

  /** Update playback progress */
  async setPositionState(opts: {
    duration: number;
    playbackRate?: number;
    position?: number;
  }) {
    await MediaSession.setPositionState(opts);
  }

  /** Clean up listeners */
  async removeAllListeners() {
    try {
      await MediaSession.removeAllListeners();
      this.actionListener = undefined;
    } catch (e) {
      console.warn('Failed to remove listeners', e);
    }
  }
}
