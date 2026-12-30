<?php
// login.php: checks email + password and starts a session. Always answers in JSON.

session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();

header('Content-Type: application/json; charset=utf-8');

// Send a JSON response and stop
function respond(int $status, bool $success, string $message): void
{
    http_response_code($status);
    echo json_encode(['ok' => $success, 'success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'طريقة الطلب غير مسموحة.');
}

require_once '../config/database.php'; // provides $pdo

// Accept the field as "email" or "username" (both hold the email address)
$email    = $_POST['email'] ?? $_POST['username'] ?? '';
$password = $_POST['password'] ?? '';
$email    = is_string($email) ? trim($email) : '';
$password = is_string($password) ? $password : '';

if (!filter_var($email, FILTER_VALIDATE_EMAIL) || $password === '') {
    respond(400, false, 'أدخل بريدًا إلكترونيًا صحيحًا وكلمة المرور.');
}

try {
    // Prepared statement: protects against SQL injection
    $stmt = $pdo->prepare(
        'SELECT id, full_name, password_hash, role FROM users WHERE email = ? LIMIT 1'
    );
    $stmt->execute([$email]);
    $user = $stmt->fetch(PDO::FETCH_ASSOC);
} catch (PDOException $e) {
    error_log($e->getMessage());
    respond(500, false, 'حدث خطأ في الخادم. حاول لاحقًا.');
}

// Same message for "unknown email" and "wrong password"
if (!$user || !password_verify($password, $user['password_hash'])) {
    respond(401, false, 'البريد الإلكتروني أو كلمة المرور غير صحيحة.');
}

// New session ID after login (prevents session fixation)
session_regenerate_id(true);

$_SESSION['user_id']   = (int) $user['id'];
$_SESSION['full_name'] = $user['full_name'];
$_SESSION['role']      = $user['role'];

respond(200, true, 'تم تسجيل الدخول.');