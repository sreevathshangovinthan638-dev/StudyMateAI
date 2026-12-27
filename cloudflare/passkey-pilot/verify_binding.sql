-- Aggregate readiness only. Run on this project's D1 copy after reconciliation.
SELECT
  count(*) AS active_accounts,
  sum(CASE WHEN p.account IS NULL OR p.primary_key IS NULL THEN 1 ELSE 0 END) AS missing_passkey,
  sum(CASE WHEN p.backup_key IS NULL THEN 1 ELSE 0 END) AS missing_backup
FROM auth_user u LEFT JOIN pilot_identity_v1 p
  ON p.account=u.id AND p.username=u.username
WHERE u.is_active=1;

SELECT count(*) AS invalid_bindings
FROM pilot_identity_v1 p LEFT JOIN auth_user u ON u.id=p.account
WHERE u.id IS NULL OR u.username<>p.username OR u.is_active<>1
   OR u.is_staff<>0 OR u.is_superuser<>0;

SELECT count(*) AS live_sessions
FROM pilot_session_v1 s JOIN pilot_identity_v1 p
ON p.account=s.account AND p.epoch=s.epoch
WHERE s.expires>unixepoch();

PRAGMA foreign_key_check;
