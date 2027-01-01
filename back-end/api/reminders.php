<?php
// reminders.php: add, list, mark and delete the logged-in user's medications.
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/../config/database.php';

$frequencies = ['يومياً', 'مرتين يومياً', 'أسبوعياً'];

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $action = $_POST['action'] ?? '';
    $id     = (int) ($_POST['id'] ?? 0);

    if ($action === 'add') {
        $name = trim((string) ($_POST['medicine_name'] ?? ''));
        $time = (string) ($_POST['reminder_time'] ?? '');
        $freq = (string) ($_POST['frequency'] ?? '');

        if (preg_match('/^.{1,100}$/u', $name)
            && preg_match('/^([01]\d|2[0-3]):[0-5]\d$/', $time)
            && in_array($freq, $frequencies, true)) {
            $stmt = $pdo->prepare(
                'INSERT INTO medications (user_id, medicine_name, reminder_time, frequency) VALUES (?, ?, ?, ?)'
            );
            $stmt->execute([$userId, $name, $time, $freq]);
        }
    } elseif ($action === 'taken') {
        // taken_on stores the date, so the reminder resets the next day
        $stmt = $pdo->prepare('UPDATE medications SET taken_on = CURDATE() WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
    } elseif ($action === 'delete') {
        $stmt = $pdo->prepare('DELETE FROM medications WHERE id = ? AND user_id = ?');
        $stmt->execute([$id, $userId]);
    }

    // Redirect so that refreshing the page does not send the form again
    header('Location: reminders.php');
    exit;
}

$stmt = $pdo->prepare(
    'SELECT id, medicine_name, reminder_time, frequency, (taken_on = CURDATE()) AS taken
     FROM medications WHERE user_id = ? ORDER BY reminder_time'
);
$stmt->execute([$userId]);
$medications = $stmt->fetchAll(PDO::FETCH_ASSOC);

function e(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES, 'UTF-8');
}
?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>تذكيرات الأدوية | RenalCare</title>
    <style>
        body { font-family: Tahoma, Arial, sans-serif; background: #fbf5ef; margin: 0; padding: 24px; color: #0b4938; }
        .top, .container { max-width: 900px; margin: auto; }
        .top a { color: #0b4938; font-weight: bold; }
        .container { display: flex; gap: 20px; flex-wrap: wrap; align-items: flex-start; }
        .card { background: white; padding: 20px; border-radius: 15px; flex: 1; min-width: 270px; }
        label { display: block; margin-top: 12px; font-weight: bold; }
        input, select { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box; }
        button { padding: 8px 14px; background: #0b4938; color: white; border: none; border-radius: 8px; cursor: pointer; font: inherit; }
        .save { width: 100%; margin-top: 20px; }
        .med-item { display: flex; justify-content: space-between; align-items: center; gap: 8px; flex-wrap: wrap; padding: 12px; margin-top: 10px; border-radius: 10px; }
        .med-item form { margin: 0; display: inline; }
        .taken { background: #e8f5e9; }
        .upcoming { background: #ffebee; }
        .delete { background: #a13240; }
    </style>
</head>
<body>
<p class="top"><a href="../../front-end/pages/dashboard.html">العودة إلى لوحة التحكم</a></p>
<h1 style="text-align:center">تذكيرات الأدوية</h1>
<div class="container">
    <div class="card">
        <h2>إضافة تذكير</h2>
        <form method="POST">
            <input type="hidden" name="action" value="add">
            <label>اسم الدواء <input type="text" name="medicine_name" maxlength="100" required></label>
            <label>الوقت <input type="time" name="reminder_time" required></label>
            <label>التكرار
                <select name="frequency" required>
                    <?php foreach ($frequencies as $f): ?><option><?= e($f) ?></option><?php endforeach; ?>
                </select>
            </label>
            <button class="save" type="submit">حفظ التذكير</button>
        </form>
    </div>
    <div class="card">
        <h2>أدويتي</h2>
        <?php if (!$medications): ?><p>لا توجد تذكيرات حالياً.</p><?php endif; ?>
        <?php foreach ($medications as $m): ?>
            <div class="med-item <?= $m['taken'] ? 'taken' : 'upcoming' ?>">
                <div><strong><?= e($m['medicine_name']) ?></strong><br><small><?= e($m['frequency']) ?></small></div>
                <div><?= e(substr($m['reminder_time'], 0, 5)) ?></div>
                <div>
                    <?php if ($m['taken']): ?>
                        <span>✔ تم الأخذ</span>
                    <?php else: ?>
                        <form method="POST"><input type="hidden" name="action" value="taken"><input type="hidden" name="id" value="<?= (int) $m['id'] ?>"><button>تم الأخذ؟</button></form>
                    <?php endif; ?>
                    <form method="POST"><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?= (int) $m['id'] ?>"><button class="delete">حذف</button></form>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
</div>
</body>
</html>
