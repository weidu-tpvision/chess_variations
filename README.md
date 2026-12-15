# Chess Lab · Échecs Lab

Play chess offline with a friend on the same device or against a simple computer opponent. Switch between English and French at any time using **EN** or **FR**.

Download [EchecsLab.html](./EchecsLab.html) and open it in a browser. No installation or server is required.

## Jouer en français

Téléchargez [EchecsLab.html](./EchecsLab.html) et ouvrez le fichier dans un navigateur. Jouez à deux sur le même appareil ou contre l’ordinateur. Le bouton **FR** permet de passer en français en cours de partie.

| English | Français | Board |
| --- | --- | --- |
| Classic | Classique | 8 × 8 |
| Antichess | Qui perd gagne | 8 × 8 |
| Fusion | Fusion | 8 × 8 |
| Mini chess | Mini-échecs | 6 × 6 |
| Grand chess | Grand échiquier | 10 × 10 |
| Kingside | Aile roi | 4 × 8 |
| Fragile squares | Cases fragiles | 8 × 8 |

## Development

Open `index.html` to use the source files directly. With Node.js installed, run `node test.js` to test the chess engine and `node build.js` to regenerate the standalone HTML file. The optional `node preview.mjs` browser checks use Chrome on Windows and write to the ignored `.preview/` directory.

## Deployment

[Play online / Jouer en ligne](https://chess-variations.vercel.app/)

Pushes to `main` trigger a Vercel production deployment. Vercel runs the engine tests, rebuilds the standalone page from source and publishes it as `dist/index.html`. Other branches get preview deployments.

## Online play / Jeu en ligne

Choose a variant on the live site and click **Invite a friend online**. Copy the invitation to a friend using a different browser or device. The host plays White. The first guest who confirms gets Black. Keep the link private. Reload in the same browser to reconnect with local storage enabled. Undo is disabled online. Leaving returns to local play and does not erase the game.

Sur le site, choisissez une variante et cliquez sur **Inviter un ami en ligne**. Envoyez le lien à un ami sur un autre appareil ou navigateur. Vous jouez les Blancs. Le premier invité qui confirme joue les Noirs. Gardez le lien privé. Pour reprendre la partie, ouvrez le même lien dans le même navigateur avec le stockage local activé. Les coups en ligne ne peuvent pas être annulés.

The Vercel function at `/api/game` requires a connected private Vercel Blob store. Game records use a one-day expiry renewed on each write. The browser keeps a per-game player key. The server stores its hash and validates turns and moves. Run `npm ci` and `npm test` for the engine and multiplayer tests. The downloaded HTML retains offline play.
