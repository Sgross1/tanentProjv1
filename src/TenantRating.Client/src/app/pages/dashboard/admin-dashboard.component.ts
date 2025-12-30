
import { Component, inject, OnInit } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { AuthService } from '../../services/auth.service';
import { CommonModule } from '@angular/common';

@Component({
    selector: 'app-admin-dashboard',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './admin-dashboard.component.html'
})
export class AdminDashboardComponent implements OnInit {
    http = inject(HttpClient);
    authService = inject(AuthService);
    apiUrl = 'http://localhost:5006/api/admin';

    users: any[] = [];
    requests: any[] = [];
    savedRequests: any[] = [];
    stats: any = { totalUsers: 0, totalRequests: 0, totalSaved: 0 };

    errorMessage: string = '';
    isLoading: boolean = true;

    ngOnInit() {
        this.loadUsers();
        this.loadStats();
        this.loadRequests();
        this.loadSavedRequests();
    }

    loadUsers() {
        this.isLoading = true;
        this.errorMessage = '';
        this.http.get<any[]>(`${this.apiUrl}/users`, {
            headers: new HttpHeaders({ 'Authorization': `Bearer ${this.authService.getToken()}` })
        }).subscribe({
            next: (res) => {
                this.users = res;
                this.isLoading = false;
            },
            error: (err) => {
                console.error(err);
                this.isLoading = false;
                this.errorMessage = 'שגיאה בטעינת משתמשים: ' + (err.error?.message || err.message || err.statusText);
            }
        });
    }

    loadStats() {
        this.http.get<any>(`${this.apiUrl}/stats`, {
            headers: new HttpHeaders({ 'Authorization': `Bearer ${this.authService.getToken()}` })
        }).subscribe(res => this.stats = res);
    }

    loadRequests() {
        this.http.get<any[]>(`${this.apiUrl}/requests`, {
            headers: new HttpHeaders({ 'Authorization': `Bearer ${this.authService.getToken()}` })
        }).subscribe(res => this.requests = res);
    }

    loadSavedRequests() {
        this.http.get<any[]>(`${this.apiUrl}/saved`, {
            headers: new HttpHeaders({ 'Authorization': `Bearer ${this.authService.getToken()}` })
        }).subscribe(res => this.savedRequests = res);
    }

    deleteUser(id: number) {
        if (confirm('Delete user?')) {
            this.http.delete(`${this.apiUrl}/users/${id}`, {
                headers: new HttpHeaders({ 'Authorization': `Bearer ${this.authService.getToken()}` })
            }).subscribe(() => this.loadUsers());
        }
    }

    // --- Sorting & Pagination Logic ---

    showAllUsers = false;
    showAllRequests = false;
    showAllSaved = false;

    sortColumn: string = '';
    sortDirection: 'asc' | 'desc' = 'asc';

    toggleView(listName: 'users' | 'requests' | 'saved') {
        if (listName === 'users') this.showAllUsers = !this.showAllUsers;
        if (listName === 'requests') this.showAllRequests = !this.showAllRequests;
        if (listName === 'saved') this.showAllSaved = !this.showAllSaved;
    }

    getSortIcon(column: string): string {
        if (this.sortColumn !== column) return '↕';
        return this.sortDirection === 'asc' ? '↑' : '↓';
    }

    sort(column: string, listName: 'users' | 'requests' | 'saved') {
        if (this.sortColumn === column) {
            this.sortDirection = this.sortDirection === 'asc' ? 'desc' : 'asc';
        } else {
            this.sortColumn = column;
            this.sortDirection = 'asc';
        }

        const list = listName === 'users' ? this.users : (listName === 'requests' ? this.requests : this.savedRequests);

        list.sort((a, b) => {
            const valA = a[column];
            const valB = b[column];

            if (valA < valB) return this.sortDirection === 'asc' ? -1 : 1;
            if (valA > valB) return this.sortDirection === 'asc' ? 1 : -1;
            return 0;
        });
    }
}
