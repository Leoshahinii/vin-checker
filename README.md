# Kontrolli i Shasisë (VIN Checker)

Aplikacion që lejon vendosjen e numrit të shasisë (VIN) të një makine dhe shfaq të gjitha detajet e disponueshme (marka, modeli, viti, motori, ngjyra, pajisjet, tërheqjet, garancitë, fotografitë), duke përdorur **VinAudit Specifications API**. Nëse VinAudit nuk është i konfiguruar ose dështon, aplikacioni kthehet automatikisht te **NHTSA vPIC**, një API falas dhe pa çelës, si burim rezervë (me më pak fusha të dhënash).

## Struktura

- `server/` — backend Express që fsheh API key-n dhe bën proxy te VinAudit
- `client/` — frontend React (Vite)

## Konfigurimi

1. (Opsionale) Regjistrohu në https://data.vinaudit.com/ dhe merr një API key për **VIN Decoder API**. Pa këtë hap, aplikacioni funksionon prapëseprapë duke përdorur NHTSA vPIC si burim falas, me më pak të dhëna.
2. Hap `server/.env` dhe vendos:
   ```
   VINAUDIT_API_KEY=api_key_yt
   PORT=5000
   ```
3. Instalo varësitë (nga rrënja e projektit):
   ```
   npm run install:all
   ```

## Nisja e aplikacionit

Nga rrënja e projektit:
```
npm run dev
```

Kjo nis njëkohësisht:
- Backend-in në `http://localhost:5000`
- Frontend-in (Vite) zakonisht në `http://localhost:5173`

Hap URL-n e frontend-it në browser, vendos një VIN 17-shifror (p.sh. `1HGCM82633A004352`) dhe shtyp **Kërko**.

## Shënim

Pa `VINAUDIT_API_KEY` të vendosur (ose nëse VinAudit dështon), kërkimet kthehen automatikisht te NHTSA vPIC, një burim falas dhe pa çelës. Në këtë rast do të mungojnë disa fusha (ngjyrat, pajisjet, garancitë, fotografitë), dhe rezultatet do të kenë një shënim që tregon se vijnë nga burimi falas.

## Monetizimi (Google AdSense)

Pas çdo kërkimi të suksesshëm, aplikacioni shfaq një ekran të shkurtër "duke përgatitur rezultatet" me hapësira reklamash dhe një numërim (parazgjedhje 5 sekonda) para se butoni "Shiko rezultatet" të aktivizohet (`client/src/components/ResultsGate.jsx`). Pa çelës AdSense të konfiguruar, ato hapësira shfaqen si placeholder — asnjë reklamë reale s'shfaqet dhe s'ka të ardhura.

**Hapat për ta aktivizuar me Google AdSense:**

1. Publiko faqen në një domain publik (jo `localhost`) — AdSense nuk aprovon faqe që s'janë të aksesueshme publikisht.
2. Regjistrohu në https://adsense.google.com/ me atë domain dhe prit miratimin (zakonisht disa ditë deri javë). Google kërkon: përmbajtje origjinale të mjaftueshme (kemi tashmë seksionet "Si funksionon" / FAQ), dhe një **Politikë Privatësie** të qartë (duhet shtuar një faqe e re nëse s'ka ende).
3. Pasi të miratohesh, merr **Publisher ID**-n (`ca-pub-XXXXXXXXXXXXXXXX`) dhe krijo dy njësi reklamash (ad units) — do të marrësh nga një **Slot ID** për secilën.
4. Në `client/.env` (kopjo nga `client/.env.example`), vendos:
   ```
   VITE_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
   VITE_ADSENSE_SLOT_GATE_1=xxxxxxxxxx
   VITE_ADSENSE_SLOT_GATE_2=xxxxxxxxxx
   VITE_GATE_SECONDS=5
   ```
5. Rindize `npm run dev` (ose ribëj build për prodhim) — reklamat reale do të shfaqen automatikisht në vend të placeholder-ëve.

**E rëndësishme:** mos e zgjato tepër numërimin apo mos shto më shumë reklama sesa lejon dizajni aktual (2 njësi) — rrjetet e reklamave (AdSense përfshirë) e ndalojnë detyrimin e tepërt të përdoruesit për të parë reklama para përmbajtjes ("invalid traffic" / shkelje politike), gjë që mund të çojë në **banim të përhershëm** të llogarisë dhe humbje të plotë të të ardhurave.

## Publikimi (frontend + backend të ndara)

Backend-i (`server/`) është një proces Node/Express që duhet të xhirojë vazhdimisht (jo static) — nuk ka hap "build". Frontend-i (`client/`) është një Single Page App statik që bëhet `build` dhe shpërndahet si file statikë.

**Radha e saktë ka rëndësi**: URL-ja e backend-it futet në kod gjatë `build` të frontend-it (Vite e "piqet" `VITE_API_BASE_URL` në bundle në kohën e build-it, jo në runtime) — prandaj backend-i duhet të jetë i publikuar **para** se të bësh build-in final të klientit.

### 1. Publiko backend-in (`server/`)

Çdo host Node (Render, Railway, Fly.io, një VPS, etj.) funksionon. Hapat e përgjithshëm:

1. Deploy folderin `server/` (ose gjithë repo-n, me "root directory" = `server`).
2. Komanda e nisjes: `npm install && npm start` (skripti `start` ekziston tashmë: `node index.js`).
3. Vendos ndryshoret e mjedisit në panelin e host-it (jo në `.env`, ai s'publikohet):
   ```
   VINAUDIT_API_KEY=... (opsionale)
   PORT=... (shumica e hosteve e vendosin vetë këtë)
   CLIENT_ORIGIN=https://domaini-i-frontend-it.com
   ```
   `CLIENT_ORIGIN` kufizon CORS te domain-i real i frontend-it — pa të, API-ja pranon kërkesa nga çdo domain (mirë për testim, jo idealja për prodhim).
4. Shënoje URL-në publike që merr (p.sh. `https://vin-checker-api.onrender.com`) — të duhet në hapin tjetër.

### 2. Publiko frontend-in (`client/`)

Çdo host statik funksionon (Vercel, Netlify, Cloudflare Pages, GitHub Pages, ose vetë Nginx/Apache).

1. Në `client/.env` (ose te ndryshoret e build-it të host-it), vendos:
   ```
   VITE_API_BASE_URL=https://vin-checker-api.onrender.com
   ```
   (URL-ja reale e backend-it nga hapi 1, me `https://`, pa `/` në fund.)
2. Bëj build-in:
   ```
   cd client
   npm run build
   ```
   Kjo prodhon `client/dist/` — file statikë të gatshëm.
3. Publiko përmbajtjen e `client/dist/` te host-i statik i zgjedhur (p.sh. `vercel --prod`, ose tërhiq folderin te Netlify/Cloudflare Pages). Nuk nevojitet asnjë rregull "rewrite/redirect" — faqja është single-page pa client-side routing.

### Kontroll pas publikimit

- Hap URL-n publike të frontend-it, kërko një VIN dhe konfirmo që rezultatet shfaqen (jo gabim rrjeti/CORS në console të browser-it).
- Nëse sheh gabim CORS, kontrollo që `CLIENT_ORIGIN` te backend-i përputhet saktësisht me domain-in e frontend-it (përfshi `https://`, pa `/` në fund).
