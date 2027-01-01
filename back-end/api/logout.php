<?php
// logout.php: ends the session. JSON for fetch() calls, otherwise redirects to the login page.

session_start();
$_SESSION = [];

// Delete the session cookie in the browser
if (ini_get('session.use_cookies')) {
    $p = session_get_cookie_params();
    setcookie(session_name(), '', time() - 3600, $p['path'], $p['domain'], $p['secure'], $p['httponly']);
}

session_destroy();

// fetch() callers that send "Accept: application/json" get JSON
if (strpos($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json') !== false) {
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode(['ok' => true]);
    exit;
}

// "logged_out" tells login.js to clear the sessionStorage flag
header('Location: ../../front-end/pages/login.html?logged_out=1');
exit;