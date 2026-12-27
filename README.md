# 마쓰야마꼬 (Matsuyamakko)

A Matsuyama (Ehime, Japan) travel guide that installs to your phone's home screen like an app (PWA). No app store needed: just share the link.

**Live:** https://js0kor.github.io/sf-guide/ (the repository started as a San Francisco guide; that version lives in the git history)

## Features
- Today screen: next stop with one-tap directions, sunset time, places to call, and shortcuts
- Paper-ticket design: the next stop is a boarding pass, and each place you visit gets a stamp
- Compact place list; tapping a place opens a details sheet
- Short Japanese phrases for every place, with Hangul pronunciation, a large card to show staff, and audio
- Interactive map with places, categories, and distances from the hotel and Dogo Onsen
- Reopens where you left off after a trip to Google Maps
- Suggested 4-night / 5-day itinerary as a timed checklist, and a custom route planner
- Walking, running and cycling routes (including the Shimanami Kaido), plus bike rental info
- Price calculator for Japan's consumption tax (10% / 8%, tax-included or not) with a live JPY→KRW rate
- Local time with today's sunrise and sunset (for sunset spots like Shimonada Station)
- Emergency contacts, onsen etiquette, transport fares, weather, and a packing checklist
- Step-by-step guide to Japan's tax-free refund system (the rules that started in November 2026)
- Place filters by category, then by type (sushi, ramen, vintage shops and so on)
- Trip dates with a D-day countdown and today's suggested itinerary
- Changeable hotel location (search by name or use current location)
- Install prompt for iPhone and Android
- Works offline once opened (coastline, parks and rivers are embedded in the page)

## Files
- `index.html`: the app (map data embedded)
- `manifest.webmanifest`: app name, icons, and full-screen settings
- `sw.js`: service worker for offline caching
- `fonts/`: Do Hyeon subset for headings (SIL Open Font License, see `fonts/OFL.txt`)
- `audio/`: phrase audio, synthesized with VOICEVOX:九州そら (credit required by its terms)
- `icons/`: home screen icons (`icon.svg` is the vector source)
- `.claude/`: Claude Code project setup (instructions, checker hook, fact-checker agent, release, add-place and apple-design skills)

## Install on your phone
- **iPhone:** open the link in Safari → Share → "Add to Home Screen"
- **Android:** open the link in Chrome → menu (⋮) → "Install app" or "Add to Home screen"

## Run locally
```
python3 -m http.server 8765
```
Then open http://localhost:8765.

### Phone preview in VS Code
1. Install the recommended **Mobile Preview** extension (`lirobi.phone-preview`).
2. Opening the folder starts the **앱 미리보기 서버** task (http://127.0.0.1:5173). Allow automatic tasks when VS Code asks, or run it from **Terminal → Run Task**.
3. Run **Mobile Preview: Show**. The app opens in an iPhone 17 frame (same 402×874 screen as iPhone 16 Pro) and reloads when you save.

Alternative: the **Live Preview** extension with `.vscode/phone.html` shows several phone frames side by side.

## Checks
```
bun .claude/hooks/check-app.js           # syntax and data integrity
bun .claude/hooks/check-app.js --strict  # also flags leftover San Francisco wording
```
In Claude Code the first one runs automatically after every edit to the app files.

## Updating
After editing `index.html`, bump `VERSION` in `sw.js` (e.g. `mt-guide-v1` → `mt-guide-v2`) and push. Installed copies pick up the new version the next time they open.

If the home screen icon or name doesn't update on a phone, remove the app from the home screen and add it again.

## Notes
- Favorites, visited places, routes, and checklists are saved on each device only (no cross-device sync).
- Hotel search uses OpenStreetMap Nominatim; exchange rates come from open.er-api.com.
- Offline map shapes © OpenStreetMap contributors.
- The app UI is in Korean.
