import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
    AppointmentRequest,
    AppointmentResponse,
    AppointmentStatus,
} from '../models/caretrack.models';

export interface AppointmentFilters {
    patientId?: number;
    status?: AppointmentStatus;
    start?: string;
    end?: string;
}

@Injectable({ providedIn: 'root' })
export class AppointmentService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/appointments';

    getAll(filters?: AppointmentFilters): Observable<AppointmentResponse[]> {
        let params = new HttpParams();
        if (filters?.patientId != null) {
            params = params.set('patientId', String(filters.patientId));
        }
        if (filters?.status) {
            params = params.set('status', filters.status);
        }
        if (filters?.start) {
            params = params.set('start', filters.start);
        }
        if (filters?.end) {
            params = params.set('end', filters.end);
        }
        return this.http.get<AppointmentResponse[]>(this.baseUrl, { params });
    }

    create(payload: AppointmentRequest): Observable<AppointmentResponse> {
        return this.http.post<AppointmentResponse>(this.baseUrl, payload);
    }

    update(id: number, payload: AppointmentRequest): Observable<AppointmentResponse> {
        return this.http.put<AppointmentResponse>(`${this.baseUrl}/${id}`, payload);
    }

    updateStatus(id: number, status: AppointmentStatus): Observable<AppointmentResponse> {
        return this.http.patch<AppointmentResponse>(`${this.baseUrl}/${id}/status`, { status });
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
}