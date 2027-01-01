<?php
include_once '../config/db.php';
if (isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    mysqli_query($conn, "UPDATE medications SET status = 'taken' WHERE id = $id");
}
header("Location: reminders.php");
exit();
?>