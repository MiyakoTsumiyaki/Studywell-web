import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Api } from './api';
import { moodLabelFromEntity } from './face-scan';
import { localDate } from '../utils/dates';

type Mood = 'Happy' | 'Calm' | 'Okay' | 'Sad' | 'Stressed' | 'None';

interface Snapshot {
  mood: Mood;
  pending: number;
  overdue: number;
  nextTask: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class Tips {

  constructor(private api: Api) {}

  // Dashboard and Mood page
  async getTip(): Promise<string> {
    return this.generalTip(await this.snapshot());
  }

  // Focus page
  async getFocusTip(): Promise<string> {
    return this.focusTip(await this.snapshot());
  }

  // Wellbeing page: the tip plus today's mood, from one lookup
  async getSelfCare(): Promise<{ tip: string; mood: string }> {
    const s = await this.snapshot();

    return {
      tip: this.selfCareTip(s),
      mood: s.mood === 'None' ? '' : s.mood
    };
  }

  // ---- what we know about the student right now ----

  private async snapshot(): Promise<Snapshot> {
    const [tasks, moods] = await Promise.all([
      firstValueFrom(this.api.get<any[]>('tasks')).catch(() => [] as any[]),
      firstValueFrom(this.api.get<any[]>('face-moods')).catch(() => [] as any[])
    ]);

    const today = localDate();

    // mood: the most common label among today's scans (a tie goes to the latest scan)
    const todays = moods
      .filter(m => String(m.detectedAt).startsWith(today))
      .sort((a, b) => String(b.detectedAt).localeCompare(String(a.detectedAt)));

    let mood: Mood = 'None';

    if (todays.length > 0) {
      const counts = new Map<string, number>();

      for (const scan of todays) {
        const label = moodLabelFromEntity(scan);
        counts.set(label, (counts.get(label) ?? 0) + 1);
      }

      let best = moodLabelFromEntity(todays[0]);
      let bestCount = counts.get(best) ?? 0;

      for (const [label, count] of counts) {
        if (count > bestCount) {
          best = label;
          bestCount = count;
        }
      }

      mood = best as Mood;
    }

    // tasks
    const pending = tasks.filter(t => t.status !== 'COMPLETED');

    const overdue = pending.filter(t => t.deadline && t.deadline < today).length;

    const upcoming = pending
      .filter(t => t.deadline && t.deadline >= today)
      .sort((a, b) => String(a.deadline).localeCompare(String(b.deadline)));

    return {
      mood,
      pending: pending.length,
      overdue,
      nextTask: upcoming.length > 0 ? String(upcoming[0].title) : null
    };
  }

  // ---- the tips themselves ----

  private generalTip(s: Snapshot): string {
    const task = s.nextTask ? `"${s.nextTask}"` : 'your most important task';
    let tip: string;

    switch (s.mood) {
      case 'Stressed':
        tip = 'You seem stressed. Take a 10 minute break, then pick just one task to work on.';
        break;
      case 'Sad':
        tip = 'Your mood seems low today. Go easy on yourself, split big tasks into small steps, and talk to someone you trust.';
        break;
      case 'Okay':
        tip = `You're feeling okay. Start small: 10 minutes on ${task} usually gets things moving.`;
        break;
      case 'Calm':
        tip = `You're calm, which is a good moment for a focus session on ${task}.`;
        break;
      case 'Happy':
        tip = `You're in a good mood, a great time to take on something challenging like ${task}.`;
        break;
      default:
        tip = 'Do a quick mood scan on the Mood Tracker page, so your tips can match how you feel.';
    }

    if (s.overdue > 0 && s.mood !== 'Stressed' && s.mood !== 'Sad') {
      tip += ` You have ${s.overdue} overdue ${s.overdue === 1 ? 'task' : 'tasks'}, so start with the oldest one.`;
    }

    return tip;
  }

  private focusTip(s: Snapshot): string {
    switch (s.mood) {
      case 'Stressed':
        return 'Try a shorter session of 15 minutes with a break. You do not have to push through.';
      case 'Sad':
        return 'Keep it light: one short session, then reward yourself with a proper break.';
      case 'Okay':
        return 'Start with a 25 minute session and do not worry about perfect focus.';
      case 'Calm':
        return 'You are in a good state for a longer session. Put your phone away and stay on one task.';
      case 'Happy':
        return 'Use this energy: start with your hardest task first.';
      default:
        return 'Put your phone away, remove distractions, and focus on one task at a time.';
    }
  }

  private selfCareTip(s: Snapshot): string {
    switch (s.mood) {
      case 'Stressed':
        return 'Breathe slowly for one minute, drink some water, and stretch before you continue.';
      case 'Sad':
        return 'Be kind to yourself today. Rest, drink water, and reach out to a friend if you can.';
      case 'Okay':
        return 'A short walk or a glass of water can lift your mood before your next session.';
      case 'Calm':
        return 'You are calm, so keep it going with a short stretch and a glass of water.';
      case 'Happy':
        return 'Share the good mood: message a friend, and remember to rest too.';
      default:
        return 'Studying is important, but taking care of yourself matters just as much. Give yourself time to rest and recharge.';
    }
  }
}