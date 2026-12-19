# Project memory

## Product intent & audience

- RAOUF INSURANCE SERVICES: UAE car insurance website serving English and Arabic speakers (bilingual toggle).
- Core functionality intact and untouchable: quotation form, pricing calculations, document uploads, Supabase submissions, WhatsApp integration, language toggle.

## Brand personality & voice

- Luxury, cinematic, professional automotive-advertising quality; confident and reassuring.
- Bilingual headlines presented as English + Arabic pairs.

## Visual design & UX direction

- Palette: premium black, white, and red.
- Current experience: persistent full-screen cinematic background video (fixed behind the whole site) replacing the previous scroll-driven 3D story. Video: luxury SUV at dusk, royalty-free from Mixkit (1080p, ~41MB, remote-hosted).
- Video requirements: autoplay immediately, loop seamlessly, muted, plays inline on mobile, keeps playing during all interactions (form, quote calc, uploads).
- Readability: dark cinematic gradient overlay over the video; hero headline floats directly over the video (the old static car photo panel was removed).
- Fallbacks: poster image + dark backdrop if the video fails to buffer; calm static background when reduced-motion is preferred.
- Avoid heavy scroll-driven scenes and static photo panels that hide the video layer.

## Decisions, constraints & rationale

- Do not rebuild the site; background video layers behind the existing pages; business logic untouched.
- Removed in this turn: the React Three Fiber 3D experience, scroll runway, scene components (garage, vehicle, intro controller).
- Video currently streams from Mixkit's servers (remote embed, poster shown while buffering); self-hosting the clip in the project is a proposed alternative.

## Open questions & assumptions

- Should the video be downloaded into the project (self-hosted) instead of streamed from Mixkit for reliability/speed?
- Is the chosen dusk SUV clip the right cinematic fit for the brand?
- Any user tuning needed for overlay darkness / headline readability over the video?