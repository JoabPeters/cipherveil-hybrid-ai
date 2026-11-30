# CipherVeil Hybrid AI

**Private AI, Anywhere.** A web app demonstrating Firebase AI Logic hybrid inference: prefer Chrome's on-device model when available, and fall back to a cloud-hosted Gemini model.

Built by Joab Peters for **#BuildHybridAI 2026**.

## Features

- Firebase AI Logic Web SDK imported from `firebase/ai` and called at runtime.
- Smart Hybrid is the default experience, powered by `InferenceMode.PREFER_ON_DEVICE`: use on-device inference when available, otherwise fall back to cloud.
- Chrome Prompt API / Gemini Nano on compatible Chrome desktops.
- Cloud fallback using Gemini 3.5 Flash Lite.
- Inference source displayed from the SDK response (`ON_DEVICE` or `IN_CLOUD`).
- Firebase App Check initialization.
- No server-side prompt-history storage.

## Default experience: Smart Hybrid

Smart Hybrid is enabled by default. CipherVeil prefers on-device inference on supported Chrome desktops and automatically falls back to the configured Gemini cloud model when the local path is unavailable or not ready. The answer badge reports the inference source returned by Firebase AI Logic; the app does not guess or simulate it.

## Platform requirements

On-device inference requires Chrome Desktop 139+ and a supported device with the Chrome Prompt API available and the model ready. Windows 7 / Chrome 109 cannot run this on-device path. Cloud inference may work on a supported browser once Firebase is configured.

## Setup

1. Create a Firebase project: https://console.firebase.google.com/
2. Register a Web App and copy its Firebase configuration.
3. In Firebase Console, open **AI Services → AI Logic → Get started** and enable the Gemini Developer API.
4. Configure Firebase App Check for Firebase AI Logic.
5. Copy `.env.example` to `.env` and fill in the web configuration values.
6. For local development, leave `VITE_APPCHECK_DEBUG=true`. Run the app and copy the debug token from the browser console into Firebase Console → App Check → Apps → Manage debug tokens.
7. Run `npm install` and `npm run dev`.

## Production App Check

Set `VITE_APPCHECK_DEBUG=false` and provide your reCAPTCHA Enterprise site key in `VITE_RECAPTCHA_ENTERPRISE_SITE_KEY`. Add the deployed website domain to the reCAPTCHA key's allowed domains. Do not publish a debug token.

## Run

```bash
npm install
npm run dev
```

Build with `npm run build`; preview with `npm run preview`.

## Test local inference

1. Open on Chrome Desktop 139+ with supported hardware.
2. Check `await LanguageModel.availability()` in DevTools.
3. Enable the supported Prompt API flag if required by the installed Chrome version, then restart.
4. Send a prompt in CipherVeil.
5. The app requests local model initialization after the first Send action and uses `PREFER_ON_DEVICE`. If local inference is unavailable or not ready, the SDK can use the cloud fallback.
6. The response badge uses `result.response.inferenceSource`; it is not simulated.

## Privacy

When the SDK reports `IN_CLOUD`, the prompt is sent to the configured cloud model. Do not enter secrets or sensitive personal information into cloud AI requests. This demo does not persist prompt text in Firestore.

## Submission checklist

- [ ] Configure Firebase AI Logic and App Check.
- [ ] Test a real cloud response.
- [ ] Test a real on-device response on supported Chrome hardware.
- [ ] Deploy a public hosted demo.
- [ ] Record and publish a YouTube demo (maximum 3 minutes).
- [ ] Add hosted URL, repository URL and YouTube URL to Devpost.

## License

Apache-2.0. See [LICENSE](LICENSE).
