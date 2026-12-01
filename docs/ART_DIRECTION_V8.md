# Signature V8 · Touch feedback
- Home removes the duplicate Features grid only; the live demo experience, comparison, benefits and dedicated /tinh-nang page remain.
- All 56 demo layouts now receive a themed click/tap burst at the actual tap coordinates (including photos and the invitation canvas), with eight motion shapes, four small particles and an expanding ring. Keyboard activation uses the clicked control's centre. The delegate is passive, never intercepts links or forms, avoids editing fields and respects reduced motion. The overlay has a bounded three-burst pool and is cleared on timeout, motion preference or unmount.
- Styling and click behaviour are enabled only for V8; V1–V7 published pins remain unchanged. No dependency or CSP change. A separate golden V7 manifest verifies 56 old official renders in addition to the existing V1–V6 regression.
- After the application has deployed, the optional migration 202612010007_signature_v8_default.sql switches only the default for future handovers. It does not change existing published invitations.
- Validation: npm run verify:release. The touch delegate tests use simulated DOM events; real-device visual testing remains separate.
