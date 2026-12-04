# Visite 3D (`/visite-3d`)

The 3D visit is one continuous walk through the museum: the visitor starts in the hexagonal hall, chooses a
door, walks into that room, looks at the works in the order of time, and comes back to the hall. It is an
**optional layer**: the same page always serves the full route as HTML, which works without JavaScript, on a
phone and with a screen reader.

It reuses the S15 lobby (`Lobby3D`) and the room galleries (`Room3D`); nothing in it is a new 3D engine.

## What the visitor gets

| Where | What they see | How they act |
|---|---|---|
| Page top | Intro, then **"Entrer dans le musée en 3D"**. three.js loads only after this click. | Click or Enter |
| Hall | Six doors. Above each: `SALLE I`, the room's name and **its years** (`2006 – 2038`). | Drag to turn; click a door; or Tab to the door list, `←` `→`, Enter |
| Entering a room | The room opens **in place** (no page load), the camera faces the back wall, lettered `SALLE III · 2021 – 2051` with the room's ambiance. A **plaque** over the view repeats number, name, years and count. A **side panel** gives the tagline and "6 souvenirs, de 2021 à 2051 : 3 faits réels et 3 souvenirs du futur". | — |
| In the room | Works hang **in chronological order**: left wall from the entrance, back wall, right wall back to the entrance. Each frame has a cartel (year, title). Below the view, the list of works, each with its year. | Drag to look; click a frame; or `←` `→` in the list, Enter |
| A work | A **detail card** in the side panel: fait réel / souvenir du futur, year, title, the FALC summary, **"Lire la fiche complète"** and **"Fermer"**. | Enter / click; Escape closes |
| Leaving | **"← Retour au hall"** (toolbar), the breadcrumb "Hall", **Escape**, the lit **"SORTIE · RETOUR AU HALL"** doorway behind the visitor, or the browser's **back** button. Back in the hall, the camera faces the door just used and keyboard focus is on it. | — |
| First person (optional) | **"Jouer en première personne"** turns the visit into a game view: a crosshair in the centre, the mouse turns the head (pointer lock and full screen when the browser allows; otherwise the mouse turns the view while it is over the scene), `Z` `S` / `W` `S` / `↑` `↓` walk (physical keys, so AZERTY and QWERTY both work), `Q` `D` / `A` `D` strafe, `←` `→` turn. The crosshair names what it aims at; a click opens it. **Walking forward into a door goes through it**; backing out through the SORTIE doorway returns to the hall. Escape, or opening a work's card, ends the mode (the card offers "Continuer en première personne"). The rooms clamp the walk inside velvet-rope stanchions; the head tilts ±22° in rooms, ±10° in the hall. | Button, mouse, keys |
| Anywhere | **"Plein écran"** and **"Quitter la visite"** (back to the Hall page). | — |

Each room has its own address, `/visite-3d?salle=<room id>`, so the back button works and a room can be
shared. Every room page links to it: **"Continuer dans la visite 3D"**.

## When the 3D shows

The 3D shows only on a capable device (`useCapable`): WebGL, a viewport at least 768 px wide
(any computer or tablet, touch or mouse) and no data saver. Otherwise the launcher explains why in one sentence and points to
**"Le parcours en liste"** below, which holds the same rooms, works and years. Without JavaScript, a
`<noscript>` note says the same.

On any render error or a lost WebGL context while it is on screen, the visit shows a status message and the
list stays. (Unmounting a scene, e.g. leaving the hall for a room, releases the context on purpose; that is
not treated as a failure.)

## Accessibility

- The canvases are `aria-hidden`. Everything they show is real HTML: the door list (`nav "Salles du musée"`),
  the work list (`nav "Œuvres de la salle …, vue immersive"`), headings, the plaque's content in the panel,
  and the detail card.
- Roving focus with `←` `→` (plus Home and End) in both lists; Tab still moves through the page.
- Focus is managed, never stolen on page load: entering a room moves focus to the room's heading; opening a
  card moves it to the card's title; Escape returns it; coming back to the hall puts it on the door just used.
- A polite live region announces "Vous entrez dans la salle III, Espace : 6 souvenirs, de 2021 à 2051."
- Reduced motion (site settings or system): no camera flights or drift; doors and works open at once.
- "Mémoire stable": every image is clear.
- Text never fades; only images do (rule 9).
- Checked by `tests/e2e/visit3d.spec.ts` and by axe on `/visite-3d` in `tests/e2e/a11y.spec.ts`.

## Architecture

```
app/visite-3d/page.tsx (server)
  ├─ getVisitRooms()            lib/museum/visit.ts: rooms in order, works sorted by year, spans and texts
  ├─ anomalyAt('floor-plan')    the hidden Salle 7 door (never from rooms.yml)
  ├─ intro, controls, "Le parcours en liste" (HTML, no JS)
  └─ <VisitLauncher>            components/lobby3d/VisitLauncher.tsx (client, no three.js)
        └─ <Visit3D>            components/lobby3d/Visit3D.tsx (loaded on click, next/dynamic, ssr: false)
              ├─ <Lobby3D onEnter startDoor focusOnMount>   the hall; onEnter opens a room in place
              └─ <Room3D onPick onExit startYaw>            the room; onPick shows the card, onExit is the SORTIE door
```

