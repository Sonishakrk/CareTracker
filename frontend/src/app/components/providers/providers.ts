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

  readonly form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(8)]],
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

  logout(): void {
    this.auth.logout().subscribe({
      next: () => this.router.navigate(['/login']),
      error: () => this.router.navigate(['/login']),
    });
  }
}
