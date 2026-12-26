# Updating and deploying the portfolio

The live site is **https://ritzy1999.github.io**. GitHub Pages publishes this repository automatically: every commit to the `main` branch goes live within about 1–2 minutes. There is no build step.

## What's in this repository
| File | What it is |
|---|---|
| `index.html` | The whole portfolio: HTML, CSS, JavaScript and all the content. **This is the file you edit.** |
| `img/` | Screenshots and your photo (`img/ritik.jpg`). |
| `og.jpg` | The preview image shown when the link is shared (1200×630). |
| `favicon.png`, `apple-touch-icon.png` | Browser-tab and phone home-screen icons. |
| `404.html` | The page shown for wrong addresses. |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are. Don't delete it. |

## Where the content lives in `index.html`
Search the file (Ctrl/Cmd+F) for these:

| Search for | What you can change |
|---|---|
| `const DATA = {` | Name, role, bio, the featured projects, game library and jam games (each becomes a cassette in the Arcade), skills, experience and achievements (both shown at the About desk) and contact links. The rooms themselves are in `const ROOMS = [`. Each entry is plain text in quotes. |
| `const PC = {` | The player card: gamertag, player title, stats, mains and the three abilities. The "Current rank" line is in `playerCardHTML` just below it. |
| `const ACH = [` | The achievements. |

Rules when editing:
- Keep the quotes, commas and brackets exactly as they are. Only change the text between the quotes.
- If text needs a double quote inside it, write it as `\"`.
- A link with `url: "#"` shows as "link coming soon".

## Option 1: edit on github.com (no tools needed)
**Change text**
1. Open https://github.com/ritzy1999/ritzy1999.github.io and click `index.html`.
2. Click the pencil icon (**Edit this file**).
3. Use Ctrl/Cmd+F to find what you want to change (see the table above) and edit it.
4. Click **Commit changes…**, write a short message (e.g. "Update bio"), keep **Commit directly to the main branch** selected, and click **Commit changes**.

**Add or replace an image**
1. Open the `img` folder, then **Add file → Upload files**.
2. Drag the image in. To replace one (e.g. your photo), give it **exactly the same file name** (`ritik.jpg`).
3. Click **Commit changes**.
4. For a new image, point to it in `index.html` with `image: "img/your-file.jpg"`.

Keep images small: about 640 px wide and under 200 KB each.

## Option 2: edit on your computer with Git (best for bigger changes)
One-time setup:
```bash
git clone https://github.com/ritzy1999/ritzy1999.github.io.git
```

Each time you make changes:
1. Get the latest version first:
   ```bash
   git pull
   ```
2. Edit `index.html` in any editor (VS Code is a good choice).
3. Preview locally. From the repository folder, run:
   ```bash
   python3 -m http.server 8000
   ```
   then open http://localhost:8000 in your browser. Stop it with Ctrl+C.
4. Publish:
   ```bash
   git add -A
   ```
   ```bash
   git commit -m "Describe your change"
   ```
   ```bash
   git push
   ```

If you prefer buttons to commands, **GitHub Desktop** (desktop.github.com) does the same: Clone the repository, edit, then **Commit to main** and **Push origin**.

## After you push: checking the deployment
1. Open the repository's **Actions** tab. A run called **pages build and deployment** appears. Wait for the green tick (about a minute).
2. Open https://ritzy1999.github.io and do a hard refresh (Ctrl+Shift+R, or Cmd+Shift+R on Mac) so the browser doesn't show an old copy.
3. If the run shows a red cross, open it to see the error, fix the file, and commit again.
4. **Settings → Pages** always shows the live address and the last deployment.

## Before you commit: a quick checklist
- Open the site and press **Start exploring**. If the room doesn't appear, there's probably a missing quote or comma in your last edit. Press F12, open the **Console**, and the red error names the line.
- Try the **Classic view** button and press **Play the portfolio** and walk through a room or two.
- Check it on your phone.

## Undoing a mistake
On github.com, open **Commits** (the clock icon above the file list), open the commit before your change, and use **Browse files** to copy the old text back. With Git:
```bash
git revert HEAD
```
```bash
git push
```

## Link previews (LinkedIn, WhatsApp, Discord)
The preview uses `og.jpg` and the title and description in the `<head>` of `index.html`. If you change them, LinkedIn may keep showing the old preview: paste your URL into https://www.linkedin.com/post-inspector/ to refresh it.

## Optional: a custom domain
If you buy a domain (for example `ritiksinha.dev`), add it in **Settings → Pages → Custom domain**, then follow GitHub's instructions to add the DNS records at your domain provider. Tick **Enforce HTTPS** once it's verified. After switching, update the `https://ritzy1999.github.io` addresses in the `<head>` of `index.html` and in `404.html`.

## Using your own domain (optional)
1. Buy a domain (e.g. from Namecheap, Cloudflare or Google Domains' successor, about $10–15 a year).
2. At the domain provider, add DNS records:
   - for the bare domain (`ritiksinha.dev`): four **A** records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - for `www`: a **CNAME** record to `ritzy1999.github.io`
3. Rebuild with the domain as the base URL, then commit and push:
   `python3 build.py https://ritiksinha.dev /path/to/ritzy1999.github.io`
   This rewrites every link, the postcard/card URL and the QR code to the new domain and adds a `CNAME` file.
4. On GitHub: **Settings → Pages → Custom domain** → enter the domain → Save, and tick **Enforce HTTPS** once it's offered (can take up to a day).
The old ritzy1999.github.io address keeps working and redirects to the new one.
