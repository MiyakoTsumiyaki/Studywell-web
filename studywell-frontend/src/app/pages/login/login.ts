import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth } from '../../services/auth';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  fullName = '';
  email = '';
  password = '';
  showPassword = false;
  isRegisterMode = false;
  errorMessage = '';
  loading = false;

  constructor(
    private router: Router,
    private auth: Auth
  ) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleMode(): void {
    this.isRegisterMode = !this.isRegisterMode;
    this.errorMessage = '';
  }

  login(): void {
    if (
      !this.email.trim() ||
      !this.password.trim() ||
      (this.isRegisterMode && !this.fullName.trim())
    ) {
      this.errorMessage = 'Please fill in all fields!';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    const request$ = this.isRegisterMode
      ? this.auth.register({
          fullName: this.fullName,
          email: this.email,
          password: this.password
        })
      : this.auth.login({
          email: this.email,
          password: this.password
        });

    request$.subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;

        if (this.isRegisterMode) {
          this.errorMessage = err.status === 409
            ? 'This email is already registered.'
            : 'Could not create the account.';
        } else {
          this.errorMessage = err.status === 401
            ? 'Wrong email or password.'
            : 'Cannot reach the server.';
        }
      }
    });
  }
}