<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

if ($_SERVER["REQUEST_METHOD"] !== "POST") {
    http_response_code(405);
    echo json_encode(["error" => "Method not allowed"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$authorName = trim($data["author_name"] ?? "");
$message = trim($data["message"] ?? "");

if ($authorName === "" || $message === "") {
    http_response_code(400);
    echo json_encode(["error" => "Name and message are required"]);
    exit;
}

if (strlen($authorName) > 100 || strlen($message) > 400) {
    http_response_code(400);
    echo json_encode(["error" => "Input is too long"]);
    exit;
}

try {
    $sql = "INSERT INTO support_posts (author_name, message)
            VALUES (:author_name, :message)";

    $stmt = $pdo->prepare($sql);

    $stmt->execute([
        ":author_name" => $authorName,
        ":message" => $message
    ]);

    echo json_encode([
        "success" => true,
        "message" => "Post added successfully"
    ], JSON_UNESCAPED_UNICODE);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Unable to add post"]);
}
?>