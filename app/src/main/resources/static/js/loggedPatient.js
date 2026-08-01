// loggedPatient.js 
import { getDoctors } from './services/doctorServices.js';
import { createDoctorCard } from './components/doctorCard.js';
import { filterDoctors } from './services/doctorServices.js';
import { bookAppointment } from './services/appointmentRecordService.js';
import { getPatientPrescriptions } from './services/prescriptionServices.js';


document.addEventListener("DOMContentLoaded", () => {
  loadDoctorCards();
  loadPatientPrescriptions();
});

async function loadPatientPrescriptions() {
  const prescriptionsDiv = document.getElementById("prescriptionsContent");
  const token = localStorage.getItem("token");

  if (!prescriptionsDiv) {
    return;
  }

  if (!token) {
    prescriptionsDiv.innerHTML = `<p class="empty-prescriptions">Login to view prescriptions allotted by your doctor.</p>`;
    return;
  }

  const prescriptions = await getPatientPrescriptions(token);

  if (!prescriptions.length) {
    prescriptionsDiv.innerHTML = `<p class="empty-prescriptions">No prescriptions have been allotted yet.</p>`;
    return;
  }

  prescriptionsDiv.innerHTML = "";

  prescriptions.forEach(prescription => {
    const card = document.createElement("article");
    card.className = "prescription-card";

    card.innerHTML = `
      <div class="prescription-card-header">
        <h3>${prescription.medication || "Prescription"}</h3>
        <span>${prescription.appointmentDate || ""}</span>
      </div>
      <p><strong>Doctor:</strong> ${prescription.doctorName || "Doctor"}</p>
      <p><strong>Dosage:</strong> ${prescription.dosage || "Not specified"}</p>
      <p><strong>Notes:</strong> ${prescription.doctorNotes || "No notes provided"}</p>
    `;

    prescriptionsDiv.appendChild(card);
  });
}

function loadDoctorCards() {
  getDoctors()
    .then(doctors => {
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = "";

      doctors.forEach(doctor => {
        const card = createDoctorCard(doctor);
        contentDiv.appendChild(card);
      });
    })
    .catch(error => {
      console.error("Failed to load doctors:", error);
    });
}

export function showBookingOverlay(e, doctor, patient) {
  const button = e.target;
  const rect = button.getBoundingClientRect();
  console.log(patient.name)
  console.log(patient)
  const ripple = document.createElement("div");
  ripple.classList.add("ripple-overlay");
  ripple.style.left = `${e.clientX}px`;
  ripple.style.top = `${e.clientY}px`;
  document.body.appendChild(ripple);

  setTimeout(() => ripple.classList.add("active"), 50);

  const modalApp = document.createElement("div");
  modalApp.classList.add("modalApp");

  modalApp.innerHTML = `
    <h2>Book Appointment</h2>
    <input class="input-field" type="text" value="${patient.name}" disabled />
    <input class="input-field" type="text" value="${doctor.name}" disabled />
    <input class="input-field" type="text" value="${doctor.specialty}" disabled/>
    <input class="input-field" type="email" value="${doctor.email}" disabled/>
    <input class="input-field" type="date" id="appointment-date" />
    <select class="input-field" id="appointment-time">
      <option value="">Select time</option>
      ${doctor.availableTimes.map(t => `<option value="${t}">${t}</option>`).join('')}
    </select>
    <button class="confirm-booking">Confirm Booking</button>
  `;

  document.body.appendChild(modalApp);

  setTimeout(() => modalApp.classList.add("active"), 600);

  modalApp.querySelector(".confirm-booking").addEventListener("click", async () => {
  const date = modalApp.querySelector("#appointment-date").value;
  const time = modalApp.querySelector("#appointment-time").value;
  const token = localStorage.getItem("token");
  const startTime = time.split('-')[0];

  const now = new Date();
  const selectedDateTime = new Date(`${date}T${startTime}:00`);

  if (!date || !time) {
    alert("Please select date and time");
    return;
  }

  if (selectedDateTime <= now) {
    alert("Please select a future date and time");
    return;
  }

  const appointment = {
    doctor: { id: doctor.id },
    patient: { id: patient.id },
    appointmentTime: `${date}T${startTime}:00`,
    status: 0
  };

  const { success, message } = await bookAppointment(appointment, token);

  if (success) {
    alert("Appointment Booked successfully");
    ripple.remove();
    modalApp.remove();
  } else {
    alert("❌ Failed to book an appointment :: " + message);
  }
});

}



// Filter Input
const searchBarElement = document.getElementById("searchBar");
const filterTimeElement = document.getElementById("filterTime");
const filterSpecialtyElement = document.getElementById("filterSpecialty");

searchBarElement?.addEventListener("input", filterDoctorsOnChange);
filterTimeElement?.addEventListener("change", filterDoctorsOnChange);
filterSpecialtyElement?.addEventListener("change", filterDoctorsOnChange);



function filterDoctorsOnChange() {
  if (!searchBarElement || !filterTimeElement || !filterSpecialtyElement) {
    return;
  }

  const searchBar = searchBarElement.value.trim();
  const filterTime = filterTimeElement.value;
  const filterSpecialty = filterSpecialtyElement.value;


  const name = searchBar.length > 0 ? searchBar : null;
  const time = filterTime.length > 0 ? filterTime : null;
  const specialty = filterSpecialty.length > 0 ? filterSpecialty : null;

  filterDoctors(name, time, specialty)
    .then(doctors => {
      const contentDiv = document.getElementById("content");
      contentDiv.innerHTML = "";

      if (doctors.length > 0) {
        console.log(doctors);
        doctors.forEach(doctor => {
          const card = createDoctorCard(doctor);
          contentDiv.appendChild(card);
        });
      } else {
        contentDiv.innerHTML = "<p>No doctors found with the given filters.</p>";
        console.log("Nothing");
      }
    })
    .catch(error => {
      console.error("Failed to filter doctors:", error);
      alert("❌ An error occurred while filtering doctors.");
    });
}

export function renderDoctorCards(doctors) {
  const contentDiv = document.getElementById("content");
  contentDiv.innerHTML = "";

  doctors.forEach(doctor => {
    const card = createDoctorCard(doctor);
    contentDiv.appendChild(card);
  });

}
