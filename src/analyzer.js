// מודול ניתוח טרנדים עם Groq AI
import Groq from 'groq-sdk';
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

export class TrendsAnalyzer {
  constructor() {
    this.analysisCache = new Map();
    this.cacheTimeout = 60 * 60 * 1000; // שעה אחת
  }

  // ניתוח טרנד עם Groq AI
  async analyzeTrend(trend) {
    // בדיקה אם יש בcache
    const cacheKey = trend.hashtag;
    const cached = this.analysisCache.get(cacheKey);
    if (cached && (Date.now() - cached.timestamp) < this.cacheTimeout) {
      console.log('משתמש בניתוח מהמטמון עבור', trend.hashtag);
      return cached.data;
    }

    console.log('מנתח עם Groq AI:', trend.hashtag);

    try {
      const prompt = `אתה מומחה לטרנדים בטיקטוק ומדיה חברתית. נתח את הטרנד הבא:

האשטאג: ${trend.hashtag}
קטגוריה: ${trend.category}
צפיות: ${trend.views}
צמיחה: ${trend.growth}
תיאור: ${trend.description || 'לא זמין'}
קהל יעד: גילאים ${trend.audienceDemo?.age || '18-34'}, ${trend.audienceDemo?.gender === 'female-dominant' ? 'נשים בעיקר' : trend.audienceDemo?.gender === 'male-dominant' ? 'גברים בעיקר' : 'מעורב'}
האשטאגים קשורים: ${(trend.relatedHashtags || []).join(', ') || 'לא זמין'}

החזר תשובה בפורמט JSON בלבד (בלי markdown, בלי backticks):
{
  "summary": "סיכום קצר של 2-3 משפטים על הטרנד בעברית",
  "whyPopular": ["סיבה 1", "סיבה 2", "סיבה 3"],
  "opportunities": ["הזדמנות עסקית 1", "הזדמנות 2", "הזדמנות 3"],
  "forecast": {
    "status": "עולה/יציב/יורד",
    "prediction": "תחזית קצרה לעתיד הטרנד",
    "confidence": "גבוהה/בינונית/נמוכה"
  },
  "tips": ["טיפ 1 ליוצרי תוכן", "טיפ 2", "טיפ 3", "טיפ 4", "טיפ 5"]
}`;

      const completion = await groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: 'אתה מומחה לניתוח טרנדים במדיה חברתית. תמיד תענה בעברית ובפורמט JSON בלבד.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.7,
        max_tokens: 1024
      });

      const responseText = completion.choices[0]?.message?.content || '';

