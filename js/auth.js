// File: js/auth.js
// Chức năng: Đăng nhập tài khoản mặc định và tài khoản đã đăng ký

const STORAGE_KEY = "registeredUsers";

function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function findAccount(username, password) {
  const defaultAccounts = [
    {
      username: "admin",
      password: "123456",
      role: "admin",
      fullName: "Bác sĩ trực",
    },
    {
      username: "benhnhan",
      password: "123456",
      role: "patient",
      fullName: "Bệnh nhân",
    },
  ];

  const registeredUsers = getRegisteredUsers();
  const allAccounts = defaultAccounts.concat(registeredUsers);

  return allAccounts.find(
    (account) => account.username === username && account.password === password,
  );
}

function redirectByRole(role) {
  if (role === "admin") {
    window.location.href = "admin-schedules.html";
  } else {
    window.location.href = "public.html";
  }
}

document.getElementById("loginForm").addEventListener("submit", function (event) {
  // Ngăn chặn form tự động tải lại trang
  event.preventDefault();

  // Lấy dữ liệu người dùng nhập
  const userVal = document.getElementById("username").value.trim().toLowerCase();
  const passVal = document.getElementById("password").value.trim();
  const errorBox = document.getElementById("loginError");
  const btnLogin = document.getElementById("btnLogin");

  // Ẩn lỗi cũ
  errorBox.style.display = "none";

  // Tạo hiệu ứng loading cho nút bấm
  btnLogin.innerHTML =
    '<span class="spinner-border spinner-border-sm"></span> Đang kiểm tra...';
  btnLogin.disabled = true;

  // Sử dụng setTimeout để giả lập thời gian chờ tải mạng
  setTimeout(() => {
    const account = findAccount(userVal, passVal);

    if (account) {
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("userRole", account.role);
      localStorage.setItem("currentUsername", account.username);
      localStorage.setItem("currentFullName", account.fullName || account.username);

      if (account.patientId) {
        localStorage.setItem("currentPatientId", account.patientId);
      }

      redirectByRole(account.role);
    } else {
      errorBox.style.display = "block";
      btnLogin.innerHTML = "Đăng nhập hệ thống";
      btnLogin.disabled = false;
    }
  }, 500);
});

// Kiểm tra nếu người dùng đã đăng nhập thì tự động chuyển hướng, không cần đăng nhập lại
window.onload = function () {
  const isLoggedIn = localStorage.getItem("isLoggedIn");
  const role = localStorage.getItem("userRole");

  if (isLoggedIn === "true") {
    redirectByRole(role);
  }
};
