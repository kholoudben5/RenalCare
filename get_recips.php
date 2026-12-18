<?php

header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . "/../config/database.php";

try {

    $sql = "SELECT * FROM recipes";

    $stmt = $pdo->prepare($sql);

    $stmt->execute();

    $recipes = $stmt->fetchAll(PDO::FETCH_ASSOC);

    echo json_encode(
        $recipes,
        JSON_UNESCAPED_UNICODE
    );

} catch (PDOException $e) {

    http_response_code(500);

    echo json_encode([
        "error" => "Unable to retrieve recipes"
    ]);

}
?>