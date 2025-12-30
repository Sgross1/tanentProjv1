
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AuthService } from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class RequestsService {
    private apiUrl = 'http://localhost:5006/api/requests';
    private http = inject(HttpClient);
    private authService = inject(AuthService);

    private getAuthHeaders() {
        return new HttpHeaders({
            'Authorization': `Bearer ${this.authService.getToken()}`
        });
    }

    // Tenant: Calculate Score (Upload Files)
    calculateScore(formData: FormData): Observable<any> {
        return this.http.post<any>(`${this.apiUrl}/calculate`, formData, {
            headers: this.getAuthHeaders()
        });
    }

    saveRequest(requestId: number): Observable<any> {
        return this.http.post(`${this.apiUrl}/save/${requestId}`, {}, {
            headers: this.getAuthHeaders()
        });
    }

    // All Users: Get Saved Requests
    getSavedRequests(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/saved`, {
            headers: this.getAuthHeaders()
        });
    }

    // All Users: Unsave Request
    unsaveRequest(requestId: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/saved/${requestId}`, {
            headers: this.getAuthHeaders()
        });
    }

    // Tenant: Get My Requests
    getMyRequests(): Observable<any[]> {
        return this.http.get<any[]>(`${this.apiUrl}/my`, {
            headers: this.getAuthHeaders()
        });
    }

    // Tenant: Delete
    deleteRequest(id: number): Observable<any> {
        return this.http.delete(`${this.apiUrl}/${id}`, {
            headers: this.getAuthHeaders()
        });
    }

    // Landlord: Search
    searchRequests(city: string, minScore: number, targetRent: number): Observable<any[]> {
        // Construct query params
        let params = `?city=${city}`;
        if (minScore) params += `&minScore=${minScore}`;
        if (targetRent) params += `&targetRent=${targetRent}`;

        return this.http.get<any[]>(`${this.apiUrl}/search${params}`, {
            headers: this.getAuthHeaders()
        });
    }
}
