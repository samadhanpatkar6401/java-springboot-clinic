package com.project.back_end.services;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.project.back_end.models.Appointment;
import com.project.back_end.models.Patient;
import com.project.back_end.models.Prescription;
import com.project.back_end.repo.AppointmentRepository;
import com.project.back_end.repo.PatientRepository;
import com.project.back_end.repo.PrescriptionRepository;

@Service
public class PrescriptionService {

    private final PrescriptionRepository prescriptionRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final TokenService tokenService;

    public PrescriptionService(PrescriptionRepository prescriptionRepository,
                               AppointmentRepository appointmentRepository,
                               PatientRepository patientRepository,
                               TokenService tokenService) {
        this.prescriptionRepository = prescriptionRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
        this.tokenService = tokenService;
    }

    /* ============================================================
       1. SAVE PRESCRIPTION
       ============================================================ */

    public boolean savePrescription(Prescription prescription) {

        // Check if prescription already exists
        List<Prescription> existing =
                prescriptionRepository.findByAppointmentId(
                        prescription.getAppointmentId());

        if (!existing.isEmpty()) {
            return false;   // already exists
        }

        prescriptionRepository.save(prescription);
        return true;
    }

    /* ============================================================
       2. GET PRESCRIPTION
       ============================================================ */

    public Prescription getPrescription(Long appointmentId) {

        List<Prescription> prescriptions =
                prescriptionRepository.findByAppointmentId(appointmentId);

        if (prescriptions.isEmpty()) {
            return null;
        }

        return prescriptions.get(0);
    }
    /* ============================================================
       3. GET PRESCRIPTIONS FOR LOGGED-IN PATIENT
       ============================================================ */

    public List<Map<String, Object>> getPrescriptionsForPatient(String token) {

        String email = tokenService.extractIdentifier(token);
        Patient patient = patientRepository.findByEmail(email);

        if (patient == null) {
            return List.of();
        }

        List<Appointment> appointments =
                appointmentRepository.findByPatientId(patient.getId());

        List<Long> appointmentIds = appointments
                .stream()
                .map(Appointment::getId)
                .collect(Collectors.toList());

        if (appointmentIds.isEmpty()) {
            return List.of();
        }

        Map<Long, Appointment> appointmentsById = appointments
                .stream()
                .collect(Collectors.toMap(Appointment::getId, appointment -> appointment));

        return prescriptionRepository.findByAppointmentIdIn(appointmentIds)
                .stream()
                .map(prescription -> {
                    Appointment appointment = appointmentsById.get(prescription.getAppointmentId());

                    return Map.<String, Object>of(
                            "id", prescription.getId(),
                            "appointmentId", prescription.getAppointmentId(),
                            "patientName", prescription.getPatientName(),
                            "medication", prescription.getMedication(),
                            "dosage", prescription.getDosage(),
                            "doctorNotes", prescription.getDoctorNotes() == null ? "" : prescription.getDoctorNotes(),
                            "doctorName", appointment.getDoctor().getName(),
                            "appointmentDate", appointment.getAppointmentTime().toLocalDate(),
                            "appointmentTime", appointment.getAppointmentTime().toLocalTime()
                    );
                })
                .collect(Collectors.toList());
    }

}

