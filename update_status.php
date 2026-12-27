<?php
include 'db.php';
if (isset($_GET['id'])) {
    $id = (in)$_GET['id'];
    mysqli_query($conn, "UPDATE medications SET status = 'taken' WHERE id = $id");
}
header("Location: reminders.php");
exit();
?>