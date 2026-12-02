
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {

  email = '';
  password = '';
  showPassword = false;

  constructor(private router: Router) {}

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  login(): void {
    if (!this.email.trim() || !this.password.trim()) {
      alert('Please enter your email and password!');
      return;
    }

    localStorage.setItem('studywell-login', 'true');
    localStorage.setItem('studywell-user-email', this.email);

    this.router.navigate(['/dashboard']);
  }
}
