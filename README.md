# 🎰 Reactive Casino

> Veebipõhine hasartmängude platvorm, mis on loodud TalTechi õppeaine ITI0105 raames.

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)

🔗 **[Vaata live versiooni →](https://reactive-casino.vercel.app/)**

---

## 📋 Sisukord

- [Projekti tutvustus](#-projekti-tutvustus)
- [Funktsionaalsused](#-funktsionaalsused)
- [Tehnoloogiate loetelu](#-tehnoloogiate-loetelu)
- [Projekti ülesehitus](#-projekti-ülesehitus)
- [Paigaldamine ja käivitamine](#-paigaldamine-ja-käivitamine)
- [Keskkonnamuutujad](#-keskkonnamuutujad)
- [Projekti disain](#-projekti-disain)
- [Autorid](#-autorid)

---

## 🎯 Projekti tutvustus

**Reactive Casino** on täisfunktsionaalne veebipõhine hasartmängude platvorm, mis pakub kasutajatele võimalust mängida kolme klassikalist kasiinomängu turvalises ja meelelahutuslikus keskkonnas.

Platvorm kasutab oma sisemist valuutat **TalCoin**, mida kasutajad saavad teenida läbi klikkimismängu ning panustada erinevates kasinomängudes. Kõik mängud on õiglased ja kasutavad juhuslikke tulemusi.

### Peamised omadused

- 🔐 **Turvaline autentimine** – kasutajate registreerimine ja sisselogimine JWT tokenitega
- 💰 **Platvormisisene valuuta** – TalCoin süsteem mängude panustamiseks
- 🎮 **Kolm kasinomängu** – Blackjack, Rulett ja Slotid
- 📊 **Statistika ja edetabel** – mängijate tulemuste jälgimine
- 📱 **Responsiivne disain** – töötab nii arvutis kui mobiilseadmetes

---

## ✨ Funktsionaalsused

### Mängud

| Mäng | Kirjeldus |
|------|-----------|
| 🃏 **Blackjack** | Klassikaline kaardimäng, kus eesmärk on saada käsi väärtusega 21 või sellele võimalikult lähedale |
| 🎡 **Rulett** | Euroopa rulett 37 numbriga (0–36), võimalusega panustada numbritele või värvidele |
| 🎰 **Slotid** | Slotimasin erinevate sümbolite kombinatsioonidega |

### Platvorm

- **Avaleht** – platvormi tutvustus ja navigeerimine
- **Töölaud** – kasutaja ülevaade ja kiirstatistika
- **TalCoin klikkija** – valuuta teenimise mäng
- **Edetabel** – parimate mängijate pingerida
- **Soovitused** – nõuanded ja juhised mängijatele
- **Konto seaded** – kasutajaprofiili haldamine

---

## 🛠 Tehnoloogiate loetelu

### Frontend

| Tehnoloogia | Otstarve |
|-------------|----------|
| React | Kasutajaliidese raamistik |
| TypeScript | Staatiliselt tüübitud JavaScript |
| Vite | Ehitustööriist ja arendusserver |
| Tailwind CSS | CSS-i utiliidiraamistik |
| React Router | Kliendipoolne marsruutimine |

### Backend

| Tehnoloogia | Otstarve |
|-------------|----------|
| Node.js | JavaScripti käituskeskkond |
| Express.js | Veebiraamistik |
| TypeScript | Staatiliselt tüübitud JavaScript |
| JWT | Autentimise tokenid |

### Andmebaas ja infrastruktuur

| Tehnoloogia | Otstarve |
|-------------|----------|
| Supabase | Pilvepõhine PostgreSQL-i platvorm |
| PostgreSQL | Relatsiooniline andmebaas |

---

## 📁 Projekti ülesehitus

```
iti0105-2025/
├── frontend/                 # Kliendipoolne rakendus
│   ├── src/
│   │   ├── components/       # React komponendid
│   │   ├── pages/            # Lehekülgede komponendid
│   │   ├── services/         # API teenused
│   │   ├── types/            # TypeScripti tüübid
│   │   └── utils/            # Abifunktsioonid
│   ├── public/               # Staatilised failid
│   └── package.json
│
├── backend/                  # Serveripoolne rakendus
│   ├── src/
│   │   ├── routes/           # API marsruudid
│   │   ├── middleware/       # Vahevara
│   │   └── utils/            # Abifunktsioonid
│   └── package.json
│
└── README.md                 # Projekti dokumentatsioon
```

---

## 🚀 Paigaldamine ja käivitamine

### Eeldused

Veendu, et sinu arvutis on paigaldatud:

- **Node.js** (versioon 18 või uuem)
- **npm** (versioon 9 või uuem)
- **Git**

### Paigaldamine

1. **Klooni repositoorium**

   ```
   git clone https://gitlab.cs.taltech.ee/klilmj/iti0105-2025.git
   ```

2. **Paigalda lisa teegid**

   ```
   # Backend sõltuvused
   cd backend
   npm install

   # Frontend sõltuvused
   cd ../frontend
   npm install
   ```

3. **Seadista keskkonnamuutujad**

   Loo `backend` kausta `.env` fail (vt [Keskkonnamuutujad](#-keskkonnamuutujad)).
   Loo `frontend` kausta `.env` fail (vt [Keskkonnamuutujad](#-keskkonnamuutujad)).

### Käivitamine

#### Arendusrežiim

Käivita nii backend kui frontend korraga:

```bash
# Projekti juurkaustas
cd frontend
npm run dev
```

Backend käivitub automaatselt frontendi käivitamisel.

Rakendus on kättesaadav aadressil: **http://localhost:3000**

---

## 🔧 Keskkonnamuutujad

Backend vajab `.env` faili järgmiste muutujatega:

```env
# Supabase ühendus
NODE_ENV=development
PORT=4000
FRONTEND_URL=http://localhost:3000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

Frontend vajab `.env` faili järgmiste muutujatega:

```env
# Backend ühendus
VITE_API_URL=http://localhost:4000
```

> ⚠️ **Tähtis:** `.env` faili andmed sisaldavad tundlikku infot. Küsi neid projekti autoritelt.

---

## 🎨 Projekti disain

Projekti kasutajaliidese prototüüp on loodud Figmas:

🔗 [Figma prototüüp](https://www.figma.com/site/s1dk2YGfdQOxYI7ek7RwR9/Reactnatives?node-id=0-1&t=h6yMqbSf8MjsHAkL-1)

---

## 👥 Autorid

Projekti lõid TalTechi tudengid ITI0105 aine raames:

| Nimi | Roll |
|------|------|
| **Mike Gross** | Full-Stack Arendaja |
| **Klaus Ilmjärv** | Front-End Arendaja |
| **Markus Freirik** | Front-End Arendaja |

---


See projekt on loodud õppetöö eesmärgil TalTechi ITI0105 aine raames.

---

<div align="center">

**Loodud ❤️ ja ☕ abil TalTechis**

*2025 sügissemester*

</div>
