import { Routes } from '@angular/router';
import { Patients } from './components/patients/patients';
import { Appointments } from './components/appointments/appointments';
import { Providers } from './components/providers/providers';

export const routes: Routes = [
  { path: '', redirectTo: 'patients', pathMatch: 'full' },
  { path: 'patients', component: Patients },
  { path: 'appointments', component: Appointments },
  { path: 'providers', component: Providers },
  { path: '**', redirectTo: 'patients' },
];