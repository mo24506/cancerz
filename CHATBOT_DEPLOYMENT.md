# CancerZ Chat Assistant deployment

The website now includes a floating course-assistant widget and a secure serverless API at `/api/chat`.

## Required one-time deployment setup

1. Import this GitHub repository (`mo24506/cancerz`) into a Vercel project.
2. In Vercel → Project → Settings → Environment Variables, add:
   - `GROQ_API_KEY`: your private Groq API key (never put it in frontend files or commit it).
   - `MODEL_NAME`: `llama-3.3-70b-versatile` (optional; this is also the API default).
3. Redeploy the Vercel project after adding the environment variables.
4. Add `cancerz.science` to Vercel project Domains and follow the exact DNS instructions Vercel provides. The domain currently serves the GitHub Pages site, so the domain must be pointed to Vercel for the relative `/api/chat` endpoint to work on the live domain.
5. In Vercel, make sure the production deployment is using the `main` branch.

## Chatbot behavior

- Uses the published course facts in `api/chat.js`.
- Replies in the visitor's language.
- Does not invent unpublished fees, schedules, policies, or registration details.
- Sends visitors to the official WhatsApp contact for unconfirmed details.
- The Groq key is read only from the server environment.

## Important

The chat UI can be visible on the existing static GitHub Pages site, but GitHub Pages cannot run the API function. The assistant will only answer live after the Vercel deployment, secret configuration, and domain routing steps above are complete. The in-memory rate limit is a basic per-function-instance safeguard, not a globally shared quota.
