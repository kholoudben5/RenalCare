<?php
include_once '../config/db.php';
if ($_SERVER['REQUEST_METHOD'] == 'POST') {
    $name = mysqli_real_escape_string($conn, $_POST['medicine_name']);
    $time = mysqli_real_escape_string($conn, $_POST['reminder_time']);
    $freq = mysqli_real_escape_string($conn, $_POST['frequency']);
    if (!empty($name) && !empty($time) && !empty($freq)) {
        $sql = "INSERT INTO medications (medicine_name, reminder_time, frequency, status) VALUES ('$name', '$time', '$freq', '$upcoming')";
        mysqli_query($conn, $sql);
    }
}
header("Location: reminders.php");
exit();
?>