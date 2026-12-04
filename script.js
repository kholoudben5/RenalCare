const sessionKey = "renalcare-signed-in";

function openMedications() {
  sessionStorage.setItem(sessionKey, "yes");
  window.location.href = "./dashboard.html";
}

// 1. تسجيل الدخول
const loginForm = document.getElementById("login-form");

if (loginForm) {
  const password = document.getElementById("password");
  const toggleButton = document.getElementById("toggle-password");

  toggleButton.addEventListener("click", function () {
    const isHidden = password.type === "password";
    password.type = isHidden ? "text" : "password";

    const action = isHidden ? "إخفاء" : "إظهار";
    toggleButton.textContent = action;
    toggleButton.setAttribute("aria-label", `${action} كلمة المرور`);
  });

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();
    openMedications();
  });
}

// 2. إنشاء الحساب
const registerForm = document.getElementById("register-form");

if (registerForm) {
  const password = document.getElementById("password");
  const confirmation = document.getElementById("confirm-password");
  const message = document.getElementById("register-message");

  registerForm.querySelectorAll(".toggle-password").forEach(function (button) {
    const fieldId = button.getAttribute("aria-controls");
    const field = document.getElementById(fieldId);

    button.addEventListener("click", function () {
      const isHidden = field.type === "password";
      field.type = isHidden ? "text" : "password";
      button.textContent = isHidden ? "إخفاء" : "إظهار";
    });
  });

  registerForm.addEventListener("input", function () {
    message.textContent = "";
  });

  registerForm.addEventListener("submit", function (event) {
    event.preventDefault();

    if (password.value !== confirmation.value) {
      message.textContent = "كلمتا المرور غير متطابقتين.";
      confirmation.focus();
      return;
    }

    openMedications();
  });
}

// 3. تذكيرات الأدوية
const reminderForm = document.getElementById("reminder-form");

if (reminderForm && sessionStorage.getItem(sessionKey) !== "yes") {
  reminderForm.hidden = true;
  window.location.replace("./login.html");
}

if (reminderForm && sessionStorage.getItem(sessionKey) === "yes") {
  const nameInput = document.getElementById("medicine-name");
  const timeInput = document.getElementById("reminder-time");
  const repeatInput = document.getElementById("repeat");
  const list = document.getElementById("reminder-list");
  const emptyMessage = document.getElementById("empty-message");
  const feedback = document.getElementById("feedback");
  const storageKey = "renalcare-medication-reminders";

  let reminders = [];

  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));

    if (Array.isArray(saved)) {
      reminders = saved;
    }
  } catch {
    feedback.textContent = "تعذّر تحميل التذكيرات المحفوظة.";
  }

  function todayKey() {
    const now = new Date();
    return [
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate()
    ].join("-");
  }

  function saveReminders(message) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(reminders));
      feedback.textContent = message;
    } catch {
      feedback.textContent = "تعذّر الحفظ. التغيير ظاهر مؤقتًا.";
    }
  }

  let displayedDay = todayKey();

  function renderReminders() {
    const today = todayKey();
    displayedDay = today;
    list.replaceChildren();

    const todayReminders = reminders
      .filter(reminder => reminder.repeat === "daily" || reminder.date === today)
      .sort((first, second) => first.time.localeCompare(second.time));

    emptyMessage.hidden = todayReminders.length > 0;

    todayReminders.forEach(function (reminder) {
      const item = document.createElement("li");
      item.className = "reminder";

      const medicine = document.createElement("strong");
      medicine.className = "medicine";

      const icon = document.createElement("span");
      icon.className = "icon";
      icon.textContent = "💊";
      icon.setAttribute("aria-hidden", "true");
      medicine.append(icon, reminder.name);

      const clock = document.createElement("time");
      clock.dateTime = reminder.time;
      clock.dir = "ltr";
      clock.textContent = reminder.time;

      const takenButton = document.createElement("button");
      takenButton.type = "button";

      function updateTakenState() {
        const taken = reminder.takenOn === today;
        item.classList.toggle("is-taken", taken);
        takenButton.textContent = taken ? "✓ تمّ الأخذ" : "تمّ الأخذ؟";
        takenButton.setAttribute("aria-pressed", String(taken));
      }

      takenButton.addEventListener("click", function () {
        if (todayKey() !== today) {
          renderReminders();
          return;
        }

        const wasTaken = reminder.takenOn === today;
        reminder.takenOn = wasTaken ? "" : today;

        saveReminders(
          wasTaken ? "تمّ إلغاء علامة الأخذ." : "تمّ تسجيل الأخذ."
        );
        updateTakenState();
      });

     const deleteButton = document.createElement("button");
deleteButton.type = "button";
deleteButton.className = "delete-reminder";
deleteButton.textContent = "حذف";
deleteButton.setAttribute("aria-label", `حذف تذكير ${reminder.name}`);

deleteButton.addEventListener("click", function () {
  reminders = reminders.filter(function (savedReminder) {
    return savedReminder !== reminder;
  });

  saveReminders("تمّ حذف التذكير.");
  renderReminders();
});

const actions = document.createElement("div");
actions.className = "reminder-actions";
actions.append(takenButton, deleteButton);

updateTakenState();
item.append(medicine, clock, actions);
      list.append(item);
    });
  }

  nameInput.addEventListener("input", function () {
    nameInput.setCustomValidity("");
  });

  reminderForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const name = nameInput.value.trim();

    if (!name) {
      nameInput.setCustomValidity("أدخل اسم الدواء.");
      nameInput.reportValidity();
      return;
    }

    reminders.push({
      name: name,
      time: timeInput.value,
      repeat: repeatInput.value,
      date: todayKey(),
      takenOn: ""
    });

    saveReminders("تمّ حفظ التذكير.");
    reminderForm.reset();
    renderReminders();
  });

  setInterval(function () {
    if (todayKey() !== displayedDay) {
      renderReminders();
    }
  }, 30000);

  renderReminders();
}