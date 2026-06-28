// File: js/register.js
// Chức năng: Đăng ký tài khoản bệnh nhân mới bằng localStorage

const STORAGE_KEY = "registeredUsers";

function getRegisteredUsers() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch (error) {
    return [];
  }
}

function saveRegisteredUsers(users) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

function hideRegisterErrors() {
  document.getElementById("registerError").style.display = "none";
  document.getElementById("registerSuccess").style.display = "none";
  document.getElementById("errFullName").style.display = "none";
  document.getElementById("errUsername").style.display = "none";
  document.getElementById("errPassword").style.display = "none";
  document.getElementById("errConfirmPassword").style.display = "none";
}

function showMainError(message) {
  const errorBox = document.getElementById("registerError");
  errorBox.innerHTML = `<i class="bi bi-exclamation-triangle"></i> ${message}`;
  errorBox.style.display = "block";
}

function usernameExists(username) {
  const defaultAccounts = ["admin", "benhnhan"];
  const users = getRegisteredUsers();

  return (
    defaultAccounts.includes(username) ||
    users.some((user) => user.username === username)
  );
}

function createPatientProfile(fullName) {
  // Nếu dự án có file api.js thì API_URL sẽ tồn tại.
  // Nếu không gọi được API, tài khoản vẫn được lưu bình thường bằng localStorage.
  if (typeof API_URL === "undefined") {
    return Promise.resolve(null);
  }

  return fetch(`${API_URL}/patients`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: fullName,
      room: "Chưa xếp phòng",
    }),
  })
    .then((res) => res.json())
    .catch(() => null);
}

document.addEventListener("DOMContentLoaded", () => {
  const registerForm = document.getElementById("registerForm");
  const btnRegister = document.getElementById("btnRegister");
  const togglePassword = document.getElementById("togglePassword");

  togglePassword.addEventListener("click", () => {
    const passwordInput = document.getElementById("password");
    const icon = togglePassword.querySelector("i");

    if (passwordInput.type === "password") {
      passwordInput.type = "text";
      icon.classList.remove("bi-eye");
      icon.classList.add("bi-eye-slash");
    } else {
      passwordInput.type = "password";
      icon.classList.remove("bi-eye-slash");
      icon.classList.add("bi-eye");
    }
  });

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    hideRegisterErrors();

    const fullName = document.getElementById("fullName").value.trim();
    const username = document
      .getElementById("username")
      .value.trim()
      .toLowerCase();
    const password = document.getElementById("password").value.trim();
    const confirmPassword = document
      .getElementById("confirmPassword")
      .value.trim();

    let isValid = true;

    if (fullName === "") {
      document.getElementById("errFullName").style.display = "block";
      isValid = false;
    }

    if (username.length < 3 || username.includes(" ") || usernameExists(username)) {
      document.getElementById("errUsername").style.display = "block";
      isValid = false;
    }

    if (password.length < 6) {
      document.getElementById("errPassword").style.display = "block";
      isValid = false;
    }

    if (confirmPassword !== password) {
      document.getElementById("errConfirmPassword").style.display = "block";
      isValid = false;
    }

    if (!isValid) return;

    btnRegister.innerHTML =
      '<span class="spinner-border spinner-border-sm"></span> Đang đăng ký...';
    btnRegister.disabled = true;

    try {
      const patientProfile = await createPatientProfile(fullName);
      const users = getRegisteredUsers();

      users.push({
        fullName: fullName,
        username: username,
        password: password,
        role: "patient",
        patientId: patientProfile ? patientProfile.id : null,
        createdAt: new Date().toISOString(),
      });

      saveRegisteredUsers(users);

      document.getElementById("registerSuccess").style.display = "block";
      registerForm.reset();

      setTimeout(() => {
        window.location.href = "login.html";
      }, 1000);
    } catch (error) {
      showMainError("Có lỗi xảy ra khi đăng ký. Vui lòng thử lại!");
      btnRegister.innerHTML = "Đăng ký tài khoản";
      btnRegister.disabled = false;
    }
  });
});
