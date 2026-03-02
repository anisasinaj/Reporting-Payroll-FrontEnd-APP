// login.component.ts
import { Component } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { AuthService } from '../../services/authService/auth.service';
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html'
})
export class LoginComponent {
  loginForm: FormGroup;
  errorMsg = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  submit() {
    this.authService.login(this.loginForm.value).subscribe({
      next: (res) => {
        const user = res?.user;
        console.log("user", user)
        if (user) {
          localStorage.setItem('user', JSON.stringify(user));
          if (user.mustChangePassword) {
            this.router.navigate(['/dashboard/settings']);
            return;
          }
          switch (user.role?.toLowerCase()) {
            case 'administrator':
            case 'hr':
            case 'hrmanagement':
            case 'manager':
            case 'generalmanager':
            case 'countrymanager':
            case 'coo':
            case 'cfo':
            case 'employee':
            case 'admemployee':
            case 'admmanager':
              this.router.navigate(['/dashboard']);
              break;
            default:
              this.router.navigate(['/login']);
          }
        }
      },

      error: (err) => {
        console.error("Login error:", err);
        this.errorMsg = this.extractBackendErrors(err);
      }
    });
  }
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Nëse backend kthen "message"
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Nëse backend kthen objekt "errors" (key → message)
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) {
        msg += err.error.errors[key] + '\n';
      }
    }

    // 3️⃣ Nëse backend kthen array me errors
    if (Array.isArray(err.error?.errors)) {
      err.error.errors.forEach((e: any) => {
        msg += e + '\n';
      });
    }

    // 4️⃣ Nëse backend kthen string
    if (typeof err.error === 'string') {
      msg += err.error + '\n';
    }

    // 5️⃣ Nëse nuk na dha asgjë të qartë
    if (!msg.trim()) {
      msg = 'Login failed. Please try again.';
    }

    return msg.trim();
  }


}