package com.caretrack.backend.service;

import com.caretrack.backend.dto.AppointmentRequest;
import com.caretrack.backend.dto.AppointmentResponse;
import com.caretrack.backend.entity.Appointment;
import com.caretrack.backend.entity.Patient;
import com.caretrack.backend.exception.ResourceNotFoundException;
import com.caretrack.backend.model.AppointmentStatus;
import com.caretrack.backend.repository.AppointmentRepository;
import com.caretrack.backend.repository.PatientRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;

    public AppointmentService(
            AppointmentRepository appointmentRepository,
            PatientRepository patientRepository) {
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    public List<AppointmentResponse> findAll(
            Long patientId,
            AppointmentStatus status,
            LocalDateTime start,
            LocalDateTime end) {
        List<Appointment> appointments;
        if (patientId != null) {
            appointments = appointmentRepository.findByPatientIdOrderByAppointmentTimeAsc(patientId);
        } else if (status != null) {
            appointments = appointmentRepository.findByStatusOrderByAppointmentTimeAsc(status);
        } else if (start != null && end != null) {
            appointments = appointmentRepository.findByAppointmentTimeBetweenOrderByAppointmentTimeAsc(
                    start, end);
        } else {
            appointments = appointmentRepository.findAllByOrderByAppointmentTimeAsc();
        }
        return appointments.stream().map(this::toResponse).toList();
    }

    public AppointmentResponse findById(Long id) {
        return toResponse(getAppointmentOrThrow(id));
    }

    public List<AppointmentResponse> findByProviderName(String providerName) {
        return appointmentRepository.findByProviderNameOrderByAppointmentTimeAsc(providerName)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AppointmentResponse create(AppointmentRequest request) {
        Patient patient = getPatientOrThrow(request.patientId());
        Integer duration = request.durationMinutes() != null ? request.durationMinutes() : 30;
        AppointmentStatus status = request.status() != null
                ? request.status()
                : AppointmentStatus.SCHEDULED;

        Appointment appointment = new Appointment(
                patient,
                request.providerName().trim(),
                request.appointmentTime(),
                duration,
                request.reason().trim(),
                status
        );
        return toResponse(appointmentRepository.save(appointment));
    }

    @Transactional
    public AppointmentResponse update(Long id, AppointmentRequest request) {
        Appointment appointment = getAppointmentOrThrow(id);
        Patient patient = getPatientOrThrow(request.patientId());

        appointment.setPatient(patient);
        appointment.setProviderName(request.providerName().trim());
        appointment.setAppointmentTime(request.appointmentTime());
        appointment.setDurationMinutes(
                request.durationMinutes() != null ? request.durationMinutes() : 30);
        appointment.setReason(request.reason().trim());
        if (request.status() != null) {
            appointment.setStatus(request.status());
        }
        return toResponse(appointment);
    }

    @Transactional
    public AppointmentResponse updateStatus(Long id, AppointmentStatus status) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointment.setStatus(status);
        return toResponse(appointment);
    }

    @Transactional
    public void delete(Long id) {
        Appointment appointment = getAppointmentOrThrow(id);
        appointmentRepository.delete(appointment);
    }

    private Appointment getAppointmentOrThrow(Long id) {
        return appointmentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Appointment not found: " + id));
    }

    private Patient getPatientOrThrow(Long patientId) {
        return patientRepository.findById(patientId)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found: " + patientId));
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        Patient patient = appointment.getPatient();
        String fullName = (patient.getFirstName() + " " + patient.getLastName()).trim();
        return new AppointmentResponse(
                appointment.getId(),
                patient.getId(),
                fullName,
                appointment.getProviderName(),
                appointment.getAppointmentTime(),
                appointment.getDurationMinutes(),
                appointment.getReason(),
                appointment.getStatus(),
                appointment.getCreatedAt()
        );
    }
}