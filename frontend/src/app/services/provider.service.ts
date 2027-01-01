import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ProviderDashboard, ProviderRequest, ProviderResponse } from '../models/caretrack.models';

@Injectable({ providedIn: 'root' })
export class ProviderService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/providers';

    getAll(): Observable<ProviderResponse[]> {
        return this.http.get<ProviderResponse[]>(this.baseUrl);
    }

    create(provider: ProviderRequest): Observable<ProviderResponse> {
        return this.http.post<ProviderResponse>(this.baseUrl, provider);
    }

    getDashboard(): Observable<ProviderDashboard> {
        return this.http.get<ProviderDashboard>(`${this.baseUrl}/dashboard`);
    }

    uploadPicture(id: number, picture: File): Observable<ProviderResponse> {
        const formData = new FormData();
        formData.append('picture', picture);
        return this.http.post<ProviderResponse>(`${this.baseUrl}/${id}/picture`, formData);
    }

    updateDepartment(id: number, department: string): Observable<ProviderResponse> {
        return this.http.put<ProviderResponse>(`${this.baseUrl}/${id}/department`, { department });
    }
}
