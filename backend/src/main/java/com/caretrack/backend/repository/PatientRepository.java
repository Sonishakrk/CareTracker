package com.caretrack.backend.repository;

import com.caretrack.backend.entity.Patient;
import com.caretrack.backend.model.IntakeStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByEmail(String email);

    boolean existsByEmail(String email);

    List<Patient> findByIntakeStatus(IntakeStatus intakeStatus);

    List<Patient> findByLastNameContainingIgnoreCaseOrFirstNameContainingIgnoreCase(
            String lastName, String firstName);
}