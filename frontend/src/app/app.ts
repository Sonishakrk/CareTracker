import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Patients } from './components/patients/patients';

@Component({
  imports: [RouterOutlet, Patients],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('frontend');
}
