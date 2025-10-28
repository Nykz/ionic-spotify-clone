import { Component, inject, OnInit, signal } from '@angular/core';
import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonButton,
  IonIcon,
  IonRange,
  IonCol,
  IonGrid,
  IonLabel,
  IonRow,
  IonCardTitle,
  IonCardSubtitle,
  IonCardContent,
  IonCardHeader,
  IonCard,
} from '@ionic/angular/standalone';
import { DecimalPipe } from '@angular/common';
import { addIcons } from 'ionicons';
import {
  pause,
  play,
  playSkipBackOutline,
  playSkipForwardOutline,
} from 'ionicons/icons';
import { AudioService } from '../services/audio/audio';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  standalone: true,
  imports: [
    IonCard,
    IonCardHeader,
    IonCardContent,
    IonCardSubtitle,
    IonCardTitle,
    IonRow,
    IonLabel,
    IonGrid,
    IonCol,
    IonRange,
    IonIcon,
    IonButton,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    DecimalPipe,
  ],
})
export class HomePage implements OnInit {
  playing = signal(false);
  position = signal(0); // in seconds
  duration = signal(0); // in seconds
  loaded = signal(false);
  isSeeking = signal(false);
  positionInterval?: any;

  private readonly sampleUrl = 'assets/audio.mp3';

  private readonly audio = inject(AudioService);

  constructor() {
    addIcons({
      playSkipForwardOutline,
      playSkipBackOutline,
      play,
      pause,
    });
  }

  ngOnInit() {
    setTimeout(() => {
      this.loadAudio();
    }, 1000);
  }

  async loadAudio() {
    try {
      // Stop existing interval if any
      if (this.positionInterval) {
        clearInterval(this.positionInterval);
        this.positionInterval = undefined;
      }

      // Play from remote URL (blob) / url
      await this.audio.play(this.sampleUrl);

      // Fetch duration in seconds
      const duration = (await this.audio.getDuration()) / 1000;
      this.duration.set(duration);

      // Poll current playback position every second
      this.positionInterval = setInterval(async () => {
        const posMs = await this.audio.getCurrentPosition();
        const position = (posMs ?? 0) / 1000;
        this.position.set(position);
      }, 1000);

      this.loaded.set(true);
      this.playing.set(true);
    } catch (error) {
      console.log(error);
    }
  }

  async onPlayPause() {
    try {
      if (this.playing()) {
        await this.audio.pause();
        this.playing.set(false);
      } else {
        if (!this.loaded()) {
          await this.loadAudio();
          return;
        }
        await this.audio.resume();
        this.playing.set(true);
      }
    } catch (error) {
      console.error('Error toggling audio:', error);
    }
  }

  async onSeek(event: any) {
    const value = event.detail.value; // seconds
    await this.audio.seekTo(value);
  }

  async jumpTo(seconds: number) {
    if (this.isSeeking()) return; // skip if already seeking

    this.isSeeking.set(true);
    try {
      const current = this.position();
      const newPos = Math.max(0, Math.min(this.duration(), current + seconds));
      await this.audio.seekTo(newPos);
      this.position.set(newPos);
    } catch (err) {
      console.error('Jump failed:', err);
    } finally {
      this.isSeeking.set(false);
    }
  }
}
