<?php
// Minimal JSON endpoint for email capture + CSV log + dev CORS
// Place this file next to your audit's index.html (e.g. public_html/ai-audit/submit.php)

// Handle CORS for local dev and production
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$allowed = ['https://snapsynapse.com', 'https://www.snapsynapse.com', 'http://localhost:5173'];
if (in_array($origin, $allowed)) {
  header("Access-Control-Allow-Origin: $origin");
  header("Vary: Origin");
}
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
  header("Access-Control-Allow-Methods: POST, OPTIONS");
  header("Access-Control-Allow-Headers: content-type");
  exit;
}

header('Content-Type: application/json');

// Only allow POST JSON
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  http_response_code(405);
  echo json_encode(['ok' => false, 'error' => 'Method not allowed']);
  exit;
}

// Basic size cap
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 262144) {
  http_response_code(413);
  echo json_encode(['ok' => false, 'error' => 'Payload too large']);
  exit;
}

// Parse JSON
$raw = file_get_contents('php://input');
$data = json_decode($raw, true);
if (!$data || !isset($data['email']) || !isset($data['answers'])) {
  http_response_code(400);
  echo json_encode(['ok' => false, 'error' => 'Invalid JSON']);
  exit;
}

// Validate email
$email = filter_var($data['email'], FILTER_SANITIZE_EMAIL);
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
  http_response_code(422);
  echo json_encode(['ok' => false, 'error' => 'Invalid email']);
  exit;
}

// Crude per-IP rate limit: 1 submission / 10s
$ip = $_SERVER['REMOTE_ADDR'] ?? 'unknown';
$bucket = __DIR__ . '/.rate';
if (!is_dir($bucket)) @mkdir($bucket, 0755, true);
$ipfile = $bucket . '/' . preg_replace('/[^a-z0-9._-]/i','_', $ip) . '.txt';
$now = time();
$last = file_exists($ipfile) ? (int)file_get_contents($ipfile) : 0;
if ($now - $last < 10) {
  http_response_code(429);
  echo json_encode(['ok' => false, 'error' => 'Too many requests']);
  exit;
}
file_put_contents($ipfile, (string)$now);

// Prepare email
$to   = 'snapsynapse@gmail.com';
$from = 'snapsynapse@gmail.com';
$subject = 'New AI Audit submission';
$answersPretty = json_encode($data['answers'], JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
$body = "Email: $email\nIP: $ip\nTime: " . gmdate('c') . "\n\nAnswers:\n$answersPretty\n";

// Send using native mail()
$headers = "From: $from\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
$sent = @mail($to, $subject, $body, $headers);

// Also log to CSV as a backup
$csv = __DIR__ . '/submissions.csv';
$line = '"' . implode('","', [
  gmdate('c'),
  $ip,
  $email,
  str_replace('"','""', json_encode($data['answers'], JSON_UNESCAPED_UNICODE))
]) . '"' . "\n";
@file_put_contents($csv, $line, FILE_APPEND);

// JSON response
echo json_encode(['ok' => (bool)$sent]);