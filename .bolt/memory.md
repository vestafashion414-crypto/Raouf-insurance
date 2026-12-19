# Project memory

## Product intent & audience

- RAOUF INSURANCE SERVICES: UAE car insurance website serving English and Arabic speakers (bilingual toggle).
- Core functionality must remain intact: quotation form, pricing calculations, document uploads, Supabase submissions, WhatsApp integration, language toggle.
- Site upgraded (this turn) with a premium cinematic 3D experience layered on top, without touching business logic.

## Brand personality & voice

- Luxury, cinematic, professional automotive-advertising quality; confident and reassuring.
- Bilingual headlines presented as English + Arabic pairs (e.g., "Drive With Confidence / قد بثقة").

## Visual design & UX direction

- Palette: premium black, white, and red.
- Hero visual identity: black Mercedes G-Wagon (stylized 3D build from primitives) in a dark luxury garage.
- Cinematic intro sequence: headlights on → garage doors open → camera dolly to vehicle → logo reveal; skippable immediately via Skip button.
- Scroll-driven storytelling across 5 scenes: night Dubai drive, comprehensive-insurance shield dome, third-party two-car demo, roadside assistance, camera-to-grille handoff into the quote form.
- Animated bilingual headlines; scene progress rail; persistent WhatsApp button and Get Quote access.
- Tech: React Three Fiber v8 (React 18-compatible), native scroll-to-camera mapping (no GSAP ScrollTrigger, user's GSAP note acknowledged), lazy-loaded 3D bundle behind Suspense so the form loads fast.
- Accessibility/perf: reduced-motion support and instant jump to form; responsive mobile/tablet/desktop.
- Avoid static slideshows as cinematic substitute; prefer real motion and seamless scene transitions.

## Decisions, constraints & rationale

- Do not rebuild the site; 3D experience overlays the existing app and hands off to the existing form.
- R3F pinned to v8 due to React 18 in the project (v9 requires React 19).
- Intro/scene state bridged via refs between canvas, garage, and vehicle components; intro controller sequences animations then releases to scroll mode.
- Mobile: Skip button positioned to avoid overlapping the language toggle.
- Known limitation: scroll control is a direct scroll-to-camera mapper rather than GSAP ScrollTrigger; visual result is similar but implemented natively.
- Camera timing not yet user-verified in a live browser — may need tuning.

## Open questions & assumptions

- Do the intro pacing and per-scene camera moves feel right to the user (too fast/slow)?
- Is the native scroll-to-camera approach acceptable in place of GSAP ScrollTrigger?
- Does the stylized (primitive-based) G-Wagon meet the "realistic luxury vehicle" expectation, or should a GLTF model be swapped in?