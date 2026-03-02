import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../services/authService/auth.service';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { Location } from '@angular/common';
@Component({
  selector: 'app-settings',
  imports: [CommonModule, RouterModule, FormsModule, ReactiveFormsModule],
  templateUrl: './settings.component.html',
})
export class SettingsComponent {

  changePasswordForm: FormGroup;
  loading = false;
  successMsg = '';
  errorMsg = '';
  mustChangePassword = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private location: Location,
    private router: Router
  ) {
    this.changePasswordForm = this.fb.group({
      currentPassword: ['', [Validators.required]],
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    });
  }
  ngOnInit() {
    const user = this.authService.getUser();
    this.mustChangePassword = user?.mustChangePassword === true || user?.mustChangePassword === 1;
  }

  // 🔹 Submit
  async onSubmit() {
    this.successMsg = '';
    this.errorMsg = '';

    if (this.changePasswordForm.invalid) {
      this.errorMsg = 'Please fill all required fields correctly.';
      return;
    }

    const { currentPassword, newPassword, confirmPassword } = this.changePasswordForm.value;

    if (newPassword !== confirmPassword) {
      this.errorMsg = 'New password and confirm password do not match.';
      return;
    }

    this.loading = true;

    try {
      const res = await this.authService.changePassword(currentPassword, newPassword).toPromise();
      this.successMsg = res.message || 'Password changed successfully!';
      const user = JSON.parse(localStorage.getItem('user') || '{}');
      user.mustChangePassword = false;
      localStorage.setItem('user', JSON.stringify(user));

      this.router.navigate(['/dashboard']);
      this.changePasswordForm.reset();
    } catch (err: any) {
      console.error('Change password error:', err);
      this.errorMsg = this.extractBackendErrors(err);
    } finally {
      this.loading = false;
    }
  }

  /**
   * Merr të gjitha mesazhet nga backend dhe i kthen si string
   */
  private extractBackendErrors(err: any): string {
    let msg = '';

    // 1️⃣ Mesazhi i thjeshtë
    if (err.error?.message) {
      msg += err.error.message + '\n';
    }

    // 2️⃣ Objekti me errors (key → message)
    if (err.error?.errors && typeof err.error.errors === 'object' && !Array.isArray(err.error.errors)) {
      for (const key in err.error.errors) {
        msg += err.error.errors[key] + '\n';
      }
    }

    // 3️⃣ Array me errors
    if (Array.isArray(err.error?.errors)) {
      err.error.errors.forEach((e: any) => msg += e + '\n');
    }

    // 4️⃣ Nëse është string
    if (typeof err.error === 'string') {
      msg += err.error + '\n';
    }

    // 5️⃣ Fallback
    if (!msg.trim()) {
      msg = 'Failed to change password.';
    }

    return msg.trim();
  }

  goBack() {
    this.location.back();
  }

  goForward() {
    window.history.forward();
  }

}
