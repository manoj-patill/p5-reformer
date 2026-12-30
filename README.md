# P5 Reformer

An independent publication on UN reform, opinions and youth perspectives. The home page combines a Roman forum with a conventional article feed.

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

Desktop readers click the buildings. On narrow screens, swipe, use the left and right arrows, or select a diamond to focus on another building. The header menu and article listings provide direct access. Operating-system reduced motion preferences disable the flight and idle animation. A still scene and the same navigation remain available without WebGL 2.

The React interface uses Three.js for camera movement through a projection-textured Roman set, hinged doors, articulated pedestrians, birds and fountain particles. The composition uses fixed camera routes. It is not a free-roaming model of the entire city. The forum, room art and sample editorial illustrations were generated for this project. The ambient sound was generated with Sound and encoded for the web. All assets are served locally. The logo comes from the supplied publication folder. The laurel-and-temple crest is custom artwork.

## Before public launch

- Replace the sample stories and simulated editorial imagery with approved material. Add confirmed partners. Verify the masthead and About text. The draft avoids an unverified attribution to a General Assembly president.
- Have the publisher approve the terms, privacy statement and editorial policies. Section 23 of `src/policies.json` needs the governing jurisdiction. The corrections address currently uses the general editorial inbox.
- Configure HTTPS, backups, retention and access controls for the hosting environment. The desk currently uses a shared editor key. For a multi-editor deployment, use individual authenticated accounts and a review log. The public contact form includes a server-checked challenge, a hidden spam field and rate limits. Tune the limits for the hosting proxy.
- Connect the approved newsletter service, configure consent and unsubscribe handling, and verify the editorial inbox. This repository does not configure a domain, hosting provider or external mail delivery.

## Tests

After building, run `npm test`. The Playwright suite starts an isolated server on port 4173 and creates a disposable database. Set `CHROME_PATH` to a Chromium executable if the browser is not at `/usr/bin/chromium`. The suite covers the home counts, search, opinion disclosure, subscription, spam check, draft, submission, review, publication, image privacy, archive, editorial settings, sign-out and mobile navigation.
