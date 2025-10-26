src/components kaust käitub üsna sarnaselt pages kaustaga. Komponente on mõistlik eraldi üles
ehitada, et vältida meeletult pikki Admin.tsx faile pages/ alamkaustades. Näiteks on ka selliseid
komponente, mida saab kasutada igal lehel siis selleks reeglina loome components kausta alamkausta nagu
"ui" või "common" või mis tahes nime, mis oleks aru saadav, et seal sees on mingid komponendid, mis ei
ole mingi kindla lehe spetsiifilised.

Näide kuidas luua komponente:

Oletame, et meil on töölaua leht "Dashboard", mille niiöelda main fail on "src/pages/Dashboard.tsx"

Nüüd me tahame luua komponente sellele lehele, siis me tekitame komponentide jaoks kausta:
"src/components/dashboard" ja sinna sisse teeme näiteks järgnevad failid nagu:
1. HeroSection.tsx
2. FirstBodySection.tsx
3. SecondBodySection.tsx
4. ThirdBodySection.tsx


jne... muidugi reaalsuses, me nimetame neid selliselt, et iga arendaja saab aru nüüd, millega on tegemist.
Näiteks kui kuvame töölaual mingeid mängija enda andmeid siis loogiline nimetus oleks PlayerMainStats.tsx fail
luua.

Komponendid me impordime eraldi vastava lehe Admin.tsx faili ja seal paigutame ainult ühe reaga kogu asja paika.

Üks näide minu ühest koodist:
____________________________________________________________
import { ProtectedRoute } from '@/components/ProtectedRoute'
import { UserDashboard } from '@/components/UserDashboard'
import { DashboardLayout } from '@/components/DashboardLayout'

export default function UserDashboardPage() {

  return (
    <ProtectedRoute requireApproval={false}>
      {/* Allow access without approval so users can see their pending status */}
      <DashboardLayout>
        <UserDashboard />
      </DashboardLayout>
    </ProtectedRoute>
  )
}
_____________________________________________________________

See ongi kogu Admin.tsx faili koodi sisu, aga tegelikult on see leht üpris mahukas ja suur, sest iga komponent
teeb oma töö ise. Läbi selle on mõnus ja lihtne asju arendada, ilma, et lehe enda pea fail ja muud komponendid
ei kannataks mõne apsaka või vea läbi ja kindlasti on ka viga lihtsam leida.

