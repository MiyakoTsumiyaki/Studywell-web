import { Component, ElementRef, ViewChild, OnDestroy, OnInit } from '@angular/core';
import { Api } from '../../services/api';
import { FaceScan, MoodScores, moodLabel, moodLabelFromEntity, moodPercentages} from '../../services/face-scan';

@Component({
  selector: 'app-mood',
  imports: [],
  templateUrl: './mood.html',
  styleUrl: './mood.css',
})
export class Mood implements OnInit, OnDestroy {

  @ViewChild('cameraVideo') cameraVideo!: ElementRef<HTMLVideoElement>;

  stream: MediaStream | null = null;
  cameraActive = false;
  cameraError = '';

  scanning = false;
  resultEmoji = '😊';
  resultTitle = 'Waiting for Detection';
  resultText = 'Open the camera, then press Scan My Mood. Only the mood scores are saved, never your picture.';

  moodHistory: any[] = [];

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
    private faceScan: FaceScan
  ) {}

  ngOnInit(): void {
    this.loadHistory();
  }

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
      },
      error: () => {
        this.cameraError = 'Could not load your mood history.';
      }
    });
  }

  get recentHistory(): any[] {
    return this.moodHistory.slice(0, 10);
  }
  async startCamera(): Promise<void> {
    this.cameraError = '';
    console.log('1. Open Camera clicked');

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.cameraError = 'Your browser does not support camera access.';
        return;
      }

      console.log('2. asking the browser for the camera...');
      this.stream = await this.withTimeout(this.faceScan.openStream(), 10000);
      console.log('3. got the camera:', this.stream.getVideoTracks()[0]?.label);

      const video = this.cameraVideo.nativeElement;
      video.srcObject = this.stream;

      try {
        await this.withTimeout(video.play(), 5000);
        console.log('4. video is playing');
      } catch (playError) {
        // the video has autoplay, so we continue even if play() is slow
        console.warn('4. play() was slow or failed:', playError);
      }

      this.cameraActive = true;
      console.log('5. camera marked active');

      await this.loadCameras();
      console.log('6. camera list loaded');

    } catch (error: any) {
      this.stopCamera();
      console.error('Camera error:', error);
      this.cameraError =
        `Unable to access the camera (${error?.name ?? 'Error'}: ${error?.message ?? 'unknown'}). ` +
        'Please check your camera and permission, then try again.';
    }
  }

  private withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      const timer = setTimeout(
        () => reject(new Error(`Timed out after ${ms / 1000} seconds`)),
        ms
      );

      promise.then(
        value => { clearTimeout(timer); resolve(value); },
        error => { clearTimeout(timer); reject(error); }
      );
    });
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

    async scanMood(): Promise<void> {
    if (!this.cameraActive || this.scanning) return;

    this.beginScan();

    try {
      this.showScores(await this.faceScan.detect(this.cameraVideo.nativeElement));
    } catch (error) {
      this.scanFailed(error);
    } finally {
      this.scanning = false;
    }
  }

  async quickScan(): Promise<void> {
    if (this.scanning) return;

    this.beginScan();

    try {
      this.showScores(await this.faceScan.scanOnce());
    } catch (error) {
      this.scanFailed(error);
    } finally {
      this.scanning = false;
    }
  }

  private beginScan(): void {
    this.scanning = true;
    this.cameraError = '';
    this.resultEmoji = '🔍';
    this.resultTitle = 'Scanning...';
    this.resultText = 'Hold still and look at the camera. The first scan takes a few seconds.';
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

    this.faceScan.save(scores).subscribe({
      next: () => this.loadHistory(),
      error: err => {
        this.resultText = `Detected, but it could not be saved (server error ${err?.status ?? 'unknown'}).`;
      }
    });
  }

  private scanFailed(error: any): void {
    console.error(error);
    this.resultEmoji = '⚠️';
    this.resultTitle = 'Scan failed';
    this.resultText = `Something went wrong while scanning (${error?.name ?? 'error'}). Please try again.`;
  }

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

    cameras: MediaDeviceInfo[] = [];
  selectedCameraId = '';

  async loadCameras(): Promise<void> {
    this.cameras = await this.faceScan.listCameras();
    this.selectedCameraId = this.faceScan.cameraId;
  }

  async changeCamera(id: string): Promise<void> {
    this.faceScan.setCameraId(id);
    this.selectedCameraId = id;

    if (this.cameraActive) {
      this.stopCamera();
      await this.startCamera();
    }
  }
}