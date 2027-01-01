import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { AppointmentService } from '../../services/appointment.service';
import { PatientService } from '../../services/patient.service';
import { AuthService } from '../../services/auth.service';
import {
  ApiError,
  AppointmentRequest,
  AppointmentResponse,
  AppointmentStatus,
  PatientResponse,
} from '../../models/caretrack.models';

export const APPOINTMENT_STATUSES: readonly AppointmentStatus[] = [
  'SCHEDULED',
  'CHECKED_IN',
  'COMPLETED',
  'CANCELLED',
];

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './appointments.html',
  styleUrl: './appointments.css',
})
export class Appointments implements OnInit {
  private readonly appointmentService = inject(AppointmentService);
  private readonly patientService = inject(PatientService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly statuses = APPOINTMENT_STATUSES;
  readonly appointments = signal<AppointmentResponse[]>([]);
  readonly patients = signal<PatientResponse[]>([]);
  readonly selectedPatientFilter = signal<string>('');
  readonly selectedStatusFilter = signal<string>('');
  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly editingAppointmentId = signal<number | null>(null);

  readonly patientNameMap = computed(() => {
    const map = new Map<number, string>();
    for (const p of this.patients()) {
      map.set(p.id, `${p.firstName} ${p.lastName}`);
    }
    return map;
  });

  readonly form = this.fb.nonNullable.group({
    patientId: ['', [Validators.required]],
    scheduledAt: ['', [Validators.required]],
    status: ['SCHEDULED' as AppointmentStatus, [Validators.required]],
    reason: ['', [Validators.maxLength(255)]],
    notes: [''],
  });

  ngOnInit(): void {
    this.loadPatients();
    this.loadAppointments();
  }

  loadPatients(): void {
    this.patientService.getAll().subscribe({
      next: (data) => this.patients.set(data),
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to load patients.'));
      },
    });
  }

  loadAppointments(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    const patientId = this.selectedPatientFilter()
      ? Number(this.selectedPatientFilter())
      : undefined;
    const status = this.selectedStatusFilter()
      ? (this.selectedStatusFilter() as AppointmentStatus)
      : undefined;

    this.appointmentService.getAll({ patientId, status }).subscribe({
      next: (data) => {
        this.appointments.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to load appointments.'));
        this.loading.set(false);
      },
    });
  }

  onPatientFilterChange(value: string): void {
    this.selectedPatientFilter.set(value);
    this.loadAppointments();
  }

  onStatusFilterChange(value: string): void {
    this.selectedStatusFilter.set(value);
    this.loadAppointments();
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }

  clearFilters(): void {
    this.selectedPatientFilter.set('');
    this.selectedStatusFilter.set('');
    this.loadAppointments();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: AppointmentRequest = {
      patientId: Number(raw.patientId),
      appointmentTime: raw.scheduledAt,
      status: raw.status,
      reason: raw.reason.trim() ?? '',
      providerName: ''
    };

    const editingId = this.editingAppointmentId();
    const request$ =
      editingId !== null
        ? this.appointmentService.update(editingId, payload)
        : this.appointmentService.create(payload);

    this.saving.set(true);
    this.errorMessage.set(null);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.resetForm();
        this.loadAppointments();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to save appointment.'));
        this.saving.set(false);
      },
    });
  }

  startEdit(appt: AppointmentResponse): void {
    this.editingAppointmentId.set(appt.id);
    this.errorMessage.set(null);
    this.form.setValue({
      patientId: String(appt.patientId),
      scheduledAt: this.toDatetimeLocal(appt.appointmentTime),
      status: appt.status,
      reason: appt.reason ?? '',
      notes: appt.notes ?? '',
    });
  }

  updateStatus(appt: AppointmentResponse, status: AppointmentStatus): void {
    this.errorMessage.set(null);
    this.appointmentService.updateStatus(appt.id, status ).subscribe({
      next: () => this.loadAppointments(),
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to update status.'));
      },
    });
  }

  deleteAppointment(appt: AppointmentResponse): void {
    const confirmed = confirm(`Delete appointment #${appt.id}?`);
    if (!confirmed) return;

    this.errorMessage.set(null);
    this.appointmentService.delete(appt.id).subscribe({
      next: () => {
        if (this.editingAppointmentId() === appt.id) {
          this.resetForm();
        }
        this.loadAppointments();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to delete appointment.'));
      },
    });
  }

  resetForm(): void {
    this.editingAppointmentId.set(null);
    this.form.reset({
      patientId: '',
      scheduledAt: '',
      status: 'SCHEDULED',
      reason: '',
      notes: '',
    });
  }

  patientLabel(patientId: number): string {
    return this.patientNameMap().get(patientId) ?? `Patient #${patientId}`;
  }

  private toDatetimeLocal(isoOrLocal: string): string {
    return isoOrLocal.length >= 16 ? isoOrLocal.slice(0, 16) : isoOrLocal;
  }

  private extractErrorMessage(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as Partial<ApiError> | null;
    return body?.message || err.message || fallback;
  }
}