package com.caretrack.backend.repository;

import com.caretrack.backend.entity.Appointment;
import com.caretrack.backend.model.AppointmentStatus;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatientIdOrderByAppointmentTimeAsc(Long patientId);

    List<Appointment> findByStatusOrderByAppointmentTimeAsc(AppointmentStatus status);

    List<Appointment> findByAppointmentTimeBetweenOrderByAppointmentTimeAsc(
            LocalDateTime start,
            LocalDateTime end);

    List<Appointment> findAllByOrderByAppointmentTimeAsc();

    List<Appointment> findByProviderNameOrderByAppointmentTimeAsc(String providerName);
}