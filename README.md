This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Barning Rental website

## Lokaal draaien

```bash
git clone <repo-url>
cd <repo-map>
npm install
cp .env.example .env.local   # vul de waarden in (zie hieronder)
npm run dev                  # http://localhost:3000
```

`.env.local`:

```
# Sanity (productgegevens)
NEXT_PUBLIC_SANITY_PROJECT_ID=
NEXT_PUBLIC_SANITY_DATASET=production

# Resend (e-mail van het offerteformulier)
RESEND_API_KEY=
MAIL_FROM="Barning Rental <aanvraag@jouw-verzenddomein.nl>"
MAIL_TO=

# Cloudflare Turnstile (spamfilter)
NEXT_PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET=
TURNSTILE_HOSTNAMES=localhost
```

| Variabele                            | Uitleg                                                                      |
| ------------------------------------ | --------------------------------------------------------------------------- |
| `MAIL_FROM`                          | Afzender van de aanvraagmails. Het domein moet in Resend geverifieerd zijn. |
| `MAIL_TO`                            | Het adres waar offerte-aanvragen binnenkomen.                               |
| `RESEND_API_KEY`, `TURNSTILE_SECRET` | Geheim. Nooit in Git, chat of e-mail zetten.                                |
| `NEXT_PUBLIC_*`                      | Publiek zichtbaar in de website; dat is bedoeld.                            |

## Producten toevoegen in Sanity

1. Ga naar de Studio op `barningrental.nl/studio` (lokaal: `localhost:3000/studio`) en log in met je Sanity-account. De Studio is ingebouwd in de Next.js-app en wordt dus mee gedeployed op Vercel.
2. Klik op **Product** → **+ Nieuw**.
3. Vul in: naam, categorie, omschrijving, afbeelding(en), specificaties.
4. Klik **Publish**. Een product in _draft_ is niet zichtbaar op de site.
5. De website toont het product na maximaal een paar minuten (of direct na een redeploy).
   Wijzigen of verwijderen: product openen → aanpassen → **Publish**, of ⋯ → **Delete**.

## Accounts en sleutels (keys)

De website gebruikt drie externe diensten. Alle accounts moeten **op naam van Barning** staan, zodat Barning niet afhankelijk is van een externe ontwikkelaar of student.

| Dienst                          | Waarvoor                                | Wat is nodig                                                                                            |
| ------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| **Sanity** (sanity.io)          | Producten en teksten beheren            | Account met eigenaar-rechten op het project; collega's die producten invoeren worden als lid toegevoegd |
| **Resend** (resend.com)         | Verstuurt de aanvraagmails              | Account, geverifieerd verzenddomein (DNS-records), en een API-key                                       |
| **Cloudflare** (cloudflare.com) | Spamfilter (Turnstile) op het formulier | Account, een Turnstile-widget, en daaruit de site key en secret key                                     |
| **Hostingpartij**               | Draait de website                       | Toegang om omgevingsvariabelen in te stellen                                                            |

### Veilig omgaan met keys

- Een **secret** (`RESEND_API_KEY`, `TURNSTILE_SECRET`) is als een wachtwoord. Zet hem **nooit** in Git, e-mail of chat.
- Bewaar ze in de wachtwoordmanager van Barning en stel ze alleen in als omgevingsvariabele op de server.
- Gaat een key toch ergens fout, bijvoorbeeld per ongeluk gedeeld? Maak in de dienst direct een **nieuwe key** aan, zet die op de server en verwijder de oude.
- Bij de overdracht van het project: laat Barning zelf **nieuwe keys** aanmaken. Gebruik niet de keys die tijdens de bouw zijn gebruikt.
- `.env.local` staat alleen op de computer van de ontwikkelaar en zit niet in Git. `.env.example` laat alleen de namen zien, zonder waarden.

### Wie doet wat

| Taak                                 | Wie                             |
| ------------------------------------ | ------------------------------- |
| Producten en teksten wijzigen        | Medewerkers via `/studio`       |
| Gebruikers toevoegen in Sanity       | Eigenaar van het Sanity-project |
| Keys vernieuwen (Resend, Cloudflare) | Beheerder van het account       |
| Variabelen op de server aanpassen    | Degene die de hosting beheert   |

> [!NOTE]
> Vul hier de namen in van de personen bij Barning die deze accounts beheren, zodat het bij vragen of problemen duidelijk is wie er aan zet is.

## Instellen per dienst (na het aanmaken van het account)

Doe deze stappen één keer per dienst. Menunamen kunnen iets afwijken, omdat de diensten hun schermen af en toe aanpassen.

### 1. Sanity (producten beheren)

