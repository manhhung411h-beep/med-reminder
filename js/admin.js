let currentModal = null;
let allSchedules = []; // Lưu trữ mảng dữ liệu tạm để dùng cho chức năng Edit

document.addEventListener("DOMContentLoaded", () => {
  // Kiểm tra quyền (Chỉ admin mới được vào)
  if (
    localStorage.getItem("isLoggedIn") !== "true" ||
    localStorage.getItem("userRole") !== "admin"
  ) {
    window.location.href = "login.html";
    return;
  }

  // Đăng xuất
  document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
  });

  currentModal = new bootstrap.Modal(document.getElementById("formModal"));

  // Tải dữ liệu lên bảng
  loadTableData();

  // Tải danh sách bệnh nhân
  loadPatientDropdown();

  // Mở Modal để THÊM MỚI (Đã xóa đoạn bị lặp ở đây)
  document.getElementById("btnAdd").addEventListener("click", () => {
    document.getElementById("modalTitle").innerText = "Thêm Lịch Mới";
    document.getElementById("scheduleForm").reset();
    document.getElementById("recordId").value = ""; // Reset ID về rỗng
    hideErrors();
    currentModal.show();
  });

  // Bắt sự kiện LƯU DỮ LIỆU
  document.getElementById("btnSave").addEventListener("click", handleSave);
});

// Hàm Load dữ liệu (READ)
function loadTableData() {
  const tbody = document.getElementById("tableBody");
  tbody.innerHTML =
    '<tr><td colspan="6" class="text-center py-4"><div class="spinner-border text-primary"></div></td></tr>';

  getSchedules().then((data) => {
    allSchedules = data;
    tbody.innerHTML = "";

    if (data.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="6" class="text-center text-muted py-4">Chưa có dữ liệu. Hãy thêm mới!</td></tr>';
      return;
    }

    data.forEach((item) => {
      const statusBadge = item.isTaken
        ? '<span class="badge bg-success-subtle text-success border border-success-subtle">Đã uống</span>'
        : '<span class="badge bg-warning-subtle text-warning-emphasis border border-warning-subtle">Chưa uống</span>';

      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td class="ps-4 fw-bold text-dark">${item.patientName}</td>
                <td>${item.medName}</td>
                <td>${item.dosage}</td>
                <td><span class="badge bg-light text-dark border"><i class="bi bi-clock"></i> ${item.time}</span></td>
                <td>${statusBadge}</td>
                <td class="text-center pe-4">
                    <button class="btn btn-sm btn-light text-primary btn-edit me-1 shadow-sm" data-id="${item.id}" title="Sửa"><i class="bi bi-pencil-square"></i></button>
                    <button class="btn btn-sm btn-light text-danger btn-delete shadow-sm" data-id="${item.id}" title="Xóa"><i class="bi bi-trash3"></i></button>
                </td>
            `;
      tbody.appendChild(tr);
    });

    attachTableEvents(); // Gắn sự kiện jQuery cho các nút vừa tạo
  });
}

// Hàm gắn sự kiện Sửa/Xóa (jQuery)
function attachTableEvents() {
  // Nút Sửa: Đổ dữ liệu lên Form
  $(".btn-edit")
    .off("click")
    .on("click", function () {
      const id = $(this).data("id");
      const record = allSchedules.find((item) => item.id == id);

      if (record) {
        $("#recordId").val(record.id);
        $("#patientName").val(record.patientName);
        $("#medName").val(record.medName);
        $("#dosage").val(record.dosage);
        $("#time").val(record.time);

        $("#modalTitle").text("Cập nhật Lịch Uống Thuốc");
        hideErrors();
        currentModal.show();
      }
    });

  // Nút Xóa (DELETE)
  $(".btn-delete")
    .off("click")
    .on("click", function () {
      const btn = $(this);
      const id = btn.data("id");

      if (
        confirm(
          "Bạn có chắc chắn muốn xóa lịch này không? Hành động này không thể hoàn tác.",
        )
      ) {
        btn
          .html('<span class="spinner-border spinner-border-sm"></span>')
          .prop("disabled", true);

        deleteSchedule(id).then(() => {
          showToast("Đã xóa dữ liệu thành công!");
          // Hiệu ứng jQuery ẩn dòng vừa xóa
          btn.closest("tr").fadeOut(400, function () {
            loadTableData();
          });
        });
      }
    });
}

// Xử lý Validation và Lưu Form (CREATE / UPDATE)
function handleSave() {
  const id = document.getElementById("recordId").value;
  const patientName = document.getElementById("patientName").value.trim();
  const medName = document.getElementById("medName").value.trim();
  const dosage = document.getElementById("dosage").value.trim();
  const time = document.getElementById("time").value;

  hideErrors();
  let isValid = true;

  // Form Validation (JS Thuần)
  if (patientName === "") {
    document.getElementById("errName").style.display = "block";
    isValid = false;
  }
  if (medName === "") {
    document.getElementById("errMed").style.display = "block";
    isValid = false;
  }
  if (dosage === "") {
    document.getElementById("errDosage").style.display = "block";
    isValid = false;
  }
  if (time === "") {
    document.getElementById("errTime").style.display = "block";
    isValid = false;
  }

  if (!isValid) return; // Chặn lưu nếu có lỗi

  // Dữ liệu payload
  const payload = {
    patientName: patientName,
    medName: medName,
    dosage: dosage,
    time: time,
    isTaken: false, // Trạng thái mặc định luôn là chưa uống khi tạo/sửa
  };

  const btnSave = document.getElementById("btnSave");
  btnSave.innerHTML =
    '<span class="spinner-border spinner-border-sm"></span> Đang lưu...';
  btnSave.disabled = true;

  if (id) {
    // Có ID tức là đang Sửa (PUT)
    // Vì hàm update toàn bộ payload chưa có trong api.js, ta gọi fetch trực tiếp ở đây
    fetch(`${API_URL}/schedules/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then((res) => res.json())
      .then(() => finishSave("Cập nhật thành công!"));
  } else {
    // Không có ID tức là Thêm mới (POST)
    addSchedule(payload).then(() => finishSave("Thêm lịch mới thành công!"));
  }
}

function hideErrors() {
  document.getElementById("errName").style.display = "none";
  document.getElementById("errMed").style.display = "none";
  document.getElementById("errDosage").style.display = "none";
  document.getElementById("errTime").style.display = "none";
}

function finishSave(msg) {
  currentModal.hide();
  const btnSave = document.getElementById("btnSave");
  btnSave.innerHTML = "Lưu Dữ Liệu";
  btnSave.disabled = false;
  showToast(msg);
  loadTableData();
}

function showToast(msg) {
  document.getElementById("toastMessage").innerText = msg;
  const toast = new bootstrap.Toast(document.getElementById("adminToast"));
  toast.show();
}

// Hàm kéo dữ liệu từ bảng Patients đổ vào thẻ Select
function loadPatientDropdown() {
  const select = document.getElementById("patientName");

  // Gọi hàm getPatients() từ file api.js
  getPatients()
    .then((patients) => {
      // Xóa chữ "Đang tải dữ liệu" và thay bằng chữ "Chọn bệnh nhân"
      select.innerHTML = '<option value="">-- Chọn bệnh nhân --</option>';

      // Vòng lặp đổ từng tên bệnh nhân vào danh sách
      patients.forEach((p) => {
        select.innerHTML += `<option value="${p.name}">${p.name} (Mã: ${p.id})</option>`;
      });
    })
    .catch((err) => {
      select.innerHTML = '<option value="">Lỗi tải danh sách</option>';
    });
}
