-- 1) Error volume and unique affected users by release
SELECT release, COUNT(*) AS error_events,
       COUNT(DISTINCT user_id) AS affected_users,
       ROUND(1.0 * COUNT(*) / COUNT(DISTINCT user_id), 2) AS events_per_affected_user
FROM error_events
GROUP BY release
ORDER BY release;

-- 2) Routes and error types with greatest user impact
SELECT route, error_type, COUNT(*) AS events,
       COUNT(DISTINCT user_id) AS affected_users
FROM error_events
GROUP BY route, error_type
ORDER BY affected_users DESC, events DESC
LIMIT 10;

-- 3) Checkout payment errors by release
SELECT release, COUNT(*) AS checkout_payment_errors,
       COUNT(DISTINCT user_id) AS affected_users
FROM error_events
WHERE route = '/checkout' AND error_type = 'PaymentError'
GROUP BY release
ORDER BY release;

-- 4) Daily error trend
SELECT substr(occurred_at, 1, 10) AS day, COUNT(*) AS error_events,
       COUNT(DISTINCT user_id) AS affected_users
FROM error_events
GROUP BY day
ORDER BY day;

-- 5) Resolution rate by severity
SELECT severity, COUNT(*) AS total_events, SUM(resolved) AS resolved_events,
       ROUND(100.0 * SUM(resolved) / COUNT(*), 1) AS resolution_rate_pct
FROM error_events
GROUP BY severity;
