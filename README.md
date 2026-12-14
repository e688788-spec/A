# יהודית בטעמים — Yehudit Flavors

אפליקציה בעברית מלאה (RTL) המשלבת שני עולמות:

1. **ספר מתכונים ביתי** — עמוד בית, כל המתכונים עם חיפוש וסינון מתקדם (קטגוריה, רמת קושי, זמן, תגיות, מצרכים), מועדפים, גלריה, דף מתכון עם התאמת מנות ורשימת קניות, הוספה ועריכה של מתכונים אישיים, פאנל ניהול לקטגוריות ורמות קושי, ומחולל מתכונים לפי מה שיש במקרר.
2. **פלטפורמת למידה מבוססת AI (Mini MVP)** — הרשמה בשם ומספר טלפון, בחירת תחום ונושא, הזנת שאלה וקבלת שיעור מסודר, היסטוריית למידה אישית ולוח ניהול עם כל המשתמשים והשיעורים (כולל חיפוש, סינון ועימוד).

## טכנולוגיות

- **Vite + React + TypeScript** עם TanStack Router (מערכת ניתוב מבוססת קבצים)
- **Tailwind CSS** עם עיצוב RTL מלא ועברית כשפת הממשק
- **Supabase** (Postgres) לאחסון המבנה: `users`, `categories`, `sub_categories`, `prompts`
- **OpenAI** (אופציונלי) להפקת שיעורים — בלי מפתח, האפליקציה מייצרת שיעור הדגמה מקומית
- **localStorage** להתמדה מקומית של מתכונים, מועדפים, סשן והערות

## הנחות

- ההתחברות לפלטפורמת הלמידה היא שם + טלפון (ללא סיסמה) — מתאים להדגמה/Mini MVP, לא לייצור אמיתי.
- אם `VITE_SUPABASE_URL` ו־`VITE_SUPABASE_ANON_KEY` לא מוגדרים, האפליקציה עובדת במצב מקומי מלא (localStorage) בלי לקרוס.
- אם `VITE_OPENAI_API_KEY` לא מוגדר, השיעור נוצר מתבנית מקומית ומסומן כהדגמה.
- קטגוריות הלימוד נזרעות אוטומטית (מיגרציה ב-Supabase, או זריעה מקומית בפעם הראשונה).

## הרצה מקומית

1. **דרישות מוקדמות**: Node.js 20+ ו־pnpm (או npm).
2. **שכפול והתקנה**:

   ```bash
   git clone <your-repo-url>
   cd yehudit-flavors
   pnpm install
   ```

3. **הגדרת משתני סביבה**:

   ```bash
   cp .env.example .env
   ```

   ואז ממלאים בתוך `.env` את `VITE_SUPABASE_URL` ו־`VITE_SUPABASE_ANON_KEY` (מה־Supabase dashboard). אפשר לדלג על זה — האפליקציה תעבוד במצב מקומי.

4. **הרצה**:

   ```bash
   pnpm dev
   ```

   האפליקציה תיפתח בכתובת `http://localhost:5173`.

5. **בדיקות ובנייה**:

   ```bash
   pnpm test        # בדיקות יחידה
   pnpm run build   # בנייה לפרודקשן
   ```

## מבנה התיקיות העיקריות

```
src/
  routes/          # עמודי האפליקציה (ניתוב מבוסס קבצים)
    learn.tsx              # שיעור חדש: קטגוריה, נושא, שאלה, תשובה
    learning-login.tsx     # הרשמה/כניסה בשם וטלפון
    learning-history.tsx   # היסטוריית למידה אישית
    learning-admin.tsx     # לוח ניהול: כל המשתמשים והשיעורים
    ...                    # עמודי המתכונים הקיימים
  lib/
    learning-types.ts      # טיפוסי הנתונים של פלטפורמת הלמידה
    learning-service.ts    # שכבת שירות: Supabase + fallback מקומי
    learning-session.tsx   # סשן המשתמש הלומד
    app-store.tsx          # חנות המתכונים המקומית
    ...
supabase/          # מיגרציות (מוחלות דרך Supabase MCP)
```

## טבלאות הנתונים

| טבלה | שדות |
| --- | --- |
| `users` | `id`, `name`, `phone`, `created_at` |
| `categories` | `id`, `name` |
| `sub_categories` | `id`, `name`, `category_id` |
| `prompts` | `id`, `user_id`, `category_id`, `sub_category_id`, `prompt`, `response`, `created_at` |

כל משתמש יכול להיות בעלים של מספר שורות `prompts` — זו היסטוריית הלמידה.
