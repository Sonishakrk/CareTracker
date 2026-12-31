import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { PatientService } from '../../services/patient.service';
import { ApiError, PatientRequest, PatientResponse } from '../../models/caretrack.models';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  templateUrl: './patients.html',
  styleUrl: './patients.css',
})
export class Patients implements OnInit {
  private readonly patientService = inject(PatientService);
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly patients = signal<PatientResponse[]>([]);
  readonly searchQuery = signal<string>('');
  readonly loading = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly errorMessage = signal<string | null>(null);
  readonly editingPatientId = signal<number | null>(null);

  readonly filteredPatients = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const list = this.patients();
    if (!query) return list;

    return list.filter((patient) =>
      [
        String(patient.id),
        patient.firstName,
        patient.lastName,
        patient.email ?? '',
        patient.phone ?? '',
        patient.dateOfBirth ?? '',
      ].some((value) => value.toLowerCase().includes(query))
    );
  });

  readonly form = this.fb.nonNullable.group({
    firstName: ['', [Validators.required, Validators.maxLength(100)]],
    lastName: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^\+?[0-9][0-9\s().-]{6,24}$/),
      Validators.maxLength(25),
    ]],
    dateOfBirth: [''],
  });

  ngOnInit(): void {
    this.loadPatients();
  }

  loadPatients(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.patientService.getAll().subscribe({
      next: (data) => {
        this.patients.set(data);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to load patients.'));
        this.loading.set(false);
      },
    });
  }

  onSearchChange(value: string): void {
    this.searchQuery.set(value);
  }

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    const payload: PatientRequest = {
      firstName: raw.firstName.trim(),
      lastName: raw.lastName.trim(),
      email: raw.email.trim(),
      phone: raw.phone.trim(),
      dateOfBirth: raw.dateOfBirth,
    };

    const editingId = this.editingPatientId();
    const request$ =
      editingId !== null
        ? this.patientService.update(editingId, payload)
        : this.patientService.create(payload);

    this.saving.set(true);
    this.errorMessage.set(null);

    request$.subscribe({
      next: () => {
        this.saving.set(false);
        this.resetForm();
        this.loadPatients();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to save patient.'));
        this.saving.set(false);
      },
    });
  }

  startEdit(patient: PatientResponse): void {
    this.editingPatientId.set(patient.id);
    this.errorMessage.set(null);
    this.form.setValue({
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email ?? '',
      phone: patient.phone ?? '',
      dateOfBirth: patient.dateOfBirth ?? '',
    });
  }

  deletePatient(patient: PatientResponse): void {
    const confirmed = confirm(`Delete ${patient.firstName} ${patient.lastName}?`);
    if (!confirmed) return;

    this.errorMessage.set(null);
    this.patientService.delete(patient.id).subscribe({
      next: () => {
        if (this.editingPatientId() === patient.id) {
          this.resetForm();
        }
        this.loadPatients();
      },
      error: (err: HttpErrorResponse) => {
        this.errorMessage.set(this.extractErrorMessage(err, 'Failed to delete patient.'));
      },
    });
  }

  resetForm(): void {
    this.editingPatientId.set(null);
    this.form.reset({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
    });
  }

  private extractErrorMessage(err: HttpErrorResponse, fallback: string): string {
    const body = err.error as Partial<ApiError> | null;
    return body?.message || err.message || fallback;
  }
}