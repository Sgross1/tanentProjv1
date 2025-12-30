import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule, CommonModule],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  fb = inject(FormBuilder);
  authService = inject(AuthService);

  registerForm = this.fb.group({
    firstName: ['', [Validators.required]],
    lastName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  errorMessage: string = '';

  onSubmit() {
    this.errorMessage = '';
    if (this.registerForm.valid) {
      const val = this.registerForm.value;
      const dto = {
        ...val,
        role: 0 // Default to Tenant
      };

      this.authService.register(dto).subscribe({
        error: (err) => {
          if (err.status === 0) {
            this.errorMessage = 'שגיאת תקשורת: לא ניתן להתחבר לשרת. אנא וודא שהשרת פועל ונסה שנית.';
          } else if (err.status === 400 && err.error) {
            console.error('Registration Error:', err.error); // Log for debugging

            if (err.error && err.error.message) {
              // Handled exception from controller (new format)
              const msg = err.error.message;
              this.errorMessage = msg === 'Email already exists' ? 'כתובת האימייל שציינת כבר קיימת במערכת.' : ('שגיאה: ' + msg);
            } else if (err.error && err.error.errors) {
              // ASP.NET Core Validation Problem Details
              const errorMessages = Object.values(err.error.errors).flat().join(', ');
              this.errorMessage = 'שגיאת אימות: ' + errorMessages;
            } else {
              // Fallback: Dump the raw error so we can see it
              this.errorMessage = 'שגיאה לא צפויה: ' + JSON.stringify(err.error || err);
            }
          } else {
            this.errorMessage = 'אירעה שגיאה בלתי צפויה בהרשמה. אנא נסה שוב מאוחר יותר.';
          }
        }
      });
    }
  }
}
