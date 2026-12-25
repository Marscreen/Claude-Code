# Das Spiel auf den Home-Bildschirm legen

Zuerst muss das Spiel unter einem Link online sein (Teil 1, nur einmal nötig).
Danach legst du das Symbol an (Teil 2).

## Teil 1: Spiel online stellen

Nimm **einen** der beiden Wege. Das Spiel selbst kann danach jeder öffnen, der den Link kennt.

### Weg A: GitHub Pages
Kostenlos und ohne neues Konto. **Dein Code wird dabei für alle sichtbar.**

**Zuerst anmelden:** Ohne Anmeldung zeigt GitHub bei privaten Projekten nur eine **404-Seite**.
Öffne die **Safari-App** (nicht die GitHub-App und nicht das Browserfenster in der Claude-App), gehe auf
<https://github.com/login> und melde dich mit dem Konto **Marscreen** an. Öffne die folgenden Links im selben Safari.

1. Öffne <https://github.com/Marscreen/Claude-Code/settings>.
2. Scrolle ganz nach unten zur **Danger Zone**. Tippe auf **Change visibility**, wähle **public** und bestätige.
3. Öffne <https://github.com/Marscreen/Claude-Code/settings/pages>.
4. Wähle unter **Source** den Eintrag **Deploy from a branch**.
5. Wähle unter **Branch** `claude/vibrant-rubin-1c27z5` und `/ (root)`. Tippe auf **Save**.
6. Warte ein paar Minuten und lade die Seite neu. Oben steht dann dein Link, voraussichtlich
   <https://marscreen.github.io/Claude-Code/>. Bis dahin zeigt auch dieser Link eine 404-Seite.

### Weg B: Cloudflare Pages
Kostenlos, **dein Code bleibt privat**. Du brauchst ein neues Konto.

1. Lege auf <https://dash.cloudflare.com/sign-up> ein Konto an und bestätige deine E-Mail-Adresse.
2. Öffne im Menü **Workers & Pages** und tippe auf **Create application**.
3. Tippe ganz unten auf **Get started** (oder **Continue to Pages**), dann auf **Import an existing Git repository**.
4. Wähle **GitHub**, melde dich an und erlaube den Zugriff auf `Claude-Code`. Wähle das Projekt aus und tippe auf **Begin setup**.
5. Stelle ein:
   - **Project name:** wird Teil deines Links, z. B. `mein-spiel`
   - **Production branch:** `claude/vibrant-rubin-1c27z5`
   - **Build command:** leer lassen
6. Tippe auf **Save and Deploy**. Danach bekommst du deinen Link.

## Teil 2: Symbol anlegen

1. Öffne den Link in **Safari**.
2. Tippe auf **Teilen** (Quadrat mit Pfeil nach oben). Siehst du es nicht, tippe zuerst auf die
   **drei Punkte** neben der Adresszeile.
3. Scrolle nach unten und tippe auf **Zum Home-Bildschirm**.
4. Gib einen Namen ein, lass **Als Web-App öffnen** eingeschaltet und tippe auf **Hinzufügen**.

## Teil 3: Umziehen, ohne den Spielstand zu verlieren

Name und Bild unter dem Symbol merkt sich das iPhone beim Anlegen. Ein altes Symbol zeigt also weiter den alten
Namen, auch wenn das Spiel jetzt **Rindenblut** heißt. So bekommst du das neue Symbol und behältst deine Welt:

1. Öffne das Spiel über das **alte** Symbol. Tippe auf das **Buch**, dann auf das **Zahnrad** und unter
   **Spielstand** auf **Kopieren**.
2. Lege das **neue** Symbol an, wie in Teil 2 beschrieben. Das alte bleibt noch stehen.
3. Öffne das neue Symbol. Tippe bei der Figur auf **Fertig**, dann wieder auf **Buch**, **Zahnrad** und **Einfügen**.
   Fragt das iPhone nach, tippe auf **Einsetzen**.
4. Schau nach, ob alles da ist. **Erst dann** löschst du das alte Symbol.

Genauso kommt dein Spielstand auf ein anderes Handy, wenn du den kopierten Text dorthin schickst und dort kopierst.

## Gut zu wissen
- **Neue Versionen** kommen von selbst: Symbol mit Internet öffnen, dann lädt das Spiel den neuesten Stand.
- **Ohne Internet** startet das Spiel auch, sobald du es einmal online über das Symbol geöffnet hast.
- **Spielstand:** Das Symbol und Safari speichern getrennt. Spiel also am besten gleich über das Symbol.
  Löschst du das Symbol, ist auch der Spielstand weg.
