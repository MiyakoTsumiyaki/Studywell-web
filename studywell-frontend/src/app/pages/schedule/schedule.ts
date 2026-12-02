
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-schedule',
  imports: [FormsModule],
  templateUrl: './schedule.html',
  styleUrl: './schedule.css',
})
export class Schedule {

  schedules: any[] = [];

  scheduleTitle = '';
  scheduleSubject = '';
  scheduleDate = '';
  scheduleTime = '';
  scheduleDuration = '60';

  editingId: number | null = null;

  constructor() {
    const savedSchedules = localStorage.getItem('studywell-schedules');

    if (savedSchedules) {
      this.schedules = JSON.parse(savedSchedules);
    }
  }

  saveSchedules(): void {
    localStorage.setItem(
      'studywell-schedules',
      JSON.stringify(this.schedules)
    );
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

    if (this.editingId !== null) {
      const schedule = this.schedules.find(
        item => item.id === this.editingId
      );

      if (schedule) {
        schedule.title = this.scheduleTitle;
        schedule.subject = this.scheduleSubject;
        schedule.date = this.scheduleDate;
        schedule.time = this.scheduleTime;
        schedule.duration = this.scheduleDuration;
      }

      this.editingId = null;
    } else {
      this.schedules.push({
        id: Date.now(),
        title: this.scheduleTitle,
        subject: this.scheduleSubject,
        date: this.scheduleDate,
        time: this.scheduleTime,
        duration: this.scheduleDuration
      });
    }

    this.schedules.sort((a, b) => {
      return (a.date + a.time).localeCompare(b.date + b.time);
    });

    this.saveSchedules();
    this.resetForm();
  }

  editSchedule(schedule: any): void {
    this.editingId = schedule.id;
    this.scheduleTitle = schedule.title;
    this.scheduleSubject = schedule.subject;
    this.scheduleDate = schedule.date;
    this.scheduleTime = schedule.time;
    this.scheduleDuration = schedule.duration;
  }

  deleteSchedule(id: number): void {
    if (confirm('Are you sure you want to delete this schedule?')) {
      this.schedules = this.schedules.filter(
        item => item.id !== id
      );

      this.saveSchedules();
    }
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
  const today = new Date().toISOString().split('T')[0];

  return this.schedules.filter(
    item => item.date >= today
  ).length;
}

get todaySchedules(): any[] {
  const today = new Date().toISOString().split('T')[0];

  return this.schedules.filter(
    item => item.date === today
  );
}
}
