# IE Car Import VRT & NOx

Offline calculator for importing Category A passenger cars into **Ireland (`IE`)** under 2025–2026 **Irish Revenue Commissioners** rules (`revenue.ie`). Estimate **CO₂ VRT** (20 WLTP bands, 7%–41% of OMSP with minimum VRT floor and BEV relief), **NOx emissions levy** (€5/€15/€25 mg/km tiers with petrol €600 and diesel €4,850 caps), and **Great Britain vs Northern Ireland / EU** Customs Duty (10%) and Import VAT (23%), plus the 30-day NCTS registration deadline.

> **Disclaimer:** For local estimation only — not formal legal, tax, or customs advice. All calculations stay 100% on your device.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/ie-vrt-import/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. If you have work in progress, reopen the app after finishing. Both modes can use their last complete copy offline. Clearing site data can remove cached versions.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online to cache the app.

The current `v001 · Beta` release is single-language English (`en`) tailored for Ireland (`data-region="IE"`). Settings and calculation inputs stay locally in your browser (`localStorage`) and shareable `#hash` fragments.

## Version history

Open Help (?) and expand **Version history** while online. The three most recent older releases appear first. Choose **Open** to try a fixed version in a separate tab or **Download** to keep its standalone HTML. Each release has separate preferences. Your current tab and installed version stay in place.

On an authorized release, `node tools/publish.mjs` archives the previous published build and keeps the preview number. Verify the previous deployment first. To backfill a reviewed release, run `node tools/history.mjs <full-commit-id>` with its confirmed Git ID on the history of `origin/main`. Check the resulting `history/index.json`, matching HTML, license and isolated storage. Exclude unsafe versions in `tools/blocked-versions.json` and remove their files and index entries.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs
node tools/preview.mjs
```

Open [the preview](http://127.0.0.1:4173/). After release authorization, use `node tools/publish.mjs` on clean `main` with the confirmed origin. All 18 localized display names in `tools/directory-names.json` are populated.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
