import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';

export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = 'http://localhost:8080/api/auth';

  readonly user = signal<AuthUser | null>(null);
  readonly checked = signal(false);

  login(email: string, password: string): Observable<AuthUser> {
    return this.http.post<AuthUser>(
      `${this.baseUrl}/login`,
      { email, password },
      { withCredentials: true }
    ).pipe(tap((user) => this.user.set(user)));
  }

  checkSession(): Observable<boolean> {
    return this.http.get<AuthUser>(`${this.baseUrl}/me`, { withCredentials: true }).pipe(
      tap((user) => this.user.set(user)),
      map(() => true),
      catchError((error: HttpErrorResponse) => {
        this.user.set(null);
        return of(error.status !== 401);
      }),
      tap(() => this.checked.set(true))
    );
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/logout`, {}, { withCredentials: true }).pipe(
      tap(() => this.user.set(null))
    );
  }
}
