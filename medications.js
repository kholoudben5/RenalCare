self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", event => {
  if (!event.data) {
    return;
  }

  let data;

  try {
    data = event.data.json();
  } catch {
    data = {
      title: "RenalCare",
      body: "حان موعد تناول الدواء."
    };
  }

  event.waitUntil(
    self.registration.showNotification(
      data.title || "RenalCare",
      {
        body: data.body || "حان موعد تناول الدواء.",
        icon: "./renalcare-logo.png",
        tag: data.tag || "renalcare-medication",
        dir: "rtl",
        lang: "ar",
        data: {
          url: data.url || "./medications.html"
        }
      }
    )
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  const target = new URL(
    event.notification.data.url,
    self.location.href
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windows => {
      const existing = windows.find(client => client.url === target);

      if (existing) {
        return existing.focus();
      }

      return self.clients.openWindow(target);
    })
  );
});