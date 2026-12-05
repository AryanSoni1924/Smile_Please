import { Component, inject } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../../core/services/auth.service';
import { ToastrService } from '../../shared/services/toastr.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.scss'
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private toastr = inject(ToastrService);

  isSubmitting = false;

  loginForm = this.fb.nonNullable.group({
    usernameOrEmail: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  get usernameOrEmail() {
    return this.loginForm.controls.usernameOrEmail;
  }

  get password() {
    return this.loginForm.controls.password;
  }

  onSubmit(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { usernameOrEmail, password } = this.loginForm.getRawValue();
    this.isSubmitting = true;

    this.authService.login({
      username_or_email: usernameOrEmail,
      password
    }).pipe(
      finalize(() => this.isSubmitting = false)
    ).subscribe({
      next: () => {
        this.toastr.success('Logged in successfully.');
        this.router.navigate(['/dashboard']);
      },
      error: () => {
        this.toastr.error('Please check your credentials and try again.', 'Login failed');
      }
    });
  }

}
