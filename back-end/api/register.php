<?php
// register.php: creates a new patient account. Always answers in JSON.

header('Content-Type: application/json; charset=utf-8');

// Send a JSON response and stop
function respond(int $status, bool $success, string $message): void
{
    http_response_code($status);
    echo json_encode(['success' => $success, 'message' => $message], JSON_UNESCAPED_UNICODE);
    exit;
}

// Read a POST field as a string (protects against array input)
function field(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? $value : '';
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(405, false, 'طريقة الطلب غير مسموحة.');
}

require_once '../config/database.php'; // provides $pdo

$fullName        = trim(field('fullName'));
$email           = trim(field('email'));
$password        = field('password');        // never trim passwords
$confirmPassword = field('confirmPassword');

// Validation
if ($fullName === '' || $email === '' || $password === '' || $confirmPassword === '') {
    respond(400, false, 'يرجى ملء جميع الحقول.');
}
// The regex counts characters (Arabic letters included), matching VARCHAR(100)
if (!preg_match('/^.{1,100}$/u', $fullName)) {
    respond(400, false, 'الاسم طويل جدًا.');
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($email) > 150) {
    respond(400, false, 'البريد الإلكتروني غير صالح.');
}
if (strlen($password) < 8) {
    respond(400, false, 'يجب ألا تقل كلمة المرور عن 8 أحرف.');
}
if ($password !== $confirmPassword) {
    respond(400, false, 'كلمتا المرور غير متطابقتين.');
}

try {
    // Is the email already registered?
    $stmt = $pdo->prepare('SELECT id FROM users WHERE email = ? LIMIT 1');
    $stmt->execute([$email]);

    if ($stmt->fetch()) {
        respond(409, false, 'البريد الإلكتروني مستخدم مسبقًا.');
    }

    // role is fixed here; anything sent by the browser is ignored
    $stmt = $pdo->prepare(
        'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)'
    );
    $stmt->execute([$fullName, $email, password_hash($password, PASSWORD_DEFAULT), 'patient']);
} catch (PDOException $e) {
    // 1062 = duplicate key (two requests with the same email at once)
    if (($e->errorInfo[1] ?? 0) === 1062) {
        respond(409, false, 'البريد الإلكتروني مستخدم مسبقًا.');
    }
    error_log($e->getMessage());
    respond(500, false, 'حدث خطأ في الخادم. حاول لاحقًا.');
}

respond(201, true, 'تم إنشاء الحساب بنجاح.');