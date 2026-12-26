<?php include 'db.php'; ?>
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
    <meta charset="UTF-8">
    <title>RenalCare - تذكيرات الأدوية</title>
    <style>
        body { font-family: Tahoma, Arial, sans-serif; background: #f4f7f6; margin: 0; padding: 30px; color: #1b3a2f; }
        .container { display: flex; gap: 20px; max-width: 900px; margin: auto; flex-wrap: wrap; }
        .card { background: white; padding: 20px; border-radius: 15px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); flex: 1; min-width: 300px; }
        h2 { margin-top: 0; font-size: 20px; }
        label { display: block; margin-top: 12px; font-weight: bold; }
        input, select { width: 100%; padding: 10px; margin-top: 5px; border: 1px solid #ccc; border-radius: 8px; box-sizing: border-box; }
        button { width: 100%; padding: 12px; margin-top: 20px; background: #0d4b37; color: white; border: none; border-radius: 8px; font-size: 16px; cursor: pointer; }
        button:hover { background: #0a3829; }
        .med-item { display: flex; justify-content: space-between; align-items: center; padding: 12px; margin-top: 10px; border-radius: 10px; }
        .taken { background: #e8f5e9; }
        .upcoming { background: #ffebee; }
        .btn-taken { background: #1b5e20; color: white; padding: 5px 12px; border-radius: 20px; font-size: 13px; text-decoration: none; }
        .btn-upcoming { background: #c62828; color: white; padding: 5px 12px; border-radius: 20px; font-size: 13px; text-decoration: none; }
    </style>
</head>
<body>

<h1 style="text-align:center;">تذكيرات الأدوية - RenalCare</h1>

<div class="container">
    <!-- قسم إضافة تذكير -->
    <div class="card">
        <h2>+ إضافة تذكير</h2>
        <form action="add_medication.php" method="POST">
            <label>اسم الدواء</label>
            <input type="text" name="medicine_name" placeholder="أدخل اسم الدواء" required>

            <label>الوقت</label>
            <input type="time" name="reminder_time" required>

            <label>التكرار</label>
            <select name="frequency" required>
                <option value="يومياً">يومياً</option>
                <option value="مرتين يومياً">مرتين يومياً</option>
                <option value="أسبوعياً">أسبوعياً</option>
            </select>

            <button type="submit">حفظ التذكير</button>
        </form>
    </div>

    <!-- قسم تذكيرات اليوم -->
    <div class="card">
        <h2>تذكيرات اليوم</h2>
        <?php
        $result = mysqli_query($conn, "SELECT * FROM medications ORDER BY reminder_time ASC");
        if (mysqli_num_rows($result) == 0) {
            echo "<p>لا توجد تذكيرات حالياً.</p>";
        }
        while ($row = mysqli_fetch_assoc($result)) {
            $isTaken = ($row['status'] == 'taken');
            $class = $isTaken ? 'taken' : 'upcoming';
            $time = substr($row['reminder_time'], 0, 5);
            echo "<div class='med-item $class'>";
            echo "<div><strong>" . htmlspecialchars($row['medicine_name']) . "</strong><br><small>" . htmlspecialchars($row['frequency']) . "</small></div>";
            echo "<div>" . $time . "</div>";
            if ($isTaken) {
                echo "<span class='btn-taken'>✔ تم الأخذ</span>";
            } else {
                echo "<a class='btn-upcoming' href='update_status.php?id=" . $row['id'] . "'>🔔 موعد قادم</a>";
            }
            echo "</div>";
        }
        ?>
    </div>
</div>

</body>
</html>
