import { Component, ElementRef, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import {
  FaceScan,
  MoodScores,
  moodLabel,
  moodLabelFromEntity,
  moodPercentages
} from '../../services/face-scan';
import { Tips } from '../../services/tips';

interface SessionScan {
  time: string;
  mood: string;
}

interface SessionGroup {
  id: number;
  startedAt: string;
  title: string;
  summary: string;
  scans: SessionScan[];
  focusScore: number | null;
  stressScore: number | null;
}

@Component({
  selector: 'app-mood',
  imports: [],
  templateUrl: './mood.html',
  styleUrl: './mood.css',
})
export class Mood implements OnInit, OnDestroy {

  @ViewChild('cameraVideo') cameraVideo!: ElementRef<HTMLVideoElement>;

  // camera preview
  stream: MediaStream | null = null;
  cameraActive = false;
  cameraError = '';
  cameras: MediaDeviceInfo[] = [];
  selectedCameraId = '';

  // scan result
  scanning = false;
  resultEmoji = '😊';
  resultTitle = 'Waiting for Detection';
  resultText = 'Press Quick Scan to check your mood. Only the mood scores are saved, never your picture.';
  resultDetail = '';

  aiTip = '';
  tipLoading = false;

  moodHistory: any[] = [];
  sessionGroups: SessionGroup[] = [];

  dateLabel = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  moods = [
    { name: 'Happy', emoji: '😊' },
    { name: 'Calm', emoji: '😌' },
    { name: 'Okay', emoji: '😐' },
    { name: 'Sad', emoji: '😢' },
    { name: 'Stressed', emoji: '😣' }
  ];

  constructor(
    private api: Api,
    private faceScan: FaceScan,
    private tips: Tips
  ) {}

  ngOnInit(): void {
    this.loadHistory();
    this.loadCameras();
  }

  // ---- history and per-session timeline ----

  loadHistory(): void {
    this.api.get<any[]>('face-moods').subscribe({
      next: list => {
        this.moodHistory = [...list]
          .sort((a, b) => String(b.detectedAt).localeCompare(String(a.detectedAt)))
          .map(item => ({
            mood: moodLabelFromEntity(item),
            date: new Date(item.detectedAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit'
            })
          }));

        this.buildSessionGroups(list);
      },
      error: () => {
        this.cameraError = 'Could not load your mood history.';
      }
    });
  }

  get recentHistory(): any[] {
    return this.moodHistory.slice(0, 10);
  }

  private buildSessionGroups(list: any[]): void {
    const bySession = new Map<number, any[]>();

    for (const item of list) {
      const session = item.pomodoroSession;

      if (!session) {
        continue; // Quick Scans outside a focus session
      }

      const items = bySession.get(session.id) ?? [];
      items.push(item);
      bySession.set(session.id, items);
    }

    const groups: SessionGroup[] = [...bySession.values()].map(items => {
      const sorted = [...items].sort((a, b) =>
        String(a.detectedAt).localeCompare(String(b.detectedAt))
      );

      const session = sorted[0].pomodoroSession;

      const scans: SessionScan[] = sorted.map(item => ({
        time: new Date(item.detectedAt).toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit'
        }),
        mood: moodLabelFromEntity(item)
      }));

      const first = scans[0].mood;
      const last = scans[scans.length - 1].mood;

      let summary: string;

      if (scans.length === 1) {
        summary = `Only one scan in this session: ${first}.`;
      } else if (scans.every(scan => scan.mood === first)) {
        summary = `You stayed ${first} throughout this session.`;
      } else {
        summary = `You started ${first} and ended ${last}.`;
      }

      const started = String(session.startedAt ?? '');

      const when = started
        ? new Date(started).toLocaleString('en-US', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          })
        : 'Focus session';

      return {
        id: session.id,
        startedAt: started,
        title: `${when} · ${session.durationMinutes ?? '?'} min`,
        summary,
        scans,
        focusScore: null,
        stressScore: null
      };
    });

    this.sessionGroups = groups
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .slice(0, 5);

    // the backend's own analysis of each session (focus and stress scores)
    for (const group of this.sessionGroups) {
      this.api.get<any>(`session-analytics/${group.id}`).subscribe({
        next: res => {
          group.focusScore = Math.round(res.focusScore ?? 0);
          group.stressScore = Math.round(res.stressScore ?? 0);
        },
        error: () => { }
      });
    }
  }

  // ---- camera preview ----

  async loadCameras(): Promise<void> {
    try {
      this.cameras = await this.faceScan.listCameras();
      this.selectedCameraId = this.faceScan.cameraId;
    } catch {
      this.cameras = [];
    }
  }

  async changeCamera(id: string): Promise<void> {
    this.faceScan.setCameraId(id);
    this.selectedCameraId = id;

    if (this.cameraActive) {
      this.stopCamera();
      await this.startCamera();
    }
  }

  async startCamera(): Promise<void> {
    this.cameraError = '';

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.cameraError = 'Your browser does not support camera access.';
        return;
      }

      this.stream = await this.openPreviewStream();

      const video = this.cameraVideo.nativeElement;
      video.srcObject = this.stream;
      video.muted = true;
      video.playsInline = true;

      // do not wait for play(): the video has autoplay, and waiting can hang
      video.play().catch(err => console.warn('play() was slow or failed:', err));

      this.cameraActive = true;

      await this.loadCameras();

    } catch (error: any) {
      this.stopCamera();
      console.error('Camera error:', error);
      this.cameraError = this.describeCameraError(error);
    }
  }

  stopCamera(): void {
    if (this.stream) {
      this.stream.getTracks().forEach(track => track.stop());
      this.stream = null;
    }

    if (this.cameraVideo) {
      this.cameraVideo.nativeElement.srcObject = null;
    }

    this.cameraActive = false;
  }

  // asks for the camera, but gives up after 10 seconds instead of hanging
  private openPreviewStream(): Promise<MediaStream> {
    let timedOut = false;

    const streamPromise = this.faceScan.openStream();

    // if the camera answers after we gave up, switch it off again
    streamPromise
      .then(stream => {
        if (timedOut) {
          stream.getTracks().forEach(track => track.stop());
        }
      })
      .catch(() => { });

    const timeout = new Promise<never>((_, reject) => {
      setTimeout(() => {
        timedOut = true;
        reject(new Error('Timed out'));
      }, 10000);
    });

    return Promise.race([streamPromise, timeout]);
  }

  private describeCameraError(error: any): string {
    if (String(error?.message).includes('Timed out')) {
      return 'The camera did not respond. Close other apps or tabs using it, or try another USB port.';
    }

    switch (error?.name) {
      case 'NotAllowedError':
        return 'Camera permission is blocked for this site. Click the icon in the address bar and allow the camera.';
      case 'NotReadableError':
        return 'The camera is being used by another app or tab. Close it and try again.';
      case 'NotFoundError':
        return 'No camera was found. Check that it is plugged in.';
      case 'OverconstrainedError':
        return 'The saved camera is not available. Choose "Default camera" in the list.';
      default:
        return `Could not open the camera (${error?.name ?? 'error'}).`;
    }
  }

  // ---- scanning ----

  async quickScan(): Promise<void> {
    if (this.scanning) return;

    this.scanning = true;
    this.cameraError = '';
    this.resultEmoji = '🔍';
    this.resultTitle = 'Scanning...';
    this.resultText = 'Look at the camera. The first scan takes a few seconds.';
    this.resultDetail = '';

    try {
      // use the open preview if there is one, so the camera is not opened twice
      const scores = this.cameraActive
        ? await this.faceScan.detect(this.cameraVideo.nativeElement)
        : await this.faceScan.scanOnce();

      this.showScores(scores);

    } catch (error: any) {
      console.error(error);
      this.resultEmoji = '⚠️';
      this.resultTitle = 'Scan failed';
      this.resultText = this.describeCameraError(error);
    } finally {
      this.scanning = false;
    }
  }

  private showScores(scores: MoodScores | null): void {
    if (!scores) {
      this.resultEmoji = '🙈';
      this.resultTitle = 'No face found';
      this.resultText = 'Make sure your face is visible and well lit, then try again.';
      return;
    }

    const label = moodLabel(scores);

    this.resultEmoji = this.getMoodEmoji(label);
    this.resultTitle = label;
    this.resultText = 'Saved to your mood history. Only the scores are stored, never your picture.';
    this.resultDetail = Object.entries(moodPercentages(scores))
      .map(([name, value]) => `${name} ${value}%`)
      .join(' · ');

    this.faceScan.save(scores).subscribe({
      next: () => {
        this.loadHistory();
        this.loadTip();
      },
      error: err => {
        this.resultText = `Detected, but it could not be saved (server error ${err?.status ?? 'unknown'}).`;
      }
    });
  }

  async loadTip(): Promise<void> {
    this.tipLoading = true;

    try {
      this.aiTip = await this.tips.getTip();
    } catch (error) {
      console.warn('Could not load tip', error);
      this.aiTip = '';
    } finally {
      this.tipLoading = false;
    }
  }

  // ---- display helpers ----

  getMoodEmoji(mood: string): string {
    const found = this.moods.find(item => item.name === mood);
    return found ? found.emoji : '';
  }

  getMoodPercentage(mood: string): number {
    if (this.moodHistory.length === 0) {
      return 0;
    }

    const count = this.moodHistory.filter(
      item => item.mood === mood
    ).length;

    return Math.round((count / this.moodHistory.length) * 100);
  }

  ngOnDestroy(): void {
    this.stopCamera();
  }
}