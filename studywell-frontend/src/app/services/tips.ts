import { Injectable } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { Api } from './api';

@Injectable({
  providedIn: 'root',
})
export class Tips {

  constructor(private api: Api) {}

  async getTip(): Promise<string> {
    const language = localStorage.getItem('studywell-lang') === 'id' ? 'id' : 'en';

    const res = await firstValueFrom(
      this.api.post<{ recommendation: string }>('tips', { language })
    );

    return res.recommendation;
  }
}