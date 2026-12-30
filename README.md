# P5 Reformer

An independent publication on UN reform, opinions and youth perspectives. A balcony overlooks three exhibition buildings in a walkable Roman district. An article feed is available below the Forum.

## Run the site

Use Node.js 24 or newer and npm. From the project directory, run the following commands.

```sh
npm ci
npm run build
npm start
```

Open `http://localhost:3000`. The Node server serves both the production build and the publication API. Set `PORT` to change its port. For development with live reloading, use `npm run dev` instead of the build and start commands. Only use the development server in a trusted environment.

The first run creates a SQLite database and a private random key under `data/`. Keep this directory on a persistent, backed-up volume. The `P5_DATA` environment variable overrides its location. You can supply a long random `P5_EDITOR_KEY` through a secrets manager instead of the generated key. Keep these values outside source control and the web root. Restarting the server ends open editor sessions.

## Publish an article

1. Open **Editorial Desk** in the footer or go to `/editor`. Use the key from `data/editor-key.txt` or your configured environment.
2. Open **Submissions** and choose **Review**. The contact address, country, title, affiliation, biography and disclosures are private. The byline, title, article text, selected categories and image become public on publication.
3. Verify the contributor's identity and rights, check links and images, and edit the story. Save a draft, decline and archive it, or choose **Publish article**. Public forms never publish directly. Editors can also use **New article**.
4. Check the category pages and home page. Stories are ordered by first publication time. A story can appear in several categories. Opinions always carry the editorial disclaimer. Editing a published story keeps its date. Archive it to remove it from the public feed.
5. In **Publication**, edit the About text, masthead and partner names and logos. In **Published**, use **Archive all sample articles** when ready to replace the demonstration content.

**Inquiries** holds contact messages. **Subscribers** allows the editor to remove addresses and export the newsletter list. A mailing service is needed to deliver email. Neither contact messages nor submissions are automatically forwarded. The alternative email link on the submission page opens a visitor's email application.

A contributor can click **Save draft** on the op-ed page to keep a draft in the current browser. The draft may include contact information. Avoid saving drafts on a shared computer. **Clear draft** removes the local copy. A successful submission clears it as well.

## Experience and content

From the desk, select **Explore Rome** or the paving to start walking. The district is at `/rome`. Drag to look around, click the ground to move, or navigate with WASD and the arrow keys. Outdoor walking covers 10 metres per second, or 18 while holding Shift. Walking inside covers 6.8 metres per second. Longer automatic routes scale up to 26 metres per second. A compass pad supports touch. The map links to the fountain, market, triumphal arch, cypress garden and all three entrances. You can interrupt a route by dragging, walking manually or pressing Escape. The curved and rectangular building footprints, arched passage, pool, planters and stalls define the walkable streets. The area covers about 108 by 91 metres. The skyline beyond the perimeter is scenery.

The engraved names are also direct links from the desk. On narrow screens, swipe, use the left and right arrows, or select a diamond to focus on another building. The header menu and article listings provide direct access. Operating-system reduced motion preferences disable the flight and idle animation. A still scene and the same navigation remain available without WebGL 2.

Enter **UN Reform** for a circular Senate with a domed ceiling, **Opinions** for a long two-level Library with book-shaped displays or **Youth** for the outdoor oval Arena with hanging banners. The façades and district map use **UN Reforms**, **Opinions** and **Youth**. Both views use the same inscription artwork. The balcony adjusts the placement of each letter when the screen changes shape. Each interior supports 360° exploration. Drag or swipe to look around. Select the floor to move, or use the compass pad, WASD, arrow keys or mouse wheel. The frame arrows and diamonds move directly to exhibits. Select a story to read it on a scroll. Escape or the close button returns you to your previous position. The Forum button or the marked bronze doors lead back outside.

The rooms use the same published stories as the feed. The newest story hangs in front of the entrance. Additional wings open when a section grows beyond the available frames. Search all wings using the article index. Shared links such as `/opinions?read=1` open the selected story in its gallery if that article is published in the section.

Three.js renders the balcony approach, 28 pedestrians, birds and fountain spray. The district has 48 walkers on curved routes and eight more people in conversation. Skeletal animation uses a two-segment leg model with a planted and a swinging phase. People nearby have additional detail. The plaza uses a generated travertine texture, inlaid borders and a reflection of the architecture. The fountain and garden pools share a water shader for ripples, highlights and caustics. Software WebGL caches the architecture and its depth when stationary, and refreshes the reflections after movement stops. Hardware acceleration is recommended for smooth animation.

The separate street scene uses a freely controlled perspective camera, 3D buildings and props, and a visibility graph for walking routes. On arrival from the district, the Forum button in a gallery returns you to the entrance. From a direct balcony visit, the Forum button returns to the desk. The marked doors in each gallery lead to the district. Inside, one camera drives both the 3D architecture and the text on the walls. Without WebGL 2 the outdoor view becomes an interactive map and the rooms use CSS 3D. The forum, room art and sample editorial illustrations were generated for this project. The ambient sound was generated with Sound and encoded for the web. All assets are served locally. The logo comes from the supplied publication folder. The laurel-and-temple crest is custom artwork.

## Before public launch

- Replace the sample stories and simulated editorial imagery with approved material. Add confirmed partners. Verify the masthead and About text. The draft avoids an unverified attribution to a General Assembly president.
- Have the publisher approve the terms, privacy statement and editorial policies. Section 23 of `src/policies.json` needs the governing jurisdiction. The corrections address currently uses the general editorial inbox.
- Configure HTTPS, backups, retention and access controls for the hosting environment. The desk currently uses a shared editor key. For a multi-editor deployment, use individual authenticated accounts and a review log. The public contact form includes a server-checked challenge, a hidden spam field and rate limits. Tune the limits for the hosting proxy.
- Connect the approved newsletter service, configure consent and unsubscribe handling, and verify the editorial inbox. This repository does not configure a domain, hosting provider or external mail delivery.

## Tests

After building, run `npm test`. The Playwright suite starts an isolated server on port 4173 and creates a disposable database. Set `CHROME_PATH` to a Chromium executable if the browser is not at `/usr/bin/chromium`. The suite covers the home counts, gallery layout, outdoor navigation and camera restoration, in-room search, opinion disclosure, subscription, spam check, draft, submission, review, publication, image privacy, archive, editorial settings, sign-out and mobile navigation.
