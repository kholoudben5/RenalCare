# RenalCare

**RenalCare** is a web based patient support and management platform designed to help kidney patients organize their medical appointments,track daily medication reminders,and share supportive messages within a safe community.
---

## Features

- **Appointments Management:** View, add, and manage medical appointments.
- **Medication Reminders:** Add daily, twice-daily,or weekly medication reminders and mark doses as taken or upcoming (embedded directly inside the Appointments page).
- **Community Support:** Post and read encouraging messages from other patients.
- **Recipes/ Nutrition:** Backend support for retrieving kidney-friendly recipes.
- **User Authentication:** Register, log in, and log out functionality.

---

## Project Structure

```text
RenalCare/
├── frontend/
│   ├── pages/          # HTML pages (e.g., appointments.html, support.html, login.html)
│   ├── css/            # Stylesheets
│   └── js/             # Frontend JavaScript files
└── back-end/
    ├── config/         # Database connection (db.php / database.php)
    └── api/            # PHP endpoints
        ├── add_medication.php
        ├── add_post.php
        ├── appointments.php
        ├── get_posts.php
        ├── get_recips.php
        ├── login.php
        ├── logout.php
        ├── register.php
        ├── reminders.php
        └── update_status.php