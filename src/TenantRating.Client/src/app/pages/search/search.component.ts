
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RequestsService } from '../../services/requests.service';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-search',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css'
})
export class SearchComponent {
  requestsService = inject(RequestsService);
  authService = inject(AuthService);
  router = inject(Router);

  showLoginModal = false;

  filters: { city: string, minScore: number, targetRent: number | null } = {
    city: '',
    minScore: 0,
    targetRent: null
  };

  results: any[] = [];
  hasSearched = false;

  search() {
    this.hasSearched = true;
    // Sending targetRent as 'maxRent' parameter for now, but logic will be fixed in backend to be 'minRent' or match range.
    // User asked "Desired rent parameter". 
    // I will pass it as the 3rd arg.
    this.requestsService.searchRequests(this.filters.city, this.filters.minScore, this.filters.targetRent || 0)
      .subscribe({
        next: (res) => this.results = res,
        error: (err) => alert('Search failed')
      });
  }

  saveRequest(req: any) {
    console.log('Save clicked. Is logged in:', this.authService.isLoggedIn());
    if (!this.authService.isLoggedIn()) {
      console.log('User not logged in. Showing modal.');
      this.showLoginModal = true;
      return;
    }

    this.requestsService.saveRequest(req.id).subscribe({
      next: () => alert('נשמר בהצלחה!'),
      error: (err) => alert('שגיאה בשמירה: ' + (err.error || err.statusText))
    });
  }
}
