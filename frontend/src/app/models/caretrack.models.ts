export type AppointmentStatus =
    | 'SCHEDULED'
    | 'CHECKED_IN'
    | 'COMPLETED'
    | 'CANCELLED';

export interface PatientResponse {
    id: number;
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
}

export interface ProviderResponse {
    id: number;
    fullName: string;
    email: string;
    profilePicture?: string;
    department: string;
}

export interface ProviderRequest {
    fullName: string;
    email: string;
    password: string;
    department: string;
}

export interface ProviderDashboard {
    patients: PatientResponse[];
    appointments: AppointmentResponse[];
}

export interface PatientRequest {
    firstName: string;
    lastName: string;
    email?: string;
    phone?: string;
    dateOfBirth?: string;
}

export interface AppointmentResponse {
    id: number;
    patientId: number;
    patientName: string;
    providerName?: string;
    appointmentTime: string;
    durationMinutes: number;
    reason: string;
    status: AppointmentStatus;
    createdAt: string;
    notes: string;
}

export interface AppointmentRequest {
    patientId: number;
    providerName?: string;
    appointmentTime: string;
    durationMinutes?: number;
    reason: string;
    status?: AppointmentStatus;
}

export interface ApiError {
    status: number;
    error: string;
    message: string;
    path?: string;
    timestamp?: string;
    details?: Record<string, string>;
}