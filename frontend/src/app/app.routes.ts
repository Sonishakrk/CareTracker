import { Routes } from '@angular/router';
import { Patients } from './components/patients/patients';
import { Appointments } from './components/appointments/appointments';
import { Providers } from './components/providers/providers';
import { ProviderDashboard } from './components/provider-dashboard/provider-dashboard';
import { Login } from './components/login/login';
import { authGuard, providerGuard, staffGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'patients', component: Patients, canActivate: [authGuard, staffGuard] },
  { path: 'appointments', component: Appointments, canActivate: [authGuard, staffGuard] },
  { path: 'providers', component: Providers, canActivate: [authGuard, staffGuard] },
  { path: 'provider-dashboard', component: ProviderDashboard, canActivate: [authGuard, providerGuard] },
  { path: '**', redirectTo: 'patients' },
];