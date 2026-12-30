CRICKET SCORE - Project files
=============================
index.html          -> page ka structure (header, menu, scripts)
manifest.json       -> app ka naam aur icons (install ke liye)
sw.js               -> offline chalne ke liye (service worker)
icon-192.png, icon-512.png -> app icon

css/style.css       -> poora design, colors, dark mode, 3D hero animation

js/storage.js       -> data save/load, helpers, navigation (go / back)
js/teams.js         -> teams add/edit, players (kam ya zyada)
js/components.js    -> team photo (avatar), photo upload, 3D hero
js/stats.js         -> batting aur bowling stats (har series ke liye alag)
js/home.js          -> Home dashboard, series aur teams ki lists
js/settings.js      -> More tab: theme, backup/restore, reset
js/series.js        -> series banana aur series ka page
js/match.js         -> match setup aur live scoring (runs, wickets, extras)
js/scorecard.js     -> scorecard, summary copy, match delete
js/app.js           -> app start (sab se akhir me load hoti hai)

Chalane ka tareeqa:
 - Seedha test: index.html double click karein (app chalegi, offline install wala hissa nahi).
 - Phone par install: poora folder HTTPS website par upload karein (Netlify Drop / GitHub Pages),
   phir Chrome menu -> Install app, ya Safari -> Add to Home Screen.
 - Script ka order index.html me zaroori hai (storage.js pehle, app.js sab se akhir).
 - Android APK: apni website ka link pwabuilder.com par daal kar package banayein.
