document.addEventListener("DOMContentLoaded", () => {
  // 1. Kiểm tra bảo mật: Nếu chưa đăng nhập thì đẩy ra ngoài
  if (localStorage.getItem("isLoggedIn") !== "true") {
    window.location.href = "login.html";
    return;
  }

  // 2. Chức năng Đăng xuất
  document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
  });

  // 3. Tải dữ liệu lịch thuốc
  loadSchedules();
});

// Hàm Render giao diện bằng Vanilla JS (Thao tác DOM)
function loadSchedules() {
  const listContainer = document.getElementById("scheduleList");
  const loading = document.getElementById("loading");

  loading.style.display = "block";
  listContainer.innerHTML = "";

  getSchedules().then((schedules) => {
    loading.style.display = "none";

    if (schedules.length === 0) {
      listContainer.innerHTML =
        '<div class="col-12 text-center text-muted mt-5">Hiện không có lịch uống thuốc nào.</div>';
      return;
    }

    schedules.forEach((item) => {
      // Xác định giao diện dựa trên trạng thái (true/false)
      const isTaken = item.isTaken;
      const cardBg = isTaken ? "item-done" : "bg-white";
      const iconClass = isTaken
        ? "bi-check-circle-fill text-success"
        : "bi-clock-history text-danger";

      // Text và CSS cho nút Toggle
      const btnClass = isTaken
        ? "btn-outline-secondary"
        : "btn-success shadow-sm";
      const btnText = isTaken
        ? '<i class="bi bi-arrow-counterclockwise"></i> Hoàn tác (Chưa uống)'
        : '<i class="bi bi-check2-all"></i> Đánh dấu đã uống';

      // Sinh HTML
      const html = `
                <div class="col-md-6 col-lg-4 schedule-item">
                    <div class="card hover-card h-100 ${cardBg} p-2">
                        <div class="card-body">
                            <div class="d-flex justify-content-between align-items-start mb-3">
                                <div>
                                    <h5 class="fw-bold text-primary mb-1">${item.patientName}</h5>
                                    <span class="badge bg-light text-dark border"><i class="bi bi-alarm"></i> Giờ uống: ${item.time}</span>
                                </div>
                                <i class="bi ${iconClass} fs-3"></i>
                            </div>
                            
                            <hr class="mt-0 mb-3 text-muted">
                            
                            <p class="mb-2"><strong>Thuốc:</strong> <span class="text-dark">${item.medName}</span></p>
                            <p class="mb-4"><strong>Liều dùng:</strong> <span class="text-dark">${item.dosage}</span></p>
                            
                            <div class="mt-auto">
                                <button class="btn ${btnClass} w-100 fw-bold btn-toggle py-2" 
                                        data-id="${item.id}" 
                                        data-status="${isTaken}">
                                    ${btnText}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
      listContainer.innerHTML += html;
    });

    // Gắn sự kiện jQuery cho các nút vừa sinh ra
    attachEvents();
  });
}

// Hàm gắn sự kiện Toggle bằng jQuery
function attachEvents() {
  $(".btn-toggle")
    .off("click")
    .on("click", function () {
      const btn = $(this);
      const id = btn.data("id");

      // Chuyển kiểu string sang boolean một cách an toàn
      const currentStatus =
        btn.data("status") === true || btn.data("status") === "true";

      // Hiện trạng thái Loading trên nút
      btn
        .html(
          '<span class="spinner-border spinner-border-sm"></span> Đang xử lý...',
        )
        .prop("disabled", true);

      // Gọi PUT API từ file api.js
      toggleTakenStatus(id, currentStatus).then((updatedRecord) => {
        // Xử lý thông báo Toast
        const isNowTaken = updatedRecord.isTaken;
        const msg = isNowTaken
          ? "Đã ghi nhận uống thuốc thành công!"
          : "Đã hoàn tác trạng thái!";

        $("#toastMessage").text(msg);

        // Đổi màu Toast (Xanh nếu hoàn thành, Vàng nếu hoàn tác)
        if (isNowTaken) {
          $("#statusToast")
            .removeClass("text-bg-warning")
            .addClass("text-bg-success");
        } else {
          $("#statusToast")
            .removeClass("text-bg-success")
            .addClass("text-bg-warning");
        }

        const toast = new bootstrap.Toast(
          document.getElementById("statusToast"),
        );
        toast.show();

        // Hiệu ứng mờ dần (jQuery fadeOut) và tải lại giao diện
        btn.closest(".schedule-item").fadeOut(300, () => {
          loadSchedules();
        });
      });
    });
}