1. Maak in [sanity.io/manage](https://www.sanity.io/manage) een project aan (of neem het bestaande project over van de ontwikkelaar, via **Members** → eigenaar toevoegen).
2. Noteer het **Project ID**. Dit komt in `NEXT_PUBLIC_SANITY_PROJECT_ID`. De dataset heet `production`.
3. Ga naar **API → CORS origins** en voeg het webadres van de website toe (`https://www.barningrental.nl`). Zet **Allow credentials** aan, anders werkt inloggen op `/studio` niet.
4. Voeg collega's toe onder **Members** zodat zij kunnen inloggen en producten kunnen beheren.

### 2. Resend (aanvraagmails versturen)

1. Ga naar **Domains** → **Add Domain** en vul het verzenddomein in. Gebruik bij voorkeur een subdomein, bijvoorbeeld `mail.barningrental.nl`.
2. Resend toont een aantal DNS-records. Laat degene die het domein beheert (vaak de IT-afdeling of domeinregistrar) deze records toevoegen.
3. Klik op **Verify**. Wacht tot de status **Verified** is. Dat kan van enkele minuten tot een paar uur duren.
4. Ga naar **API Keys** → **Create API Key** en kopieer de key direct. Je ziet hem maar één keer. Die komt in `RESEND_API_KEY`.
5. Vul `MAIL_FROM` in met een adres op het geverifieerde domein, bijvoorbeeld `Barning Rental <aanvraag@mail.barningrental.nl>`. Dit hoeft geen echte mailbox te zijn.
6. Vul bij `MAIL_TO` het adres in waar aanvragen binnenkomen.
7. Test het formulier en controleer of de mail binnenkomt, ook in de spamfolder.

### 3. Cloudflare Turnstile (spamfilter)

1. Ga in het Cloudflare-dashboard naar **Turnstile** → **Add widget**.
2. Vul bij **Hostname** de adressen in van de website (`barningrental.nl` en `www.barningrental.nl`). Kies de modus **Managed**.
3. Kopieer de **Site Key** naar `NEXT_PUBLIC_TURNSTILE_SITE_KEY` en de **Secret Key** naar `TURNSTILE_SECRET`.
4. Zet `TURNSTILE_HOSTNAMES` op dezelfde adressen (zie de volgende sectie).

### 4. Hosting

1. Zet alle variabelen uit het blok "Lokaal draaien" als omgevingsvariabelen op de server of in het dashboard van de hostingpartij, met de **echte** waarden voor productie.
2. Bouw en start de website met `npm run build` en `npm start` (of volgens de werkwijze van de hostingpartij).
3. Koppel het domein `barningrental.nl` en controleer dat de site via `https` bereikbaar is.

### 5. Eindcontrole

- [ ] `/studio` opent en inloggen werkt.
- [ ] Een nieuw product in Sanity verschijnt op de website.
- [ ] Het contactformulier verstuurt een aanvraag en de mail komt aan bij `MAIL_TO`.
- [ ] Antwoorden op die mail gaat naar het e-mailadres van de klant.
- [ ] `TURNSTILE_HOSTNAMES` bevat de echte adressen, niet alleen `localhost`.

## Spamfilter van het contactformulier (Turnstile)

Het offerteformulier is beveiligd met Cloudflare Turnstile. klant hoeft hiermee geen captcha in te vullen.

Het werkt alleen op de websites die we hebben toegestaan. Dat staat op **twee plekken**, en beide moeten kloppen:

| Waar                                                                 | Wat                                                           | Wie past het aan                     |
| -------------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------ |
| Cloudflare-dashboard (Turnstile → onze widget → Hostname Management) | Lijst met websites waar het formulier mag draaien             | Beheerder van het Cloudflare-account |
| Instelling `TURNSTILE_HOSTNAMES` van de website                      | Dezelfde lijst, nog eens gecontroleerd door onze eigen server | Degene die de website beheert        |

**Welke waarde hoort waar?**

- **Op je eigen computer (testen):** `TURNSTILE_HOSTNAMES=localhost`
- **Op de echte website:** `TURNSTILE_HOSTNAMES=barningrental.nl,www.barningrental.nl` (meerdere adressen scheid je met een komma, zonder spaties)

> [!WARNING]
> Staat op de echte website nog `localhost`, dan werkt het formulier niet: alle aanvragen van bezoekers worden afgewezen. Controleer dit na elke nieuwe installatie. Krijgen klanten de melding dat het formulier niet verstuurd kan worden, kijk dan eerst hier.

Verandert het webadres van de site (bijvoorbeeld een nieuw domein), pas dan **beide** lijsten aan.

## Hosten op Vercel

1. Push de repo naar GitHub.
2. Op vercel.com: **Add New → Project** → kies de repo → framework wordt automatisch herkend (Next.js).
3. Voeg bij **Environment Variables** dezelfde variabelen toe als in `.env.local`.
4. Klik **Deploy**. Elke push naar `main` deployt daarna automatisch.
5. Domein: **Settings → Domains** → `barningrental.nl` toevoegen en de DNS-records volgen.

## Sanity koppelen aan de site

- Voeg in Sanity (manage.sanity.io → API → CORS origins) de Vercel-URL en `barningrental.nl` toe, met **Allow credentials** aan. Anders werkt inloggen in `/studio` niet in productie.
- Schemawijzigingen (nieuwe velden) vereisen een nieuwe deploy; contentwijzigingen niet.
- Optioneel: maak een webhook (API → Webhooks) naar een Vercel Deploy Hook, zodat de site automatisch herbouwt bij elke publish.
