# Porabo deployment setup

## Google-only registration and sign-in

New users must verify their Google account first, then complete the existing
Porabo registration form. The Worker accepts account creation only with a
short-lived server-signed Google registration ticket. Password sign-in and
password updates are disabled; existing users must use the Google account that
matches their registered email.

1. Authenticate Wrangler with `npx wrangler login` and select the Cloudflare
   account for `rifat18251@gmail.com`.
2. Create the private R2 bucket:
   `npx wrangler r2 bucket create porabo-private-verification-files --config worker/wrangler.toml`
3. Apply the D1 metadata migration:
   `npx wrangler d1 execute porabo-db --remote --file worker/migrations/0002_verification_r2.sql --config worker/wrangler.toml`
4. Create a Google OAuth **Web application** client. Add the Worker callback URI:
   `https://<worker-host>/api/auth/google/callback`
5. Set Worker secrets from the repository root:
   - `npx wrangler secret put GOOGLE_CLIENT_ID --config worker/wrangler.toml`
   - `npx wrangler secret put GOOGLE_CLIENT_SECRET --config worker/wrangler.toml`
   - `npx wrangler secret put APP_ORIGIN --config worker/wrangler.toml`
   Enter the exact public frontend origin for `APP_ORIGIN` (for example
   `https://porabo.example.com`). Keep the Google client secret only in Worker
   secrets; never add it to frontend environment variables or source control.
6. Deploy with `npx wrangler deploy --config worker/wrangler.toml`, then rebuild
   the frontend with `VITE_API_BASE_URL` set to the Worker origin.
7. In the authenticated admin panel, open **Settings → Move legacy images to
   R2** to copy existing D1-stored images into the private bucket and remove
   legacy image data from D1.

D1 contains user data, verification metadata, and R2 object keys. Profile
photos and identity/verification files are stored in R2; the R2 bucket must
remain private.