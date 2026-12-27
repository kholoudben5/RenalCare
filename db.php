<?php
$conn = mysqli_connect("localhost", "root", "", "renalcare_db");
if (!$conn){
    die("فشل الاتصال:" .mysqli_connect_error());
}
mysqli_set_charset($conn, "utf8mb4");
?>