      // ניסיון לפרסר את ה-JSON
      let analysisData;
      try {
        // נסה לחלץ JSON מהתשובה
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          analysisData = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('No JSON found');
        }
      } catch (parseError) {
        console.error('שגיאה בפרסור JSON:', parseError.message);
        // fallback לניתוח בסיסי
        analysisData = this.getDefaultAnalysis(trend);
      }

      const analysis = {
        id: trend.id,
        hashtag: trend.hashtag,
        summary: analysisData.summary || this.getDefaultSummary(trend),
        whyPopular: analysisData.whyPopular || this.getDefaultWhyPopular(trend),
        opportunities: analysisData.opportunities || this.getDefaultOpportunities(trend),
        forecast: analysisData.forecast || this.getDefaultForecast(trend),
        tips: analysisData.tips || this.getDefaultTips(trend),
        analyzedAt: new Date().toISOString(),
        aiPowered: true
      };

      // שמירה במטמון
      this.analysisCache.set(cacheKey, {
        data: analysis,
        timestamp: Date.now()
      });

      return analysis;

    } catch (error) {
      console.error('שגיאה בניתוח עם Groq:', error.message);
      // fallback לניתוח בסיסי
      return {
        id: trend.id,
        hashtag: trend.hashtag,
        ...this.getDefaultAnalysis(trend),
        analyzedAt: new Date().toISOString(),
        aiPowered: false,
        error: error.message
      };
    }
  }

  // ניתוח בסיסי כ-fallback
  getDefaultAnalysis(trend) {
    return {
      summary: this.getDefaultSummary(trend),
      whyPopular: this.getDefaultWhyPopular(trend),
      opportunities: this.getDefaultOpportunities(trend),
      forecast: this.getDefaultForecast(trend),
      tips: this.getDefaultTips(trend)
    };
  }

  getDefaultSummary(trend) {
    return `${trend.hashtag} הוא טרנד פופולרי בטיקטוק בקטגוריית ${trend.category} עם ${trend.views} צפיות וצמיחה של ${trend.growth}. הטרנד מושך קהל מגוון ומציע הזדמנויות ליוצרי תוכן.`;
  }

  getDefaultWhyPopular(trend) {
    const growthNum = parseInt(trend.growth?.replace(/[^0-9]/g, '') || '20');
    const reasons = [];

    if (growthNum > 50) {
      reasons.push('צמיחה מהירה מאוד - האלגוריתם מקדם את התוכן');
    } else if (growthNum > 25) {
      reasons.push('צמיחה יציבה - הטרנד בשיא הרלוונטיות');
    } else {
      reasons.push('טרנד מבוסס עם קהילה נאמנה');
    }

    reasons.push('תוכן קל לצריכה ולשיתוף');
    reasons.push('קהילה תומכת שמעודדת יצירת תוכן');

    return reasons;
  }

  getDefaultOpportunities(trend) {
    return [
      'יצירת תוכן מקורי בנושא',
      'שיתופי פעולה עם מותגים רלוונטיים',
      'בניית קהילה סביב הנושא'
    ];
  }

  getDefaultForecast(trend) {
    const growthNum = parseInt(trend.growth?.replace(/[^0-9]/g, '') || '20');

    if (growthNum > 50) {
      return {
        status: 'עולה',
        prediction: 'צפי לצמיחה משמעותית בחודשים הקרובים',
        confidence: 'גבוהה'
      };
    } else if (growthNum > 25) {
      return {
        status: 'יציב-עולה',
        prediction: 'הטרנד בשיא, עדיין יש מקום ליוצרים חדשים',
        confidence: 'בינונית-גבוהה'
      };
    } else {
      return {
        status: 'יציב',
        prediction: 'טרנד מבוסס שצפוי להמשיך להיות רלוונטי',
        confidence: 'בינונית'
      };
    }
  }

  getDefaultTips(trend) {
    return [
      `השתמש ב-${trend.hashtag} בשילוב עם האשטאגים פופולריים נוספים`,
      'צור תוכן אותנטי ומקורי - הקהל מזהה תוכן מאולץ',
      'פרסם באופן עקבי - לפחות 3 פעמים בשבוע',
      `עקוב אחרי יוצרים מובילים בקטגוריית ${trend.category}`,
      'התאם את התוכן לשעות השיא של קהל היעד'
    ];
  }

  // ניתוח מרובה טרנדים
  async analyzeMultiple(trends) {
    const results = [];
    for (const trend of trends) {
      const analysis = await this.analyzeTrend(trend);
      results.push(analysis);
      // המתנה קצרה בין בקשות למניעת rate limiting
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    return results;
  }

  // יצירת סיכום כללי
  generateOverallSummary(analyzedTrends) {
    return {
      totalTrends: analyzedTrends.length,
      generatedAt: new Date().toISOString(),
      highlights: [
        `נותחו ${analyzedTrends.length} טרנדים מובילים עם AI`,
        `הטרנדים החמים: ${analyzedTrends.slice(0, 3).map(t => t.hashtag).join(', ')}`,
        'הניתוח כולל תחזיות, הזדמנויות וטיפים ליוצרי תוכן'
      ],
      recommendation: 'מומלץ להתמקד בטרנדים עם צמיחה גבוהה ולהתאים את התוכן לקהל היעד'
    };
  }

  // ניקוי המטמון
  clearCache() {
    this.analysisCache.clear();
    console.log('המטמון נוקה');
  }
}

export default TrendsAnalyzer;
