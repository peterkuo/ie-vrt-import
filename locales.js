'use strict';

const messages = {
  "en": {
    "name": "English (Ireland)",
    "appTitle": "IE VRT & NOx",
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry.",
    "language": "Language",
    "auto": "Automatic",
    "help": "Help & VRT rules",
    "close": "Close",
    "installApple": "In Safari, tap Share → Add to Home Screen → Add.",
    "installAndroid": "In Chrome, open the ⋮ menu and choose Install or Add to Home screen. Follow the prompts.",
    "download": "Download offline HTML",
    "browserUpdates": "Your browser checks for updates when you open this page.",
    "updates": "To update this installed app, select “Check for updates and install”. The new version takes effect next time you open it.",
    "downloadHelp": "Save the current version as an offline HTML file. This does not update the installed app. Download again for a newer version.",
    "fixedVersion": "This offline HTML file never updates itself, even online. Download a new copy from the site for future tax-year updates.",
    "author": "TaiOne sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.",
    "feedback": "Report issue / suggestion / wish",
    "moreApps": "More apps by TaiOne ↗",
    "moreAppsAria": "More apps by TaiOne (opens in a new tab)",
    "share": "Share",
    "shareCopied": "Estimate & link copied.",
    "shareFailed": "Unable to share or copy the estimate.",
    "copySummary": "Copy summary",
    "copiedSummary": "Breakdown copied to clipboard.",
    "printSheet": "Print A4",
    "clear": "Reset",
    "undo": "Undo",
    "resetDone": "Reset to default GB diesel SUV example.",
    "undone": "Previous calculation restored.",
    "presetLoaded": "Sample scenario loaded.",
    "checkUpdate": "Check for updates and install",
    "checking": "Checking…",
    "latest": "Already up to date.",
    "updated": "Update saved. It will apply next time you open the app.",
    "updateFailed": "Update failed. Try again when online.",
    "tabInputs": "Estimator",
    "tabResult": "Breakdown & Print",
    "disclaimerShort": "For local estimation only — not formal tax or customs advice. Based on 2025–2026 Irish Revenue Commissioners rates (revenue.ie). 100% offline.",
    "reviewOverdueNotice": "Notice: 2025–2026 tax-year review date has passed — verify the latest VRT bands and rates on revenue.ie. Calculation remains open below.",
    "shareApp": "Share this app"
  }
};

function matchLanguage(tag) {
  if (!tag) return;
  const base = String(tag).toLowerCase().replaceAll('_', '-').split('-')[0];
  if (base === 'en') return 'en';
}

function detectLanguage() {
  return 'en';
}

if (typeof module !== 'undefined') module.exports = { messages, matchLanguage, detectLanguage };
