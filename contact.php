<?php
/* =========================================================
   Abdullah Muhammad Aslam — Portfolio
   Contact form endpoint. Receives the POST from js/script.js
   and sends the message to RECIPIENT_EMAIL.

   Two ways to send:
   1. No mail-config.php next to this file: the server sends with
      PHP mail(). This works on most web hosts (cPanel, Plesk,
      many VPS).
   2. With mail-config.php: PHP talks to your own mail server.
      Needed on hosts without a local mail server, for example
      XAMPP on Windows. Copy mail-config.example.php and fill it.

   The mailbox password lives in mail-config.php only. Keep that
   file out of the repository and out of any shared copy.
   Nothing here needs a library or a build step.
   ========================================================= */

// The inbox that receives the messages.
const RECIPIENT_EMAIL = 'officalabdullahdev@gmail.com';

/* ------------------ Email delivery ------------------
   Settings come from mail-config.php in this folder.
   Without that file, PHP mail() is used.
   ---------------------------------------------------- */
$mailConfig = array(
    'host' => '',
    'port' => 587,
    'secure' => 'tls', // 'tls' = STARTTLS (587), 'ssl' = direct TLS (465), '' = none
    'user' => '',
    'pass' => '',
    'from' => ''
);

$configFile = __DIR__ . '/mail-config.php';
if (is_file($configFile)) {
    $loaded = include $configFile;
    if (is_array($loaded)) {
        $mailConfig = array_merge($mailConfig, $loaded);
    }
}

const MAX_NAME = 100;
const MAX_SUBJECT = 200;
const MAX_MESSAGE = 5000;

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: no-store');

function respond($status, array $payload)
{
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit;
}

function text_length($value)
{
    return function_exists('mb_strlen') ? mb_strlen($value, 'UTF-8') : strlen($value);
}

// Clean one field and cut it to a safe length.
function read_text($key, $max)
{
    $value = isset($_POST[$key]) ? $_POST[$key] : '';
    if (!is_string($value)) {
        return '';
    }

    $value = str_replace(array("\r\n", "\r"), "\n", $value);
    $clean = preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/u', '', $value);
    if ($clean !== null) {
        $value = $clean;
    }

    if (function_exists('mb_substr')) {
        $value = mb_substr($value, 0, $max, 'UTF-8');
    } else {
        $value = substr($value, 0, $max);
    }

    return trim($value);
}

// Single-line field: no line breaks, so no header injection.
function read_line($key, $max)
{
    $value = read_text($key, $max);
    $flat = preg_replace('/\s+/u', ' ', $value);
    if ($flat !== null) {
        $value = trim($flat);
    }
    return $value;
}

/* ---------------- SMTP helpers ---------------- */

function smtp_domain()
{
    $name = isset($_SERVER['SERVER_NAME']) ? (string) $_SERVER['SERVER_NAME'] : '';
    $name = preg_replace('/[^A-Za-z0-9.\-]/', '', $name);
    if ($name === null || $name === '' || strtolower($name) === 'localhost') {
        return 'localhost.localdomain';
    }
    return $name;
}

function smtp_write($socket, $data)
{
    if (@fwrite($socket, rtrim($data, "\r\n") . "\r\n") === false) {
        throw new RuntimeException('Could not write to the mail server.');
    }
}

// Read one full reply, including multi-line replies.
function smtp_reply($socket)
{
    $lines = array();

    while (($line = fgets($socket, 1024)) !== false) {
        $line = rtrim($line, "\r\n");
        if ($line === '') {
            throw new RuntimeException('The mail server sent an empty reply.');
        }
        $lines[] = $line;
        if (strlen($line) > 3 && $line[3] === '-') {
            continue;
        }
        return $lines;
    }

    throw new RuntimeException('The mail server closed the connection.');
}

