# KYT OS — Billing Cycle (Stedi)

A React + Vite app that walks one dental claim through the **entire billing cycle** inside KYT OS —
replacing the old iDentalSoft + Vyne workflow with **KYT OS → Stedi → Payer**.

Single mock patient (**Sarah Mitchell**), 9 stages:

1. **Chart** – odontogram + completed ADA codes
2. **Ready to Bill** – auto-drafted claim
3. **Claim Form** – full ADA 2019 fields → Stedi 837D mapping
4. **Documents** – attachment picker + AI billing-support review + signed narrative
5. **Pre-Flight** – readiness score (100 / 80–99 / 50–79 / <50)
6. **Submit 837D** – to Stedi; returns 277CA (replaces Vyne "iClaim sent")
7. **Track** – live status timeline (277CA / 276-277 / 835)
8. **ERA 835** – auto-matched remittance, post payment
9. **Posted** – paid + patient balance

> **Prototype.** All data is mock and persists in the browser (`localStorage`). The real 270/271
> eligibility, 837D, and 835 calls are the backend phase — see the `stedi-specs/` blueprint
> (server-side `StediClient`, Supabase schema, API routes). Stedi API keys must never be in the browser.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # production build into /dist
```

## Deploy (Vercel)

1. Push this folder to a new GitHub repo (e.g. `jsongau/kyt-billing`).
2. In Vercel: **New Project → import the repo**. Framework preset auto-detects **Vite**.
3. Deploy. It serves at your-project.vercel.app — just like `kyt-drab.vercel.app`.

No environment variables are needed for the prototype (no backend yet).

## Structure

```
src/
  main.jsx            app entry
  App.jsx             layout + stage router
  store.jsx           claim state (React context + localStorage) + toast
  data.js             CDT codes, patient, subscriber, provider, lines, mock 835
  preflight.js        pre-flight scoring (pure function)
  utils.js            money / totals / dial color
  index.css           dark KYT OS theme
  components/
    Sidebar.jsx  PatientBanner.jsx  Stepper.jsx
  stages/
    Chart.jsx  ReadyToBill.jsx  ClaimForm.jsx  Documents.jsx  PreFlight.jsx
    Submit.jsx  Track.jsx  Era.jsx  Done.jsx
```

## Next: make it real

To turn this into a usable billing app, build it into the live KYT OS codebase with its Supabase
backend and add the Stedi integration layer (837D / 277CA / 835 / 270-271) server-side. The
`stedi-specs/` documents are the full engineering blueprint.
