<?php
/* Qaalp · qaalp.com/e.php · first-party event counter · TEE8 · Nov 2026
   One CSV line per event: date, time (UTC), event, page, detail, referring site, phone/desktop.
   No cookies, no IP address, no user agent, no ID: nothing here can identify a person.
   Lines land OUTSIDE public_html in ../qaalp-events/events-YYYY-MM.csv (read them in hPanel → File Manager). */
header('Content-Type: text/plain; charset=utf-8');
header('Cache-Control: no-store');
header('X-Robots-Tag: noindex');
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') { http_response_code(405); exit; }
if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 800) { http_response_code(413); exit; }
$from = $_SERVER['HTTP_ORIGIN'] ?? ($_SERVER['HTTP_REFERER'] ?? '');
$host = strtolower((string)parse_url($from, PHP_URL_HOST));
if ($host !== 'qaalp.com') { http_response_code(403); exit; }
function f($k, $n) {
  $v = isset($_POST[$k]) ? (string)$_POST[$k] : '';
  $v = preg_replace('/[^\p{L}\p{N}\/\._\-]/u', '', $v);
  return mb_substr($v, 0, $n);
}
$ev = f('e', 32);
if ($ev === '') { http_response_code(400); exit; }
$row = [gmdate('Y-m-d'), gmdate('H:i'), $ev, f('p', 40), f('k', 24), f('r', 40), f('m', 1) === 'm' ? 'm' : 'd'];
$dir = dirname(__DIR__) . '/qaalp-events';
if (!is_dir($dir)) { @mkdir($dir, 0750, true); }
$file = $dir . '/events-' . gmdate('Y-m') . '.csv';
$new = !is_file($file);
$fh = @fopen($file, 'a');
if ($fh) {
  flock($fh, LOCK_EX);
  if ($new) { fputcsv($fh, ['date', 'utc', 'event', 'page', 'detail', 'from', 'device']); }
  fputcsv($fh, $row);
  flock($fh, LOCK_UN);
  fclose($fh);
}
http_response_code(204);
