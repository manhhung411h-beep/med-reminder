const API_URL = "https://6a3bf4cae4a07f202e163bc9.mockapi.io";

// --- BẢNG SCHEDULES (Lịch uống thuốc) ---
function getSchedules() {
  return fetch(`${API_URL}/schedules`).then((res) => res.json());
}

function toggleTakenStatus(id, currentStatus) {
  const newStatus = !currentStatus;
  return fetch(`${API_URL}/schedules/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ isTaken: newStatus }),
  }).then((res) => res.json());
}

function addSchedule(data) {
  return fetch(`${API_URL}/schedules`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  }).then((res) => res.json());
}

function deleteSchedule(id) {
  return fetch(`${API_URL}/schedules/${id}`, { method: "DELETE" }).then((res) =>
    res.json(),
  );
}

// --- BẢNG PATIENTS (Bệnh nhân) ---
function getPatients() {
  return fetch(`${API_URL}/patients`).then((res) => res.json());
}
