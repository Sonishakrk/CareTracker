import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProviderService } from '../../services/provider.service';
import { AppointmentResponse, PatientResponse } from '../../models/caretrack.models';

@Component({
  selector: 'app-provider-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './provider-dashboard.html',
  styleUrl: './provider-dashboard.css',
})
export class ProviderDashboard implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly providerService = inject(ProviderService);
  private readonly router = inject(Router);

  readonly patients = signal<PatientResponse[]>([]);
  readonly appointments = signal<AppointmentResponse[]>([]);
  readonly loading = signal(true);
  readonly errorMessage = signal<string | null>(null);

  ngOnInit(): void {
    this.providerService.getDashboard().subscribe({
      next: (dashboard) => {
        this.patients.set(dashboard.patients);
        this.appointments.set(dashboard.appointments);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load assigned patients and appointments.');
        this.loading.set(false);
      },
    });
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
