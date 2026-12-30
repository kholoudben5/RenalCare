// register.js: connects register.html to register.php
// Wrapped in a function so its names don't clash with script.js
(function () {
  const form = document.getElementById("register-form");
  if (!form) return;

  const message = document.getElementById("register-message");

  // Show / hide password buttons
  form.querySelectorAll(".toggle-password").forEach(function (button) {
    const field = document.getElementById(button.getAttribute("aria-controls"));

    button.addEventListener("click", function () {
      const isHidden = field.type === "password";
      field.type = isHidden ? "text" : "password";

      const action = isHidden ? "إخفاء" : "إظهار";
      button.textContent = action;
      button.setAttribute("aria-label", `${action} كلمة المرور`);
    });
  });

  // Clear the old message while the user types
  form.addEventListener("input", function () {
    message.textContent = "";
  });

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    message.textContent = "";

    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true; // prevents double submit

    try {
      const response = await fetch("../../back-end/api/register.php", {
        method: "POST",
        body: new FormData(form)
      });
      const result = await response.json();
      message.textContent = result.message;

      if (result.success) {
        // Short pause so the user can read the success message
        setTimeout(function () {
          window.location.href = "./login.html";
        }, 1500);
        return; // keep the button disabled
      }
    } catch {
      message.textContent = "تعذّر الاتصال بالخادم.";
    }

    if (submitButton) submitButton.disabled = false;
  });
})();