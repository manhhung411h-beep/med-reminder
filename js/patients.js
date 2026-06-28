let pModal = null;
let allPatients = [];

document.addEventListener("DOMContentLoaded", () => {
  // 1. Kiểm tra phân quyền bảo mật (Chỉ admin/bác sĩ mới được vào)
  if (
    localStorage.getItem("isLoggedIn") !== "true" ||
    localStorage.getItem("userRole") !== "admin"
  ) {
    window.location.href = "login.html";
    return;
  }

  // 2. Chức năng Đăng xuất
  document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
  });

  // Khởi tạo Modal của Bootstrap 5
  pModal = new bootstrap.Modal(document.getElementById("patientModal"));

  // 3. Tải danh sách bệnh nhân lên bảng
  loadPatients();

  // 4. Sự kiện khi bấm nút mở form "Tiếp nhận Bệnh nhân"
  document.getElementById("btnAddPatient").addEventListener("click", () => {
    document.getElementById("patientModalTitle").innerText =
      "Tiếp nhận Bệnh nhân mới";
    document.getElementById("patientForm").reset();
    document.getElementById("patientId").value = ""; // Reset ID về rỗng để hiểu là thêm mới
    document.getElementById("errPName").style.display = "none";
    pModal.show();
  });

  // 5. Sự kiện bấm nút Lưu Hồ Sơ
  document
    .getElementById("btnSavePatient")
    .addEventListener("click", savePatient);
});

// Hàm hiển thị danh sách (READ)
function loadPatients() {
  const tbody = document.getElementById("patientTableBody");
  tbody.innerHTML =
    '<tr><td colspan="4" class="text-center py-4"><div class="spinner-border text-success"></div></td></tr>';

  getPatients().then((data) => {
    allPatients = data;
    tbody.innerHTML = "";

    if (data.length === 0) {
      tbody.innerHTML =
        '<tr><td colspan="4" class="text-center text-muted py-4">Chưa có dữ liệu bệnh nhân.</td></tr>';
      return;
    }

    data.forEach((item) => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
                <td class="ps-4 text-muted">#BN-${item.id}</td>
                <td class="fw-bold text-dark">${item.name}</td>
                <td><span class="badge bg-info text-dark"><i class="bi bi-door-open"></i> ${item.room || "Chưa xếp phòng"}</span></td>
                <td class="text-center pe-4">
                    <button class="btn btn-sm btn-light text-primary btn-edit-p me-1 shadow-sm" data-id="${item.id}"><i class="bi bi-pencil-square"></i></button>
                    <button class="btn btn-sm btn-light text-danger btn-delete-p shadow-sm" data-id="${item.id}"><i class="bi bi-trash3"></i></button>
                </td>
            `;
      tbody.appendChild(tr);
    });

    attachPatientEvents(); // Gắn sự kiện jQuery cho các nút sửa/xóa
  });
}

// Hàm gắn sự kiện Sửa/Xóa bằng jQuery
function attachPatientEvents() {
  // Chức năng Sửa (Đổ dữ liệu cũ lên Form)
  $(".btn-edit-p")
    .off("click")
    .on("click", function () {
      const id = $(this).data("id");
      const p = allPatients.find((item) => item.id == id);
      if (p) {
        $("#patientId").val(p.id);
        $("#pName").val(p.name);
        $("#pRoom").val(p.room);
        document.getElementById("errPName").style.display = "none";
        $("#patientModalTitle").text("Cập nhật Hồ sơ Bệnh nhân");
        pModal.show();
      }
    });

  // Chức năng Xóa (DELETE API)
  $(".btn-delete-p")
    .off("click")
    .on("click", function () {
      const btn = $(this);
      const id = btn.data("id");

      if (confirm("Bạn có chắc chắn muốn xóa bệnh nhân này không?")) {
        btn
          .html('<span class="spinner-border spinner-border-sm"></span>')
          .prop("disabled", true);

        // Thực hiện gọi API phương thức DELETE trực tiếp
        fetch(`${API_URL}/patients/${id}`, { method: "DELETE" }).then(() => {
          showToast("Đã xóa hồ sơ bệnh nhân thành công!");
          // Hiệu ứng fadeOut biến mất mượt mà của jQuery
          btn.closest("tr").fadeOut(400, () => loadPatients());
        });
      }
    });
}

// Chức năng Lưu dữ liệu (Form Validation JS Thuần + POST/PUT API)
function savePatient() {
  const id = document.getElementById("patientId").value;
  const name = document.getElementById("pName").value.trim();
  const room = document.getElementById("pRoom").value.trim();

  // Validation bằng JS thuần
  if (name === "") {
    document.getElementById("errPName").style.display = "block";
    return;
  }

  const payload = { name: name, room: room };
  const btnSave = document.getElementById("btnSavePatient");
  btnSave.innerHTML =
    '<span class="spinner-border spinner-border-sm"></span> Đang lưu...';
  btnSave.disabled = true;

  // Tự động phân luồng: Nếu có ID cũ thì là Cập nhật (PUT), chưa có ID thì là Tạo mới (POST)
  const fetchOptions = {
    method: id ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };
  const endpoint = id ? `${API_URL}/patients/${id}` : `${API_URL}/patients`;

  fetch(endpoint, fetchOptions)
    .then((res) => res.json())
    .then(() => {
      pModal.hide();
      btnSave.innerHTML = "Lưu Hồ Sơ";
      btnSave.disabled = false;
      showToast(
        id ? "Cập nhật thông tin thành công!" : "Đã tiếp nhận bệnh nhân mới!",
      );
      loadPatients(); // Tải lại danh sách bảng
    });
}
