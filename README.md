# פינץ׳ ופצצות הקצף

משחק הרפתקאות ללימוד אותיות וקריאה בעברית, לכיתה א׳.

## איך לומדים במשחק
- **מילה לכל פצצה.** התמונה והמשבצות של המילה מופיעות על המסך, והאותיות מחכות בבועות לאורך הדרך. בכל תחנה בוחרים את האות הנכונה מתוך עד שלוש.
- **מנעול אותיות.** כדי לעצור פצצה משלימים אות חסרה, או קוראים מילה ובוחרים את התמונה שלה. מי שדילג על אותיות משלים אותן כאן.
- **האותיות שלי.** אלבום של 22 האותיות ו־5 האותיות הסופיות, עם שם, מילה ותמונה. שלוש תשובות נכונות ממלאות אות.
- **התאמה לילד.** המשחק מעדיף מילים עם אותיות שעוד לא נלמדו או שהיו בהן טעויות. באותיות מוכרות יש מסיחים דומים (ד/ר, ח/ה), והאות נשמעת במקום להיראות.
- **קול.** השמות והמילים נאמרים בקול העברי של המכשיר. בלי קול כזה הכול עובד דרך הצגה על המסך.

## Editing
`index.html` holds the bundled game plus the Hebrew layer. The layer's source is in `src/`:
- `hebrew.js`: words (`WORDS`), letters (`LETTERS`), bubbles, lock, album, voice
- `hebrew.css`, `hebrew.html`: its look and markup
- `rubik-hebrew-800.woff2`: Rubik, SIL Open Font License

After a change in `src/`, run `python3 build.py`. It rebuilds `index.html` and `game-<hash>.html` and points `sw.js` at the new version.

The in-game texts are inside the bundle in `index.html`; so are the calls to the layer (`HE.reset`, `HE.tick`, `HE.lock`, `HE.say`, `HE.end`). A new bundle has to keep them.
