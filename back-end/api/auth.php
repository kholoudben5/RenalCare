<?php
// auth.php: included by pages that require a logged-in user.
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

if (empty($_SESSION['user_id'])) {
    header('Location: ../../front-end/pages/login.html');
    exit;
}
$userId = (int) $_SESSION['user_id'];