- **Rule 4:** the client receives plain props. `Visit3D` imports only a *type* from `lib/museum/visit.ts`;
  all texts (`spanLabel`, `spanPhrase`, `summary`) are computed on the server.
- **Same components as the hall and room pages.** The new props are optional, so `/` and `/salles/[room]`
  behave as before. The years on the doors and on the room's back wall also show there.
- **Flag:** `flags.immersive`. Off, the page still lists the full route and no 3D code ships.
- **Counter:** `/visite-3d` is in the first-party route list (`lib/db/stats.ts`). `?salle=` is not stored.

## Files

| File | Role |
|---|---|
| `lib/museum/visit.ts` | `getVisitRooms`, `yearSpan`, `spanLabel`, `spanPhrase`, `byYear`, `kindSummary` (unit-tested in `tests/unit/visit.test.ts`) |
| `app/visite-3d/page.tsx` | The page: intro, launcher, controls, list route |
| `components/lobby3d/VisitLauncher.tsx` | Device check, start button, deep link |
| `components/lobby3d/Visit3D.tsx` | Hall ⇄ room state, URL, toolbar, plaque, panel, detail card, Escape, full screen |
| `components/lobby3d/Lobby3D.tsx`, `DoorNav.tsx`, `Door.tsx` | `onEnter`, `startDoor`, `focusOnMount`; years on door labels |
| `components/lobby3d/firstPerson.ts` | First-person state (`FirstPerson`: keys, capture, walking axes, arrow turns) and `aimAt` (crosshair raycast) |
| `components/lobby3d/DoorDress.tsx` | Each room's door design: greenhouse arch with DNA (vivant), wind turbine and solar panel (climat), airlock with planet (espace), circuit door (numérique), portico with columns (société), cabinet with gear and bell jar (curiosités) |
| `components/lobby3d/rooms/Stanchions.tsx` | Brass posts and velvet ropes in the room's colour, in front of the hung walls |
| `components/lobby3d/Room3D.tsx`, `RoomScene.tsx` | `onPick`, `onExit`, `startYaw`; years on the back wall; SORTIE doorway |
| `app/globals.css` | `.visit3d-*` styles |
| `tests/e2e/visit3d.spec.ts` | No JS, keyboard walk, first-person walk through a door and back, deep link, back button, phone |

---

# The hallway between pages and "Vous êtes ici"

Two additions that make the whole site feel like one building.

## "Vous êtes ici" (every page)

A strip under the header shows a small, tilted plan of the museum and says in words where the visitor is:
"Vous êtes ici : Salle III · Espace — Une œuvre de la salle", "La frise — De 2006 à 2046", and so on.

- The plan mirrors the 3D hall: a hexagonal hall in the middle, the six rooms around it in door order
  (room I at the top, then clockwise), and a ring of wings for every other page. The current place is lit
  and marked with a pin (its halo pulses only when motion is allowed).
- It is SVG and text, server-rendered: it works without JavaScript, on phones and with screen readers.
  The plan is `aria-hidden`; the sentence next to it carries the meaning (never colour alone).
- `lib/museum/location.ts` → `locate(pathname, ctx)` decides the place (unit-tested in
  `tests/unit/location.test.ts`). The layout builds `ctx` on the server with `getLocationContext()`
  (`lib/museum/locationContext.ts`). The component is `components/location/YouAreHere.tsx`.

## The 3D hallway (between pages, computers only)

On a click on an internal link, a short walk plays (about 1.3 s): the visitor walks down a corridor of brass
arches, turning a full 360°, toward a door lettered with the destination ("VERS · SALLE III · ESPACE") and
glowing in its colour. The page loads underneath at the same time; the hallway never delays it.

- **Skip:** Escape or a click. It never stays more than 4 s.
- **Off when:** the "Couloir 3D entre les pages" setting is off (Réglages), animations are reduced (setting
  or system), the device is not capable (same rule as the 3D lobby), during the anomaly hunt, or after any
  WebGL failure. Links inside the 3D views and dialogs, new-tab clicks, downloads, API routes and links to
  the same page (filters, anchors) never trigger it.
- **Accessibility:** the overlay is `aria-hidden` and takes no focus; Next's route announcer reads the new
  page. It respects WCAG 2.3.3 (motion from interactions can be turned off) and never flashes.
- **Performance:** `HallwayHost` (in the layout) has no three.js; it loads `Hallway.tsx` after the page is
  idle, only when the walk is allowed. One canvas is kept mounted and renders only during a walk.
- **Flag:** `flags.hallway` (needs `flags.immersive`). Pref: `prefs.hallway` (default on).

| File | Role |
|---|---|
| `components/lobby3d/HallwayHost.tsx` | Click capture, rules, timing, lazy load, overlay |
| `components/lobby3d/Hallway.tsx` | The corridor, the destination door, the walk and turn |
| `lib/prefs.ts`, `components/A11yPanel.tsx` | The "Couloir 3D entre les pages" setting |
| `tests/e2e/hallway.spec.ts` | Walk plays and ends on the right page; skipped with reduced motion or setting off; plan labels |
