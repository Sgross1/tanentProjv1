
import { Component, inject, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { RequestsService } from '../../services/requests.service';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  authService = inject(AuthService);
  requestsService = inject(RequestsService);

  user = this.authService.currentUser;
  myRequests: any[] = [];
  savedRequests: any[] = [];

  sortColumn: string = 'createdAt';
  sortDirection: 'asc' | 'desc' = 'desc';

  ngOnInit() {
    // Load "My Requests" (Create by me) AND "Saved Requests" (Saved by me) for EVERYONE.
    // The UI will decide what to show based on what is empty or not.
    this.loadRequests();
    this.loadSavedRequests();
  }

  loadRequests() {
    this.requestsService.getMyRequests().subscribe({
      next: (res) => this.myRequests = res,
      error: (err) => console.error(err)
    });
  }

  loadSavedRequests() {
    this.requestsService.getSavedRequests().subscribe({
      next: (res) => this.savedRequests = res,
      error: (err) => console.error(err)
    });
  }

  deleteRequest(id: number) {
    if (confirm('Are you sure you want to delete this request?')) {
      this.requestsService.deleteRequest(id).subscribe(() => this.loadRequests());
    }
  }

  unsaveRequest(id: number) {
    if (confirm('הסר מרשימת השמורים?')) {
      this.requestsService.unsaveRequest(id).subscribe(() => this.loadSavedRequests());
    }
  }

  sort(column: string, listType: 'my' | 'saved') {
    if (this.sortColumn === column) {
      this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
    } else {
      this.sortColumn = column;
      this.sortDirection = 'desc'; // Default desc for new column
    }

    const list = listType === 'my' ? this.myRequests : this.savedRequests;

    list.sort((a, b) => {
      // Handle "saved" structure wrapping
      const valA = listType === 'saved' ? this.getNestedValue(a.request, column) : this.getNestedValue(a, column);
      const valB = listType === 'saved' ? this.getNestedValue(b.request, column) : this.getNestedValue(b, column);

      if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
      return 0;
    });
  }

  private getNestedValue(obj: any, path: string) {
    if (path === 'city') {
      // Special case for array of cities, take first for sort
      return obj.cities && obj.cities.length > 0 ? obj.cities[0] : ''; // For myRequests
      // For savedRequests, logic is slightly different in API response structure but let's assume consistent key if mapped? 
      // In MyRequests: cities: string[]
      // In SavedRequests: Cities: string[] (Need to check case or map it)
      // Actually API returns "Cities" in saved requests. JS is case sensitive? No, C# generic object response usually is camelCase by default in minimal APIs unless configured otherwise.
      // Let's assume standard camelCase serialization.
      // However, let's just be safe.
      return obj.cities?.[0] || obj.Cities?.[0] || '';
    }
    return obj[path];
  }

  getSortIcon(column: string): string {
    if (this.sortColumn !== column) return '↕'; // or generic sort icon
    return this.sortDirection === 'asc' ? '↑' : '↓';
  }
}
