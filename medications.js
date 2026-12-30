const page = new URL(
  "./medications.html",
  self.location.href
).href;

self.addEventListener("install", event => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener("push", event => {
  if (!event.data) {
    return;
  }

  const data = event.data.json();

  event.waitUntil(
    self.registration.showNotification("RenalCare", {
      body: "حان موعد تناول الدواء عند " + data.time,
      icon: "./renalcare-logo.png",
      tag: data.tag,
      dir: "rtl",
      lang: "ar",
      renotify: false
    })
  );
});

self.addEventListener("notificationclick", event => {
  event.notification.close();

  event.waitUntil(
    clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(windows => {
      const existingWindow = windows.find(
        windowClient => windowClient.url === page
      );

      if (existingWindow) {
        return existingWindow.focus();
      }

      return clients.openWindow(page);
    })
  );
});