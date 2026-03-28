## OAuth 2.0 (JWT) setup (optional)

This frontend currently ships with a demo (localStorage) auth flow.
The backend now supports securing `/api/**` with OAuth 2.0 JWTs (resource server).

### Backend

In `src/main/resources/application.properties`:

- Enable security:
  - `app.security.enabled=true`
- Configure JWT issuer or JWK set URL (depends on your provider):
  - `spring.security.oauth2.resourceserver.jwt.issuer-uri=...`
  - or `spring.security.oauth2.resourceserver.jwt.jwk-set-uri=...`

Role-based rules (when enabled):
- `PATCH /api/bookings/*/approve` and `/reject` require `ROLE_ADMIN` in the JWT `roles` claim
- `PATCH /api/tickets/*/assign` and `/status` require `ROLE_ADMIN` or `ROLE_TECHNICIAN`

### Frontend

When you obtain an OAuth access token (JWT), store it in localStorage under:

- `smart-campus-oauth-access-token`

`frontend1/src/services/api.ts` will automatically attach it as:
- `Authorization: Bearer <token>`

### Notes

- If security is disabled (`app.security.enabled=false`), the backend behaves as before (no auth required).

