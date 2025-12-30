import { Component, inject } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common'; // For *ngIf
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterModule, CommonModule],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {
  auth = inject(AuthService);
  router = inject(Router);
  showLoginModal = false;

  onTenantClick() {
    if (this.auth.isLoggedIn()) {
      this.router.navigate(['/new-request']);
    } else {
      this.showLoginModal = true;
    }
  }
}
