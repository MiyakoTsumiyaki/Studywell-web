import { Component, ElementRef, ViewChild, OnDestroy } from '@angular/core';

@Component({
  selector: 'app-mood',
  imports: [],
  templateUrl: './mood.html',
  styleUrl: './mood.css',
})
export class Mood implements OnDestroy {

  @ViewChild('cameraVideo') cameraVideo!: ElementRef<HTMLVideoElement>;

  stream: MediaStream | null = null;
  cameraActive = false;
  cameraError = '';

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

  constructor() {
    const savedMood = localStorage.getItem('studywell-moods');

    if (savedMood) {
      this.moodHistory = JSON.parse(savedMood);
    }
  }

  async startCamera(): Promise<void> {
    this.cameraError = '';

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        this.cameraError = 'Your browser does not support camera access.';
        return;
      }

      this.stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'user'
        },
        audio: false
      });

      const video = this.cameraVideo.nativeElement;
      video.srcObject = this.stream;

      await video.play();

      this.cameraActive = true;

    } catch (error) {
      this.stopCamera();
      this.cameraError = 'Unable to access camera. Please allow camera permission and try again.';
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