import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PatientRequest, PatientResponse } from '../models/caretrack.models';

@Injectable({ providedIn: 'root' })
export class PatientService {
    private readonly http = inject(HttpClient);
    private readonly baseUrl = 'http://localhost:8080/api/patients';

    getAll(): Observable<PatientResponse[]> {
        return this.http.get<PatientResponse[]>(this.baseUrl);
    }

    getById(id: number): Observable<PatientResponse> {
        return this.http.get<PatientResponse>(`${this.baseUrl}/${id}`);
    }

    create(payload: PatientRequest): Observable<PatientResponse> {
        return this.http.post<PatientResponse>(this.baseUrl, payload);
    }

    update(id: number, payload: PatientRequest): Observable<PatientResponse> {
        return this.http.put<PatientResponse>(`${this.baseUrl}/${id}`, payload);
    }

    delete(id: number): Observable<void> {
        return this.http.delete<void>(`${this.baseUrl}/${id}`);
    }
}