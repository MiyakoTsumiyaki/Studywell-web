
import { Component } from '@angular/core';
import { Auth } from './services/auth';
import { FocusTimer } from './services/focus-timer';
import { I18n } from './services/i18n';
import { TPipe } from './pipes/t-pipe';
import {
  Router,
  RouterOutlet,
  RouterLink,
  RouterLinkActive
} from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TPipe],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  constructor(
  public router: Router,
  private auth: Auth,
  private timer: FocusTimer,
  public i18n: I18n
) {}

logout(): void {
  this.timer.stopAll();
  this.auth.logout();
  this.router.navigate(['/login']);
}

}
