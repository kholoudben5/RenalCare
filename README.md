# RenalCare

A web app that helps kidney patients manage appointments and medications, browse meal ideas and share support messages.

**Stack:** HTML, CSS, JavaScript, PHP (PDO), MySQL / MariaDB.

## Run it with XAMPP
1. Copy the project folder into `xampp/htdocs/RenalCare`.
2. Start Apache and MySQL.
3. In phpMyAdmin, import `back-end/config/database.sql`.
4. Open http://localhost/RenalCare/front-end/pages/index.html
5. Create an account, then log in.

## Structure
- `front-end/pages`, `css`, `js`, `images`: the interface
- `back-end/api`: PHP endpoints
- `back-end/config`: database connection and schema

## Limitations
- Medication and appointment reminders are records only; no notifications are sent.
- Meal ideas are fixed in `front-end/js/script.js`.
