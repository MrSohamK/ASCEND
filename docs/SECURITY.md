# Privacy and safety

Use fictional information only, including in local mode. The app is intended for adult founder testing. It cannot provide emergency response, clinical assessment, medical treatment or professional verification. Emergency help in India is listed as 112 and Tele-MANAS as 14416. Confirm numbers from current government sources before any public service launch. Facilitated groups, direct messages, clinical bookings, real employer referrals and payments are disabled.

## Trust boundaries

- Local test accounts are deliberately accessible to anyone on the local instance. Keep it on loopback. New members must confirm adult eligibility. Custom passwords are salted and hashed with scrypt. Random session tokens are stored as hashes server-side. Sessions expire after one day. Cookies are HTTP-only and SameSite Lax, with Secure enabled for HTTPS.
- Hosted builds allow a single fictional member per browser session. A fresh server-only AES-256-GCM key is generated for each build. Do not cache, publish or commit the key. Cookie changesets have a 3,700-character encrypted size limit and an absolute one-day expiry. End demo clears the browser cookie. Copies of a valid cookie may be replayed before expiry. Concurrent tabs can lose changes. No confidential information belongs in this preview.
- The endpoint checks JSON content type and origin, rejects cross-site requests and applies in-process rate limits. Its size check uses the declared content length and is not a complete upload limit. Use edge-enforced request size and shared rate limits for production. Operation-specific validation, bound statements, React escaping and HTTPS-only external links reduce injection risk. Server checks cover roles, ownership, publication and enrolment.
- Anonymous entries are joined to author records only on the server. Public and staff projections exclude the identity and reporter fields. No identity lookup feature exists. Local database operators can still access raw data. Shared fixture accounts use session-bound anonymous edit rights. A real service needs a separately authorised, audited break-glass process, staff training and anti-inference controls.
- Local reports support review, hiding and escalation. These are test records with no human response service. Audit records attribute actions to test operators. Local custom members can type DELETE in Profile to remove the account and related data. Moderation history and previously submitted report text may remain. Design retention, redaction and backup erasure procedures before real use.

## Assistants

Scripted examples work without a key. In the private local app, a server-only GEMINI_API_KEY can enable approved fixed prompts with per-request consent. The adapter constructs a fresh request from a server-side template. Free text, profiles, prior messages and community posts are excluded. Resource discovery always stays scripted. Model use is optional and subject to Google terms, network access, availability and charges. Chat history lives only in the current screen. A few crisis keywords trigger a resource reminder, which cannot be relied upon to detect risk.

## Before a real pilot

Replace demo login with managed authentication, MFA for staff, revocable sessions and a verified age policy. Isolate staff surfaces, enforce row-level permissions, restrict logs and add shared abuse controls. Review identity protection, impersonation, qualifications, job listings, external links and health claims with appropriate specialists. Establish staffed reporting, response times, emergency escalation, legal review and provider data-processing terms.
