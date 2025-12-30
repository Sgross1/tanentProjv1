
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { jwtDecode } from 'jwt-decode';

export interface User {
    firstName: string;
    role: number;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {
    private apiUrl = 'http://localhost:5006/api/auth'; // Updated to match LaunchSettings

    currentUserStr = localStorage.getItem('user');
    currentUser = signal<User | null>(this.currentUserStr ? JSON.parse(this.currentUserStr) : null);

    constructor(private http: HttpClient, private router: Router) { }

    login(credentials: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
            tap(res => this.handleAuth(res))
        );
    }

    register(data: any): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/register`, data).pipe(
            tap(res => this.handleAuth(res))
        );
    }

    logout() {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        this.currentUser.set(null);
        this.router.navigate(['/']);
    }

    private handleAuth(res: any) {
        if (res.token) {
            localStorage.setItem('token', res.token);
            localStorage.setItem('user', JSON.stringify({ firstName: res.firstName, role: res.role }));
            this.currentUser.set({ firstName: res.firstName, role: res.role });

            // Redirect based on role
            if (res.role === 2) { // Admin
                this.router.navigate(['/admin']);
            } else {
                this.router.navigate(['/dashboard']);
            }
        }
    }

    getToken() {
        return localStorage.getItem('token');
    }

    isLoggedIn(): boolean {
        return this.currentUser() !== null;
    }
}
