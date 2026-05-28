# PB Finanses — Dokumentu Asistents MVP

## Ātri sākt

```bash
cd pb-finanses-app
npm install
npm run dev
```

Atver pārlūkā: **http://localhost:3000**

---

## Projekta struktūra

```
pb-finanses-app/
├── app/                        # Next.js App Router lapas
│   ├── page.tsx                → Dashboard (Pārskats)
│   ├── dokumenti/page.tsx      → Dokumentu saraksts
│   ├── dokumenti/[id]/page.tsx → Dokumenta detaļas
│   ├── augshupielade/page.tsx  → Augšupielāde
│   ├── klienti/page.tsx        → Klientu saraksts
│   ├── eksports/page.tsx       → Eksports uz Jumis
│   └── iestatijumi/page.tsx    → Iestatījumi
├── components/
│   ├── layout/
│   │   ├── Sidebar.tsx         → Kreisā navigācijas josla
│   │   └── TopBar.tsx          → Augšējā josla ar lomu pārslēdzēju
│   └── ui/
│       ├── StatusBadge.tsx     → Krāsainās statusa zīmītes
│       └── Modal.tsx           → Modālais logs
├── context/
│   └── AppContext.tsx          → Globālais stāvoklis (dokumenti, lietotāji)
├── data/
│   └── mockData.ts             ← MOCK DATI (klienti, dokumenti, lietotāji)
├── types/
│   └── types.ts                ← TypeScript tipi un konstantes
└── utils/
    └── duplicateCheck.ts       ← Dublikātu pārbaude + Jumis JSON eksports
```

---

## Testa datu pārvaldība

### Notīrīt demo dokumentus caur UI

1. Piesakieties kā **admin** (`admin@pbfinanses.lv`) vai **menedžers** (`maris@pbfinanses.lv`)
2. Atveriet **Iestatījumi** (kreisā izvēlne, apakšā)
3. Ritiniet uz leju līdz sadaļai **"Testa dati"**
4. Nospiediet pogu **"Notīrīt"**
5. Apstipriniet ar modālajā logā **"Notīrīt dokumentus"**
6. Dashboard un dokumentu saraksts atjaunosies automātiski — dokumentu skaits kļūs 0

### Notīrīt demo dokumentus caur API

```bash
curl -X POST http://localhost:3000/api/admin/clear-demo-documents \
  -H "Cookie: next-auth.session-token=<jūsu_token>"
```

Atbilde (panākumi):
```json
{ "ok": true, "deletedDocuments": 12, "deletedFields": 0, "deletedHistory": 0 }
```

### Atjaunot demo dokumentus

Lai atgrieztu demo datus pēc notīrīšanas:

```bash
# Atjauno tikai dokumentus (lietotāji/klienti netiek skarti)
npm run seed:documents

# Atjauno visu (lietotāji + klienti + dokumenti, RESET DB)
npm run db:seed
```

### Kas tiek dzēsts / kas paliek

| Dati | Notīrīt demo | db:seed (full reset) |
|------|:---:|:---:|
| Dokumenti | ✅ dzēsti | ✅ dzēsti + atkārtoti pievienoti |
| Dokumentu lauki | ✅ dzēsti | ✅ dzēsti |
| Statusa vēsture | ✅ dzēsta | ✅ dzēsta |
| Lietotāji | ❌ saglabāti | ✅ atiestatīti |
| Klienti | ❌ saglabāti | ✅ atiestatīti |
| Uzņēmumi | ❌ saglabāti | ✅ atiestatīti |

---

## Mock dati

Visi demo dati atrodas `data/mockData.ts`:

- **5 klienti**: SIA Baltic Trade, Nord Logistics, Ventspils Services, Green Office, Amber Group
- **12 dokumenti** ar dažādiem statusiem, ieskaitot 2 dublikātus (d3 un d4)
- **4 lietotāji**: Administrators, Līga Bērziņa (grāmatvedis), Agris Kalniņš (grāmatvedis), Klients

Lai pievienotu jaunu klientu vai dokumentu — rediģē `data/mockData.ts`.

---

## Kā pieslēgt reālu backend

### 1. Datubāze (PostgreSQL / Supabase)
Aizstāj `mockData.ts` importus ar API izsaukumiem:
```typescript
// Vietā: import { mockDocuments } from '../data/mockData'
const docs = await fetch('/api/documents').then(r => r.json());
```

### 2. OCR / AI dokumentu atpazīšana
Izveido `app/api/ocr/route.ts` un integrē:
- **Google Cloud Vision API** — teksta atpazīšana
- **AWS Textract** — strukturētu dokumentu apstrāde
- **Azure Form Recognizer** — rēķinu atpazīšana

### 3. OneDrive integrācija
Izmanto **Microsoft Graph API**:
```
GET https://graph.microsoft.com/v1.0/me/drive/root/children
```

### 4. Jumis Pro API
Izveido `utils/jumisApi.ts` un POST dokumentu datus uz Jumis Pro endpoint:
```typescript
await fetch('https://jumis-api.example.lv/import', {
  method: 'POST',
  body: JSON.stringify(generateJumisExport(doc))
});
```

### 5. Autentifikācija
Pievieno **NextAuth.js** ar Latvijas uzņēmuma SSO (Google Workspace vai Azure AD).

---

## MVP funkcijas

✅ Dashboard ar statistiku un nākotnes attīstību  
✅ Dokumentu saraksts ar filtrēšanu un kārtošanu  
✅ Dokumenta detaļu lapa ar rediģējamiem laukiem  
✅ Dublikātu automātiskā atpazīšana (3 no 4 lauku sakritība)  
✅ Jumis Pro eksporta simulācija + JSON lejupielāde  
✅ Lomu pārslēgšana (Admin / Grāmatvedis / Klients)  
✅ Augšupielādes forma (mock apstrāde)  
✅ Klientu saraksts ar statistiku  
