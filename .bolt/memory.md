# Project memory

## Product intent & audience

- HAYYAK VEHICLE REGISTRATION SERVICES (حيّاك لخدمات تسجيل المركبات): UAE vehicle registration & insurance website serving English and Arabic speakers (bilingual toggle, preference persisted in localStorage).
- Core functionality intact and untouchable: quotation form, pricing calculations, document uploads, Supabase submissions, WhatsApp integration, language toggle.

## Brand personality & voice

- Luxury, cinematic, professional automotive-advertising quality; confident and reassuring.
- Bilingual headlines presented as English + Arabic pairs. Rebranded from RAOUF INSURANCE SERVICES to HAYYAK across header, footer, About, quotation pages, contact, metadata.

## Visual design & UX direction

- Palette: premium black and gold with white typography (shifted from earlier black/white/red; red no longer referenced).
- Interface pattern: transparent dark glass cards, elegant gold borders, premium gold buttons, subtle glass blur, soft cinematic dark overlay — video must stay visible behind UI.
- Persistent full-screen fixed background video behind the entire site: autoplay, muted, loop, playsinline, never restarts on section/step navigation, independent of scrolling.
- Fallbacks: default remote dusk-SUV clip (Mixkit) used until admin uploads custom footage; calm static background when reduced-motion is preferred.
- Avoid: random stock replacement footage, presenters/people talking in vehicles, unrelated footage, static photo panels hiding the video layer.

## Decisions, constraints & rationale

- Do not rebuild the site; layers behind existing pages; business logic untouched. Prior React Three Fiber 3D scroll experience already removed.
- User wants a custom 45-second cinematic storyboard (G63 Dubai sunset → minor accident → inspector → recovery truck → workshop repair → testing/registration center → documents/plate close-ups → night drive loop). Cannot be generated; per user instruction, no substitute footage — instead an admin video management system was built.
- Admin dashboard at `#admin` route: email/password sign-in, upload MP4/WebM (≤200MB) to Supabase Storage, preview, activate, switch, delete videos; served via short-lived signed URLs (no public links); edge function verifies admin role before managing videos.
- Security advisor flagged pre-existing unrestricted insert/update/delete policies on the quote submissions table — predate this work, untouched.

## Open questions & assumptions

- No admin account exists yet; awaiting the admin's email to create one with the "admin" role (or user creates it via Supabase Auth).
- Will the user produce and upload the 45s storyboard footage? Until then the Mixkit dusk-SUV default plays.
- Any tuning needed for overlay darkness / headline readability once custom video arrives?