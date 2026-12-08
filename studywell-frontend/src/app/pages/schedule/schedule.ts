import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Api } from '../../services/api';
import { addMinutes, localDate, minutesBetween } from '../../utils/dates';

interface ScheduleView {
  id: number;
  title: string;
  subject: string;
  date: string;
  time: string;
  duration: string;
}

@Component({
  selector: 'app-schedule',
  imports: [FormsModule],
  templateUrl: './schedule.html',
  styleUrl: './schedule.css',
})
export class Schedule implements OnInit {

  schedules: ScheduleView[] = [];

  scheduleTitle = '';
  scheduleSubject = '';
  scheduleDate = '';
  scheduleTime = '';
  scheduleDuration = '60';

  editingId: number | null = null;

  constructor(private api: Api) {}

  ngOnInit(): void {
    this.loadSchedules();
  }

  loadSchedules(): void {
    this.api.get<any[]>('schedules').subscribe({
      next: list => {
        this.schedules = list
          .map(item => this.fromApi(item))
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
      },
      error: () => alert('Could not load your schedule.')
    });
  }

  private fromApi(item: any): ScheduleView {
    const start = (item.startTime ?? '00:00').slice(0, 5);
    const end = (item.endTime ?? item.startTime ?? '00:00').slice(0, 5);

    return {
      id: item.id,
      title: item.title,
      subject: item.description ?? '',
      date: item.date,
      time: start,
      duration: String(minutesBetween(start, end))
    };
  }

  addSchedule(): void {
    if (
      !this.scheduleTitle.trim() ||
      !this.scheduleDate ||
      !this.scheduleTime
    ) {
      alert('Please complete the schedule title, date, and time!');
      return;
    }

    const body = {
      title: this.scheduleTitle.trim(),
      description: this.scheduleSubject,
      date: this.scheduleDate,
      startTime: this.scheduleTime,
      endTime: addMinutes(this.scheduleTime, Number(this.scheduleDuration))
    };

    const request$ = this.editingId !== null
      ? this.api.put(`schedules/${this.editingId}`, body)
      : this.api.post('schedules', body);

    request$.subscribe({
      next: () => {
        this.loadSchedules();
        this.resetForm();
      },
      error: () => alert('Could not save the schedule.')
    });
  }

  editSchedule(schedule: ScheduleView): void {
    this.editingId = schedule.id;
    this.scheduleTitle = schedule.title;
    this.scheduleSubject = schedule.subject;
    this.scheduleDate = schedule.date;
    this.scheduleTime = schedule.time;
    this.scheduleDuration = schedule.duration;
  }

  deleteSchedule(id: number): void {
    if (!confirm('Are you sure you want to delete this schedule?')) {
      return;
    }

    this.api.delete(`schedules/${id}`).subscribe({
      next: () => {
        this.schedules = this.schedules.filter(item => item.id !== id);
      },
      error: () => alert('Could not delete the schedule.')
    });
  }

  resetForm(): void {
    this.scheduleTitle = '';
    this.scheduleSubject = '';
    this.scheduleDate = '';
    this.scheduleTime = '';
    this.scheduleDuration = '60';
    this.editingId = null;
  }

  get totalSchedules(): number {
    return this.schedules.length;
  }

  get upcomingSchedules(): number {
    const today = localDate();

    return this.schedules.filter(item => item.date >= today).length;
  }

  get todaySchedules(): ScheduleView[] {
    const today = localDate();

    return this.schedules.filter(item => item.date === today);
  }
}