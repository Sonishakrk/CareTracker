import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Patients } from './components/patients/patients';
import { Appointments } from './components/appointments/appointments';
import { Providers } from './components/providers/providers';

@Component({
  imports: [RouterOutlet, Patients, Appointments, Providers],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
}
