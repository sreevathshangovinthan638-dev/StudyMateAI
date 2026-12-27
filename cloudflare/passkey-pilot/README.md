# Private passkey migration pilot

This Worker is an isolated test of one fictional account on one project-specific HTTPS origin. It is not the production API. Keep the existing login and data service online. Never put a gate secret, user token, recovery material or Cloudflare credential in GitHub Pages.

## Build

Use Node 24 and the locked npm dependencies in this folder.

~~~sh
npm ci
npm run build
npm audit
~~~

Use the ESM output with the Cloudflare nodejs_compat flag and compatibility date 2026-01-01. Bind DB to this project's D1 database only. Apply [schema.sql](schema.sql) once. These four additive tables are independent from Django's authentication and application tables. Do not replace an existing Worker or share the test origin across projects.

Set RP to the exact HTTPS hostname without a scheme, APP to the project slug and ACCOUNT to a single dedicated fictional username. Use an unpredictable independent GATE secret per project and a secure, HttpOnly, host-only __Host-pilot cookie in the isolated test browser. The default response to public traffic is denial. The pilot gate is additional isolation, not proof of account ownership.

## Account binding

The trusted test issuer creates a fictional non-staff account and signs in through that project's original Django endpoint. It verifies the bearer token against the authenticated work endpoint, checks the expected name, role and token freshness, and binds the returned account ID to a 120-second random one-time grant. Only the SHA-256 digest of the grant is stored in D1. The original JWT stays out of the Worker. No password is rehashed or imported by the Worker.

The issuer is an operator-side test harness, not a browser API. Never accept an arbitrary username or ID supplied by a browser. Public deployment needs server-side reauthentication, binding against a current user record, revocation on deactivation, abuse controls and a reviewed enrolment interface.

## Browser protocol

1. On the exact RP origin send a JSON POST to /begin with action enrol and the temporary grant as a bearer token. A consumed or expired grant cannot start another ceremony.
2. Use the browser's PublicKeyCredential.parseCreationOptionsFromJSON and navigator.credentials.create for enrol or backup. For login or recover use parseRequestOptionsFromJSON and navigator.credentials.get. POST the action and the credential's toJSON result as assertion to /finish.
3. The server consumes a single challenge bound to the browser, action, account and session epoch. It requires user verification and checks the exact RP and origin. Session IDs are random and stored as digests. HttpOnly, Secure, SameSite=Strict cookies expire after 15 minutes.
4. Check /me, sign out through /logout and sign in with the primary key. Add a backup with a second authenticator while authenticated. Do not rely on two synchronised copies of the same key.
5. With the primary unavailable, recover with the previously bound backup. Recovery rotates the epoch, invalidates the previous session and promotes the backup. Register a new independent backup after recovery. Losing both keys has no automatic recovery path.
6. Verify rejection of anonymous access, replayed assertions, repeat enrolment, recovery without a backup, stale sessions and access after logout. Run [verify_binding.sql](verify_binding.sql) on the reconciled D1 copy.

## Limits

Virtual authenticator tests cover the protocol. They do not establish physical device support, owner consent or production readiness. Pilot credentials are disposable and must not be counted as real user enrolments. A session from this Worker does not authorize the Django API. Do not delete the previous service until real account continuity, all application APIs and rollback have been verified.
