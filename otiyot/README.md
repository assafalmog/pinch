# פינץ׳ והאותיות

גרסה של פינץ׳ ללימוד אותיות וקריאה בעברית, לכיתה א׳. היא נפרדת לגמרי מהמשחק המקורי שבתיקייה הראשית, עם כתובת, אייקון והתקדמות משלה.

לשחק: <https://assafalmog.github.io/pinch/otiyot/>. אפשר גם לשמור את `index.html` בטאבלט ולפתוח אותו כקובץ. הכול בתוכו, כולל הקול.

## איך לומדים במשחק
- **מילה לכל פצצה.** התמונה והמשבצות של המילה מופיעות על המסך, והאותיות מחכות בבועות לאורך הדרך. בכל תחנה בוחרים את האות הנכונה מתוך עד שלוש.
- **מנעול אותיות.** כדי לעצור פצצה משלימים אות חסרה, או קוראים מילה ובוחרים את התמונה שלה. מי שדילג על אותיות משלים אותן כאן.
- **האותיות שלי.** אלבום של 22 האותיות ו־5 האותיות הסופיות, עם שם, מילה ותמונה. שלוש תשובות נכונות ממלאות אות.
- **התאמה לילד.** המשחק מעדיף מילים עם אותיות שעוד לא נלמדו או שהיו בהן טעויות. באותיות מוכרות יש מסיחים דומים (ד/ר, ח/ה), והאות נשמעת במקום להיראות.
- **קול.** השמות, המילים וההוראות מוקלטים בעברית בתוך המשחק. הקול של המכשיר לא בשימוש.

## Editing
`index.html` holds the bundled game plus the Hebrew layer. The layer's source is in `src/`:
- `hebrew.js`: words (`WORDS`), letters (`LETTERS`), bubbles, lock, album, voice
- `hebrew.css`, `hebrew.html`: its look and markup
- `music.js`: the tune, as a list of notes
- `voice/`: the recordings, `clips.json` (recording to exact text) and `list.json` (text to what the voice was asked to say)
- `rubik-hebrew-800.woff2`: Rubik, SIL Open Font License

A new or changed text needs a new recording. Without one it is only shown, not spoken. The recordings were made with Chatterbox Multilingual by Resemble AI (MIT), which marks its audio as generated.

After a change in `src/`, run `python3 build.py`. It rebuilds `index.html` and `game-<hash>.html` and points `sw.js` at the new version.

The in-game texts are inside the bundle in `index.html`; so are the calls to the layer (`HE.reset`, `HE.tick`, `HE.lock`, `HE.say`, `HE.end`). A new bundle has to keep them.
