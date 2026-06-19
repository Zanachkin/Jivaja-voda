<?php
/**
 * Обработчик заявки с лендинга «Живая вода».
 * Дублирует заявку в Telegram и на email. Возвращает OK, если сработал хотя бы один канал.
 */
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require 'Exception.php';
require 'PHPMailer.php';

header('Content-Type: text/plain; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo 'Неверный метод запроса';
    exit;
}

$cfg = require 'config.php';

// Поля заявки
$source = trim($_POST['source'] ?? 'Заявка');
$name   = trim($_POST['name']   ?? '');
$phone  = trim($_POST['phone']  ?? '');

if ($phone === '') {
    http_response_code(400);
    echo 'Не указан телефон';
    exit;
}

/* ---------- 1. Telegram ---------- */
$tg_ok = false;
$token = $cfg['tg_bot_token'];
$chat  = $cfg['tg_chat_id'];

// Шлём только если токен реально подставлен (не плейсхолдер)
if ($token && strpos($token, 'PLACEHOLDER') === false) {
    $text = "🌊 *Новая заявка — Живая вода*\n\n"
          . "*Форма:* " . $source . "\n"
          . ($name !== '' ? "*Имя:* " . $name . "\n" : '')
          . "*Телефон:* " . $phone;

    $payload = [
        'chat_id'    => $chat,
        'text'       => $text,
        'parse_mode' => 'Markdown',
    ];

    $url = "https://api.telegram.org/bot{$token}/sendMessage";

    if (function_exists('curl_init')) {
        $ch = curl_init($url);
        curl_setopt_array($ch, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_POST           => true,
            CURLOPT_POSTFIELDS     => http_build_query($payload),
            CURLOPT_TIMEOUT        => 10,
        ]);
        $resp = curl_exec($ch);
        $code = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        curl_close($ch);
        $tg_ok = ($code === 200);
    } else {
        // запасной путь без cURL
        $ctx = stream_context_create(['http' => [
            'method'  => 'POST',
            'header'  => 'Content-Type: application/x-www-form-urlencoded',
            'content' => http_build_query($payload),
            'timeout' => 10,
        ]]);
        $resp = @file_get_contents($url, false, $ctx);
        $tg_ok = ($resp !== false);
    }
}

/* ---------- 2. Email (дубль) ---------- */
$mail_ok = false;
$to   = $cfg['lead_email'];
$from = $cfg['from_email'];

// Шлём только когда заданы И получатель, И корректный отправитель (на домене хостинга).
// Пока from_email — плейсхолдер, email-канал молчит, работает только Telegram.
if ($to && strpos($to, 'PLACEHOLDER') === false
    && $from && strpos($from, 'PLACEHOLDER') === false) {
    $mail = new PHPMailer(true);
    try {
        $mail->isMail();
        $mail->CharSet = 'UTF-8';
        $mail->setLanguage('ru');
        $mail->setFrom($cfg['from_email'], $cfg['from_name']);
        $mail->addAddress($to);
        $mail->Subject = 'Заявка с сайта «Живая вода»: ' . ($name !== '' ? $name . ', ' : '') . $phone;

        $rows = '';
        $add = function ($label, $val) use (&$rows) {
            if ($val !== '') $rows .= "<p><strong>{$label}:</strong> " . htmlspecialchars($val) . "</p>";
        };
        $add('Форма', $source);
        $add('Имя', $name);
        $add('Телефон', $phone);

        $mail->isHTML(true);
        $mail->Body = "<h2>Новая заявка — Живая вода</h2>{$rows}";
        $mail->AltBody = "Форма: {$source}\nИмя: {$name}\nТелефон: {$phone}";

        $mail_ok = $mail->send();
    } catch (Exception $e) {
        $mail_ok = false;
    }
}

/* ---------- Ответ ---------- */
if ($tg_ok || $mail_ok) {
    echo 'OK';
} else {
    http_response_code(500);
    echo 'Не удалось отправить заявку';
}
