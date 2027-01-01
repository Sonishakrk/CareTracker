import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { ProviderService } from '../../services/provider.service';
import { ProviderResponse } from '../../models/caretrack.models';

@Component({
  imports: [CommonModule, ReactiveFormsModule, RouterLink, RouterLinkActive],
  selector: 'app-providers',
  styleUrl: './providers.css',
  templateUrl: './providers.html',
})
export class Providers implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly providerService = inject(ProviderService);
  private readonly fb = inject(FormBuilder);

  readonly providers = signal<ProviderResponse[]>([]);
  readonly loading = signal(false);
  readonly saving = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly successMessage = signal<string | null>(null);
  readonly uploadingProviderId = signal<number | null>(null);
  readonly editingDepartmentId = signal<number | null>(null);
  readonly departmentDraft = signal('');

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
    department: ['', [Validators.required]],
  });

  ngOnInit(): void {
    this.loadProviders();
  }

  loadProviders(): void {
    this.loading.set(true);
    this.providerService.getAll().subscribe({
      next: (providers) => {
        this.providers.set(providers);
        this.loading.set(false);
      },
      error: () => {
        this.errorMessage.set('Failed to load providers.');
        this.loading.set(false);
      },
    });
  }

  createProvider(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.saving.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);
    this.providerService.create(this.form.getRawValue()).subscribe({
      next: () => {
        this.saving.set(false);
        this.successMessage.set('Provider account created.');
        this.form.reset();
        this.loadProviders();
      },
      error: () => {
        this.saving.set(false);
        this.errorMessage.set('Failed to create provider. The email may already exist.');
      },
    });
  }

  initials(fullName: string): string {
    return fullName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join('');
  }

  uploadPicture(provider: ProviderResponse, event: Event): void {
    const input = event.target as HTMLInputElement;
    const picture = input.files?.[0];
    if (!picture) return;

    this.uploadingProviderId.set(provider.id);
    this.errorMessage.set(null);
    this.providerService.uploadPicture(provider.id, picture).subscribe({
      next: (updatedProvider) => {
        this.providers.update((providers) =>
          providers.map((current) =>
            current.id === updatedProvider.id ? updatedProvider : current
          )
        );
        this.uploadingProviderId.set(null);
        input.value = '';
      },
      error: () => {
        this.uploadingProviderId.set(null);
        this.errorMessage.set('Failed to upload provider picture.');
        input.value = '';
      },
    });
  }

  startDepartmentEdit(provider: ProviderResponse): void {
    this.editingDepartmentId.set(provider.id);
    this.departmentDraft.set(provider.department ?? '');
  }

  cancelDepartmentEdit(): void {
    this.editingDepartmentId.set(null);
    this.departmentDraft.set('');
  }

  saveDepartment(provider: ProviderResponse): void {
    const department = this.departmentDraft().trim();
    if (!department) return;

    this.providerService.updateDepartment(provider.id, department).subscribe({
      next: (updatedProvider) => {
        this.providers.update((providers) =>
          providers.map((current) =>
            current.id === updatedProvider.id ? updatedProvider : current
          )
        );
        this.cancelDepartmentEdit();
      },
      error: () => {
        this.errorMessage.set('Failed to update provider department.');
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