// Accept only the reply codes the next step allows.
function smtp_expect(array $lines, array $codes)
{
    $last = $lines[count($lines) - 1];
    $code = (int) substr($last, 0, 3);
    if (!in_array($code, $codes, true)) {
        throw new RuntimeException('The mail server said: ' . $last);
    }
    return $lines;
}

// Long or non-ASCII header text must be encoded.
function smtp_header_value($value)
{
    if (preg_match('/[^\x20-\x7E]/', $value)) {
        return '=?UTF-8?B?' . base64_encode($value) . '?=';
    }
    return $value;
}

// Send one plain-text message through the configured mail server.
function smtp_send(array $config, $to, array $headers, $body)
{
    $secure = strtolower((string) $config['secure']);
    $remote = ($secure === 'ssl' ? 'ssl://' : 'tcp://')
        . (string) $config['host'] . ':' . (int) $config['port'];

    $errno = 0;
    $errstr = '';
    $socket = @stream_socket_client($remote, $errno, $errstr, 15);
    if (!$socket) {
        throw new RuntimeException('Could not reach the mail server: ' . $errstr);
    }
    stream_set_timeout($socket, 15);

    try {
        smtp_expect(smtp_reply($socket), array(220));

        smtp_write($socket, 'EHLO ' . smtp_domain());
        $replyLines = smtp_expect(smtp_reply($socket), array(250));

        if ($secure === 'tls') {
            smtp_write($socket, 'STARTTLS');
            smtp_expect(smtp_reply($socket), array(220));

            if (!stream_socket_enable_crypto($socket, true, STREAM_CRYPTO_METHOD_TLS_CLIENT)) {
                throw new RuntimeException('Could not start TLS with the mail server.');
            }

            smtp_write($socket, 'EHLO ' . smtp_domain());
            $replyLines = smtp_expect(smtp_reply($socket), array(250));
        }

        if ((string) $config['user'] !== '') {
            smtp_write($socket, 'AUTH LOGIN');
            smtp_expect(smtp_reply($socket), array(334));

            smtp_write($socket, base64_encode((string) $config['user']));
            smtp_expect(smtp_reply($socket), array(334));

            smtp_write($socket, base64_encode((string) $config['pass']));
            smtp_expect(smtp_reply($socket), array(235));
        }

        $from = smtp_header_value(isset($headers['From']) ? $headers['From'] : '');
        $fromAddress = $from === '' ? $to : $from;

        smtp_write($socket, 'MAIL FROM:<' . smtp_address($fromAddress) . '>');
        smtp_expect(smtp_reply($socket), array(250));

        smtp_write($socket, 'RCPT TO:<' . $to . '>');
        smtp_expect(smtp_reply($socket), array(250, 251));

        smtp_write($socket, 'DATA');
        smtp_expect(smtp_reply($socket), array(354));

        $data = '';
        foreach ($headers as $key => $value) {
            // Only free text is encoded; addresses must stay readable.
            $data .= $key . ': ' . ($key === 'Subject' ? smtp_header_value($value) : $value) . "\r\n";
        }
        // Base64 keeps the body safe from long lines and control characters.
        $data .= "\r\n" . chunk_split(base64_encode($body), 76, "\r\n");

        smtp_write($socket, $data . "\r\n.");
        smtp_expect(smtp_reply($socket), array(250));

        smtp_write($socket, 'QUIT');
        @fgets($socket, 1024);
    } catch (Exception $error) {
        @fclose($socket);
        throw $error;
    }

    @fclose($socket);
    return true;
}

// Pull the bare address out of "Name <address>".
function smtp_address($value)
{
    if (preg_match('/<([^<>]+)>/', $value, $match)) {
        return trim($match[1]);
    }
    return trim($value);
}

/* ---------------- Request handling ---------------- */

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    respond(405, array('ok' => false, 'message' => 'Use POST to send a message.'));
}

