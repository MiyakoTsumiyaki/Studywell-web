import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Api } from './api';

export interface MoodScores {
  happy: number;
  sad: number;
  angry: number;
  fearful: number;
  
  surprised: number;
  neutral: number;
}
// Tuning: this model under-reports negative expressions, so they get a boost.
// Keep these numbers the same in MoodLabel.java on the backend.
const NEUTRAL_WEIGHT = 0.6;
const SAD_BOOST = 1.8;
const STRESS_BOOST = 2.5;

function weighted(s: {
  happy: number; neutral: number; surprised: number;
  sad: number; angry: number; fearful: number;
}): Record<string, number> {

  // confusion often looks like surprise mixed with a negative expression
  const confusion = Math.min(s.surprised, s.angry + s.sad + s.fearful);

  return {
    Happy: s.happy,
    Calm: s.neutral * NEUTRAL_WEIGHT,
    Okay: s.surprised - confusion,
    Sad: s.sad * SAD_BOOST,
    Stressed: (s.angry + s.fearful + confusion) * STRESS_BOOST
  };
}

export function moodLabel(s: {
  happy: number; neutral: number; surprised: number;
  sad: number; angry: number; fearful: number;
}): string {
  return Object.entries(weighted(s)).sort((a, b) => b[1] - a[1])[0][0];
}

// For showing on screen: how the five moods share 100%
export function moodPercentages(s: {
  happy: number; neutral: number; surprised: number;
  sad: number; angry: number; fearful: number;
}): Record<string, number> {
  const w = weighted(s);
  const total = Object.values(w).reduce((a, b) => a + b, 0) || 1;

  return Object.fromEntries(
    Object.entries(w).map(([name, value]) => [name, Math.round((value / total) * 100)])
  );
}
export function moodLabelFromEntity(m: any): string {
  return moodLabel({
    happy: m.happyScore ?? 0,
    neutral: m.neutralScore ?? 0,
    surprised: m.surprisedScore ?? 0,
    sad: m.sadScore ?? 0,
    angry: m.angryScore ?? 0,
    fearful: m.fearfulScore ?? 0
  });
}

@Injectable({
  providedIn: 'root',
})
export class FaceScan {

  private faceapi: any = null;
  private modelsLoaded = false;
  private busy = false;
  private timerId: ReturnType<typeof setInterval> | null = null;

  constructor(private api: Api) {}

  private async loadModels(): Promise<void> {
    if (this.modelsLoaded) return;

    this.faceapi = await import('@vladmandic/face-api');
    await this.faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await this.faceapi.nets.faceExpressionNet.loadFromUri('/models');

    this.modelsLoaded = true;
  }

    // The camera the student picked, remembered in the browser
  get cameraId(): string {
    return localStorage.getItem('studywell-camera-id') ?? '';
  }

  setCameraId(id: string): void {
    if (id) {
      localStorage.setItem('studywell-camera-id', id);
    } else {
      localStorage.removeItem('studywell-camera-id');
    }
  }
  // Opens the camera briefly and reports whether it works and sees a face.
    async testCamera(): Promise<{ cameraName: string; faceFound: boolean }> {
      await this.loadModels();

      const stream = await this.openStream();

      try {
        const cameraName = stream.getVideoTracks()[0]?.label || 'your camera';

        const video = document.createElement('video');
        video.srcObject = stream;
        video.muted = true;
        video.playsInline = true;
        await video.play();

        await new Promise(resolve => setTimeout(resolve, 1200));

        const scores = await this.detect(video);

        return { cameraName, faceFound: scores !== null };
      } finally {
        stream.getTracks().forEach(track => track.stop());
      }
    }
  async listCameras(): Promise<MediaDeviceInfo[]> {
    const devices = await navigator.mediaDevices.enumerateDevices();

    return devices.filter(device => device.kind === 'videoinput');
  }

  // Opens the chosen camera, or the default one if the chosen one is gone.
  async openStream(): Promise<MediaStream> {
    const id = this.cameraId;

    if (id) {
      try {
        return await navigator.mediaDevices.getUserMedia({
          video: { deviceId: { exact: id } },
          audio: false
        });
      } catch {
        // the camera was unplugged, so fall back to the default
      }
    }

    return navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user' },
      audio: false
    });
  }

  // Reads one expression from a video that is already playing.
  async detect(video: HTMLVideoElement): Promise<MoodScores | null> {
    await this.loadModels();

    const result = await this.faceapi
      .detectSingleFace(video, new this.faceapi.TinyFaceDetectorOptions())
      .withFaceExpressions();

    if (!result) return null;

    const e = result.expressions;

    return {
      happy: e.happy,
      sad: e.sad,
      angry: e.angry + e.disgusted, // disgust counts as stress, so it goes into the angry score
      fearful: e.fearful,
      surprised: e.surprised,
      neutral: e.neutral
    };
  }

  // Opens the camera briefly, reads one expression, closes the camera.
  async scanOnce(): Promise<MoodScores | null> {
    await this.loadModels();

    const stream = await this.openStream();({
      video: { facingMode: 'user' },
      audio: false
    });

    try {
      const video = document.createElement('video');
      video.srcObject = stream;
      video.muted = true;
      video.playsInline = true;
      await video.play();

      await new Promise(resolve => setTimeout(resolve, 1200));

      return await this.detect(video);
    } finally {
      stream.getTracks().forEach(track => track.stop());
    }
  }

  save(scores: MoodScores, pomodoroSessionId: number | null = null) {
    return this.api.post<{ id: number; message: string }>('face-moods', {
      happyScore: scores.happy,
      sadScore: scores.sad,
      angryScore: scores.angry,
      fearfulScore: scores.fearful,
      surprisedScore: scores.surprised,
      neutralScore: scores.neutral,
      confidence: Math.max(...Object.values(scores)),
      pomodoroSessionId
    });
  }

    lastStatus = '';

  async scanAndSend(pomodoroSessionId: number | null): Promise<void> {
    if (this.busy) return;
    this.busy = true;
    this.lastStatus = 'Scanning your mood...';

    try {
      const scores = await this.scanOnce();

      if (!scores) {
        this.lastStatus = 'No face found in the last scan.';
        return;
      }

      await firstValueFrom(this.save(scores, pomodoroSessionId));

      const time = new Date().toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit'
      });

      this.lastStatus = `Last scan at ${time}: ${moodLabel(scores)} (saved)`;

    } catch (err: any) {
      console.warn('Face scan skipped:', err);

      this.lastStatus = err?.status
        ? `Scan could not be saved (server error ${err.status}).`
        : `Camera scan failed (${err?.name ?? 'error'}).`;
    } finally {
      this.busy = false;
    }
  }

  startScanning(pomodoroSessionId: number, intervalMinutes: number): void {
    this.stopScanning();

    void this.scanAndSend(pomodoroSessionId);

    this.timerId = setInterval(
      () => void this.scanAndSend(pomodoroSessionId),
      intervalMinutes * 60 * 1000
    );
  }

  stopScanning(): void {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }
}