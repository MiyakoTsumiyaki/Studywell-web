import { Pipe, PipeTransform } from '@angular/core';
import { I18n } from '../services/i18n';

@Pipe({
  name: 't',
  standalone: true,
  pure: false
})
export class TPipe implements PipeTransform {

  constructor(private i18n: I18n) {}

  transform(key: string, params?: Record<string, string | number>): string {
    return this.i18n.t(key, params);
  }
}