// Hidden field. People never see it; bots fill it in.
if (read_line('website', 50) !== '') {
    respond(200, array(
        'ok' => true,
        'message' => 'Your message was sent. Thank you — I will reply soon.'
    ));
}

$name = read_line('name', MAX_NAME);
$email = read_line('email', 200);
$subject = read_line('subject', MAX_SUBJECT);
$message = read_text('message', MAX_MESSAGE);

$errors = array();

if (text_length($name) < 2) {
    $errors['name'] = 'Please enter your name (at least 2 characters).';
}

if ($email === '' || !filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors['email'] = 'Please enter a valid email address.';
}

if (text_length($subject) < 1) {
    $errors['subject'] = 'Please enter a subject.';
}

if (text_length($message) < 10) {
    $errors['message'] = 'Please write a message of at least 10 characters.';
}

if (!empty($errors)) {
    respond(422, array(
        'ok' => false,
        'errors' => $errors,
        'message' => 'Please check the fields and try again.'
    ));
}

$page = 'unknown';
if (isset($_SERVER['HTTP_REFERER']) && is_string($_SERVER['HTTP_REFERER'])) {
    $referer = preg_replace('/[\r\n\t]/', ' ', $_SERVER['HTTP_REFERER']);
    $referer = substr($referer === null ? '' : $referer, 0, 300);
    if (trim($referer) !== '') {
        $page = trim($referer);
    }
}

$body = "New message from your portfolio contact form.\n\n"
    . "Name: " . $name . "\n"
    . "Email: " . $email . "\n"
    . "Subject: " . $subject . "\n\n"
    . "Message:\n" . $message . "\n\n"
    . "---\n"
    . "Sent: " . date('Y-m-d H:i:s') . " (server time)\n"
    . "Page: " . $page . "\n";

$host = isset($_SERVER['SERVER_NAME']) ? (string) $_SERVER['SERVER_NAME'] : '';
$host = preg_replace('/[^A-Za-z0-9.\-]/', '', $host);
if ($host === null || $host === '' || strtolower($host) === 'localhost') {
    $host = 'localhost';
}

if ((string) $mailConfig['from'] !== '') {
    $fromEmail = (string) $mailConfig['from'];
} elseif ((string) $mailConfig['user'] !== '') {
    $fromEmail = (string) $mailConfig['user'];
} else {
    $fromEmail = 'no-reply@' . $host;
}

$fromHeader = 'Portfolio Contact Form <' . smtp_address($fromEmail) . '>';
$replyHeader = $name . ' <' . $email . '>';
$mailSubject = '[Portfolio] ' . $subject;

$failure = array(
    'ok' => false,
    'message' => 'The message could not be sent. Please email me directly at '
        . RECIPIENT_EMAIL . '.'
);

if ((string) $mailConfig['host'] !== '') {
    $headers = array(
        'From' => $fromHeader,
        'To' => RECIPIENT_EMAIL,
        'Subject' => $mailSubject,
        'Reply-To' => $replyHeader,
        'Date' => date('r'),
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
        'X-Mailer' => 'Portfolio Contact Form'
    );

    try {
        smtp_send($mailConfig, RECIPIENT_EMAIL, $headers, $body);
    } catch (Exception $error) {
        // The visitor sees a short message. The details go to the server log.
        error_log('Portfolio contact form: ' . $error->getMessage());
        respond(500, $failure);
    }
} else {
    $headers = array(
        'From: ' . $fromHeader,
        'Reply-To: ' . $replyHeader,
        'MIME-Version: 1.0',
        'Content-Type: text/plain; charset=UTF-8',
        'X-Mailer: Portfolio Contact Form'
    );

    if (!@mail(RECIPIENT_EMAIL, $mailSubject, $body, implode("\r\n", $headers))) {
        error_log('Portfolio contact form: mail() returned false.');
        respond(500, $failure);
    }
}

respond(200, array(
    'ok' => true,
    'message' => 'Your message was sent. Thank you — I will reply soon.'
));
