package com.project.back_end.repo;

import java.util.Collection;
import java.util.List;

import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import com.project.back_end.models.Prescription;

@Repository
public interface PrescriptionRepository extends MongoRepository<Prescription, String> {

    // Find prescriptions by appointment ID
    List<Prescription> findByAppointmentId(Long appointmentId);

    // Find all prescriptions assigned to a patient's appointments
    List<Prescription> findByAppointmentIdIn(Collection<Long> appointmentIds);
}
