import { Injectable } from '@angular/core';
import { Lang, translations } from '../i18n/translations';

@Injectable({
  providedIn: 'root',
})
export class I18n {

  lang: Lang = 'en';

  constructor() {
    const saved = localStorage.getItem('studywell-lang');

    if (saved === 'en' || saved === 'id') {
      this.lang = saved;
    }

    document.documentElement.lang = this.lang;
  }

  setLang(lang: Lang): void {
    this.lang = lang;
    localStorage.setItem('studywell-lang', lang);
    document.documentElement.lang = lang;
  }

  // Finds the text for a key in the current language.
  // {name} placeholders are replaced with the given values.
  t(key: string, params?: Record<string, string | number>): string {
    let text = translations[this.lang][key] ?? translations['en'][key] ?? key;

    if (params) {
      for (const [name, value] of Object.entries(params)) {
        text = text.replaceAll(`{${name}}`, String(value));
      }
    }

    return text;
  }

  // For dates: 'en-US' or 'id-ID'
  get locale(): string {
    return this.lang === 'id' ? 'id-ID' : 'en-US';
  }
}