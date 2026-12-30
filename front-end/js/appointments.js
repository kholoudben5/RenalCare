// appointments.js: connects appointments.html to appointments.php
(function () {
  const form = document.getElementById("appointmentForm");
  const list = document.getElementById("appointmentsList");
  if (!form || !list) return;

  const typeInput = document.getElementById("apptType");
  const dateInput = document.getElementById("apptDate");
  const timeInput = document.getElementById("apptTime");
  const reminderInput = document.getElementById("apptReminder");

  // ---------- Helpers ----------

  // Small message at the bottom of the screen
  let toastBox;
  let toastTimer;
  function toast(text) {
    if (!toastBox) {
      toastBox = document.createElement("div");
      toastBox.setAttribute("role", "status");
      toastBox.style.cssText =
        "position:fixed;bottom:20px;left:50%;transform:translateX(-50%);" +
        "background:#0b4938;color:#fff;padding:10px 18px;border-radius:12px;z-index:1000";
      document.body.append(toastBox);
    }
    toastBox.textContent = text;
    toastBox.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (toastBox.hidden = true), 3000);
  }

  // Call oppointments.php and return its JSON; throws with a readable message
  async function api(data) {
    let response;
    let result;
    try {
      response = await fetch("../../back-end/api/appointments.php",
        data ? { method: "POST", body: new URLSearchParams(data) } : {});
      result = await response.json();
    } catch {
      throw new Error("تعذّر الاتصال بالخادم.");
    }
    if (response.status === 401) {
      sessionStorage.removeItem("renalcare-signed-in");
      window.location.replace("./login.html");
    }
    if (!result.success) throw new Error(result.message);
    return result;
  }

  function addText(parent, tag, text) {
    const element = document.createElement(tag);
    element.textContent = text; // textContent prevents HTML injection
    parent.append(element);
    return element;
  }

  // ---------- Appointments ---------- 
  const icons = { 'جلسة تصفية': 'dialysis.svg', 'تحاليل دورية': 'labs.svg' };
  const when = a => new Date(a.date + 'T' + (a.time || '00:00'));
  const fmt = a => {
    const d = new Date(a.date + 'T12:00');
    return isNaN(d)
      ? a.date
      : d.toLocaleDateString('ar-u-nu-latn', {
          weekday: 'long',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        });
  };

  async function loadAppointments() {
    try {
      const { appointments } = await api();
      list.replaceChildren();

      if (!appointments.length) {
        addText(list, 'p', 'لا توجد مواعيد بعد.').className = 'muted small';
        return;
      }

      const now = new Date();
      const upcoming = appointments.filter(a => when(a) >= now).sort((x, y) => when(x) - when(y));
      const past = appointments.filter(a => when(a) < now).sort((x, y) => when(y) - when(x));

      [...upcoming, ...past].forEach(function (appt) {
        const isPast = when(appt) < now;
        const none = !appt.reminder || appt.reminder === 'بدون تذكير';

        const art = document.createElement('article');
        art.className = 'appt';

        const ic = document.createElement('div');
        ic.className = 'appt-icon';
        const img = document.createElement('img');
        img.src = '../images/' + (icons[appt.type] || 'doctor.svg');
        img.alt = appt.type;
        ic.append(img);

        const info = document.createElement('div');
        addText(info, 'h3', appt.type);
        addText(info, 'div', fmt(appt));
        addText(info, 'div', appt.time.slice(0, 5));

        const rem = document.createElement('div');
        rem.className = 'reminder';
        const tag = addText(
          rem,
          'span',
          isPast ? 'انتهى' : none ? 'بدون تذكير' : 'التذكير المطلوب: ' + appt.reminder
        );
        tag.className = 'tag' + (isPast || none ? ' pink' : '');

        if (!isPast && !none) {
          const note = addText(rem, 'p', 'للتسجيل فقط (لا يصلك تنبيه)');
          note.className = 'small muted';
        }

        const del = addText(rem, 'button', 'حذف');
        del.className = 'btn btn-outline small';
        del.type = 'button';
        del.addEventListener('click', async function () {
          if (!window.confirm('هل تريد حذف هذا الموعد؟')) return;
          del.disabled = true;
          try {
            const result = await api({ action: 'delete', id: appt.id });
            toast(result.message);
            await loadAppointments();
          } catch (error) {
            toast(error.message);
            del.disabled = false;
          }
        });

        art.append(ic, info, rem);
        list.append(art);
      });
    } catch (error) {
      toast(error.message);
    }
  }

  form.addEventListener("submit", async function (event) {
    event.preventDefault();
    const submitButton = form.querySelector('[type="submit"]');
    if (submitButton) submitButton.disabled = true;

    // A checkbox is sent as yes/no, anything else as its value
    const reminder = reminderInput.type === "checkbox"
      ? (reminderInput.checked ? "نعم" : "لا")
      : reminderInput.value;

    try {
      const result = await api({
        action: "create",
        type: typeInput.value,
        date: dateInput.value,
        time: timeInput.value,
        reminder: reminder
      });
      toast(result.message);
      form.reset();
      await loadAppointments();
    } catch (error) {
      toast(error.message);
    }
    if (submitButton) submitButton.disabled = false;
  });

  loadAppointments();
})();