package com.caretrack.backend.service;

import java.util.List;
import java.util.NoSuchElementException;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.caretrack.backend.dto.PatientRequest;
import com.caretrack.backend.dto.PatientResponse;
import com.caretrack.backend.entity.Patient;
import com.caretrack.backend.exception.ResourceNotFoundException;
import com.caretrack.backend.model.IntakeStatus;
import com.caretrack.backend.repository.PatientRepository;

@Service
@Transactional(readOnly = true)
public class PatientService {
	private final PatientRepository patientRepository;

	public PatientService(PatientRepository patientRepository) {
		this.patientRepository = patientRepository;
	}
	
	private Patient getPatientOrThrow(Long id) {
        return patientRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found: " + id));
    }

    private String normalizeEmail(String email) {
        if (email == null || email.isBlank()) {
            return null;
        }
        return email.trim().toLowerCase();
    }

    private PatientResponse toResponse(Patient patient) {
        return new PatientResponse(
                patient.getId(),
                patient.getFirstName(),
                patient.getLastName(),
                patient.getDateOfBirth(),
                patient.getEmail(),
                patient.getPhone(),
                patient.getGender(),
                patient.getIntakeStatus(),
                patient.getCreatedAt(),
                patient.getUpdatedAt()
        );
    }
    
    public PatientResponse findById(Long id) {
    	Patient patient = getPatientOrThrow(id);
    	return toResponse(patient);
	}

	public List<PatientResponse> findByIds(List<Long> ids) {
	    if (ids.isEmpty()) {
	        return List.of();
	    }
	    return patientRepository.findAllById(ids).stream()
	            .map(this::toResponse)
	            .toList();
	}
    
    public List<PatientResponse> findAll(IntakeStatus intakeStatus, String query) {
        List<Patient> patients;

        if (query != null && !query.isBlank()) {
            String trimmed = query.trim();
            patients = patientRepository
                    .findByLastNameOrFirstName(trimmed, trimmed);
        } else if (intakeStatus != null) {
            patients = patientRepository.findByIntakeStatus(intakeStatus);
        } else {
            patients = patientRepository.findAll();
        }

        return patients.stream()
                .map(this::toResponse)
                .toList();
    }
    
    //create, update and delete
    @Transactional
    public PatientResponse create(PatientRequest request) {
        String normalizedEmail = normalizeEmail(request.email());
        if (normalizedEmail != null && patientRepository.existsByEmail(normalizedEmail)) {
            throw new IllegalArgumentException("Email already in use: " + normalizedEmail);
        }

        Patient patient = new Patient(
                request.firstName().trim(),
                request.lastName().trim(),
                request.dateOfBirth(),
                normalizedEmail,
                request.phone().trim(),
                request.resolvedGender(),
                request.resolvedIntakeStatus()
        );

        return toResponse(patientRepository.save(patient));
    }
    
    @Transactional
    public PatientResponse update(Long id, PatientRequest request) {
        Patient patient = getPatientOrThrow(id);

        String normalizedEmail = normalizeEmail(request.email());
        if (normalizedEmail != null) {
            patientRepository.findByEmail(normalizedEmail)
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new IllegalArgumentException("Email already in use: " + normalizedEmail);
                    });
        }

        patient.setFirstName(request.firstName().trim());
        patient.setLastName(request.lastName().trim());
        patient.setDateOfBirth(request.dateOfBirth());
        patient.setEmail(normalizedEmail);
        patient.setPhone(request.phone().trim());
        patient.setGender(request.resolvedGender());
        patient.setIntakeStatus(request.resolvedIntakeStatus());

        return toResponse(patientRepository.save(patient));
    }
    
    @Transactional
    public void delete(Long id) {
        Patient patient = getPatientOrThrow(id);
        patientRepository.delete(patient);
    }

}
