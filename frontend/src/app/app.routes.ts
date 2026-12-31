import { Routes } from '@angular/router';
import { Patients } from './components/patients/patients';
import { Appointments } from './components/appointments/appointments';
import { Providers } from './components/providers/providers';
import { Login } from './components/login/login';
import { authGuard } from './auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'login', component: Login },
  { path: 'patients', component: Patients, canActivate: [authGuard] },
  { path: 'appointments', component: Appointments, canActivate: [authGuard] },
  { path: 'providers', component: Providers, canActivate: [authGuard] },
  { path: '**', redirectTo: 'patients' },
];