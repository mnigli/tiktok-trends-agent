# אתר הטרנדים - TikTok Trends Agent 🔥

סוכן MCP לאיתור וניתוח טרנדים בטיקטוק עם אתר להצגת התוצאות.

**✨ הניתוח מופעל על ידי Groq AI (llama-3.3-70b-versatile)**

![Demo](https://img.shields.io/badge/Status-Active-green) ![Node](https://img.shields.io/badge/Node.js-18+-blue) ![License](https://img.shields.io/badge/License-MIT-yellow)

## 🎯 תכונות

- 📊 **איסוף טרנדים** - שליפת טרנדים מטיקטוק בזמן אמת
- 🤖 **ניתוח AI** - ניתוח מעמיק של כל טרנד עם Groq AI
- 🎨 **ממשק יפה** - אתר מודרני בעברית עם עיצוב מרשים
- 📈 **תחזיות** - תחזיות לעתיד הטרנד והזדמנויות עסקיות
- 💡 **טיפים** - המלצות ליוצרי תוכן

## 🚀 התקנה

```bash
# שכפול הפרויקט
git clone https://github.com/YOUR_USERNAME/tiktok-trends-agent.git
cd tiktok-trends-agent

# התקנת תלויות
npm install

# הגדרת משתני סביבה
cp .env.example .env
# ערוך את .env והוסף את ה-API key של Groq
```

## ⚙️ הגדרה

צור קובץ `.env` עם:

```
GROQ_API_KEY=your_groq_api_key_here
```

קבל API key בחינם מ-[Groq Console](https://console.groq.com/)

## 🖥️ הפעלה

```bash
npm run server
```

האתר יהיה זמין בכתובת: **http://localhost:3000**

## 📡 API Endpoints

| Endpoint | תיאור |
|----------|--------|
| `GET /api/trends` | כל הטרנדים |
| `GET /api/trends/top?limit=5` | הטרנדים הצומחים ביותר |
| `GET /api/trends/category/:category` | טרנדים לפי קטגוריה |
| `GET /api/analyze/:hashtag` | ניתוח מפורט של טרנד עם AI |
| `GET /api/report` | דוח מלא עם כל הטרנדים |

## 🔧 מבנה הפרויקט

```
tiktok-trends-agent/
├── package.json
├── .env.example
├── README.md
└── src/
    ├── index.js        # שרת MCP
    ├── server.js       # שרת Express + אתר
    ├── trends-data.js  # מודול איסוף נתונים מ-TikTok
    └── analyzer.js     # מודול ניתוח עם Groq AI
```

## 🤖 כלי MCP

| כלי | תיאור |
|-----|--------|
| `fetch_trends` | אוסף טרנדים (אופציונלי: סינון לפי קטגוריה) |
| `analyze_trend` | מנתח טרנד ספציפי עם AI |
| `get_top_growing` | מחזיר את הטרנדים הצומחים |
| `generate_report` | מייצר דוח מלא |

## 📸 צילומי מסך

האתר מציג:
- 📋 רשימת טרנדים עם צפיות וצמיחה
- 🏷️ סינון לפי קטגוריות
- 📊 ניתוח מפורט עם AI לכל טרנד
- 📈 תחזיות והזדמנויות

## 🛠️ טכנולוגיות

- **Backend**: Node.js, Express
- **AI**: Groq API (llama-3.3-70b-versatile)
- **Frontend**: HTML, CSS, JavaScript
- **Data**: TikTok Creative Center API

## 📄 רישיון

MIT

## 🙏 תודות

- [Groq](https://groq.com/) - עבור ה-AI API המהיר
- [TikTok Creative Center](https://ads.tiktok.com/business/creativecenter/) - עבור נתוני הטרנדים
