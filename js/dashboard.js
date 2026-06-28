document.addEventListener("DOMContentLoaded", () => {
  // 1. Kiểm tra phân quyền bảo mật
  if (
    localStorage.getItem("isLoggedIn") !== "true" ||
    localStorage.getItem("userRole") !== "admin"
  ) {
    window.location.href = "login.html";
    return;
  }

  // 2. Xử lý Đăng xuất
  document.getElementById("btnLogout").addEventListener("click", () => {
    localStorage.clear();
    window.location.href = "login.html";
  });

  // 3. Tải và tính toán dữ liệu
  loadDashboardData();
});

function loadDashboardData() {
  // Sử dụng Promise.all để gọi 2 API (Patients và Schedules) cùng một lúc
  Promise.all([getPatients(), getSchedules()])
    .then(([patients, schedules]) => {
      // Ẩn spinner loading và hiện nội dung
      document.getElementById("loadingDash").style.display = "none";
      document.getElementById("dashContent").style.display = "flex";
      document.getElementById("progressSection").style.display = "block";

      // --- TÍNH TOÁN BẰNG JS ARRAY METHODS ---

      // 1. Tổng bệnh nhân
      const totalPatients = patients.length;

      // 2. Tổng số lịch uống thuốc
      const totalSchedules = schedules.length;

      // 3. Lọc ra các lịch ĐÃ UỐNG (isTaken === true) bằng .filter()
      const takenSchedules = schedules.filter(
        (item) => item.isTaken === true,
      ).length;

      // 4. Tính số lịch CHƯA UỐNG
      const pendingSchedules = totalSchedules - takenSchedules;

      // 5. Tính phần trăm hoàn thành
      let percent = 0;
      if (totalSchedules > 0) {
        percent = Math.round((takenSchedules / totalSchedules) * 100);
      }

      // --- ĐỔ DỮ LIỆU RA GIAO DIỆN (DOM Manipulation) ---

      document.getElementById("statPatients").innerText = totalPatients;
      document.getElementById("statTotalSchedules").innerText = totalSchedules;
      document.getElementById("statTaken").innerText = takenSchedules;
      document.getElementById("statPending").innerText = pendingSchedules;

      // Cập nhật Progress Bar
      const progressBar = document.getElementById("progressBar");
      progressBar.style.width = `${percent}%`;
      progressBar.setAttribute("aria-valuenow", percent);
      progressBar.innerText = `${percent}%`;

      // Đổi màu Progress Bar nếu tỷ lệ thấp (dưới 50% thì màu cam, trên 50% màu xanh)
      if (percent < 50) {
        progressBar.classList.remove("bg-success");
        progressBar.classList.add("bg-warning", "text-dark");
      } else {
        progressBar.classList.remove("bg-warning", "text-dark");
        progressBar.classList.add("bg-success", "text-white");
      }
    })
    .catch((err) => {
      document.getElementById("loadingDash").innerHTML =
        '<span class="text-danger fw-bold"><i class="bi bi-x-circle"></i> Lỗi kết nối máy chủ!</span>';
      console.error(err);
    });
}
