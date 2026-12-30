// login.js: connects login.html to login.php
(function () {
  const form = document.getElementById("login-form");
  if (!form) return;

  const message = document.getElementById("login-message");
  const password = document.getElementById("password");
  const toggleButton = document.getElementById("toggle-password");
  const sessionKey = "renalcare-signed-in"; // used by your other pages

  // After logout, forget the browser flag
  if (new URLSearchParams(window.location.search).has("logged_out")) {
    sessionStorage.removeItem(sessionKey);
  }

  // Show / hide password
  toggleButton.addEventListener("click", function () {
    const isHidden = password.type === "password";
    password.type = isHidden ? "text" : "password";
    const action = isHidden ? "إخفاء" : "إظهار";
    toggleButton.textContent = action;
    toggleButton.setAttribute("aria-label", `${action} كلمة المرور`);
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    message.textContent = "";

    try {
      const response = await fetch("../../back-end/api/login.php", {
        method: "POST",
        body: new FormData(form)
      });
      const result = await response.json();

      if (result.ok) {
        sessionStorage.setItem(sessionKey, "yes");
        window.location.href = "./appointments.html";
      } else {
        message.textContent = result.message;
      }
    } catch {
      message.textContent = "تعذّر الاتصال بالخادم.";
    }
  });
})();