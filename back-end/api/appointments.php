<?php
// appointments.php: list, create and delete the logged-in user's appointments (JSON).
 
session_set_cookie_params(['httponly' => true, 'samesite' => 'Lax']);
session_start();
 
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
 
function respond(int $status, bool $success, string $message, array $extra = []): void
{
    http_response_code($status);
    echo json_encode(
        ['success' => $success, 'message' => $message] + $extra,
        JSON_UNESCAPED_UNICODE
    );
    exit;
}
 
// Read a POST field as a trimmed string
function field(string $name): string
{
    $value = $_POST[$name] ?? '';
    return is_string($value) ? trim($value) : '';
}
 
// True only if the value matches the date/time format exactly
function validFormat(string $value, string $format): bool
{
    $d = DateTime::createFromFormat('!' . $format, $value);
    return $d && $d->format($format) === $value;
}
 
if (empty($_SESSION['user_id'])) {
    respond(401, false, 'يرجى تسجيل الدخول.');
}
$userId = (int) $_SESSION['user_id']; // never taken from the browser
 

require_once '../config/database.php'; // provides $pdo
 
$method = $_SERVER['REQUEST_METHOD'];
 
try {
    // ---------- List ----------
    if ($method === 'GET') {
        $stmt = $pdo->prepare(
            "SELECT id, reason AS type, appointment_date AS date,
                    TIME_FORMAT(appointment_time, '%H:%i') AS time, reminder
             FROM appointments
             WHERE user_id = ?
             ORDER BY appointment_date, appointment_time"
        );
        $stmt->execute([$userId]);
        respond(200, true, '', ['appointments' => $stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }
 
    if ($method !== 'POST') {
        respond(405, false, 'طريقة الطلب غير مسموحة.');
    }
 
    $action = field('action');
 
    // ---------- Create ----------
    if ($action === 'create') {
        $type     = field('type');
        $date     = field('date');
        $time     = field('time');
        $reminder = field('reminder');
 
        if ($type === '' || $date === '' || $time === '' || $reminder === '') {
            respond(400, false, 'يرجى ملء جميع الحقول.');
        }
        if (!preg_match('/^.{1,50}$/u', $type) || !preg_match('/^.{1,50}$/u', $reminder)) {
            respond(400, false, 'قيمة طويلة جدًا.');
        }
        if (!validFormat($date, 'Y-m-d') || !validFormat($time, 'H:i')) {
            respond(400, false, 'التاريخ أو الوقت غير صالح.');
        }
 
        $stmt = $pdo->prepare(
            'INSERT INTO appointments (user_id, reason, appointment_date, appointment_time, reminder)
             VALUES (?, ?, ?, ?, ?)'
        );
        $stmt->execute([$userId, $type, $date, $time, $reminder]);
        respond(201, true, 'تم حفظ الموعد.');
    }
 
    // ---------- Delete ----------
    if ($action === 'delete') {
        $id = filter_var(field('id'), FILTER_VALIDATE_INT);
        if (!$id) {
            respond(400, false, 'رقم الموعد غير صالح.');
        }
 
        // user_id in WHERE: nobody can delete another user's appointment
        $stmt = $pdo->prepare('DELETE FROM appointments WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
 
        if ($stmt->rowCount() === 0) {
            respond(404, false, 'الموعد غير موجود.');
        }
        respond(200, true, 'تم حذف الموعد.');
    }
 
    respond(400, false, 'إجراء غير معروف.');
} catch (PDOException $e) {
    error_log($e->getMessage());
    respond(500, false, 'حدث خطأ في الخادم. حاول لاحقًا.');
}
 