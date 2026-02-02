// שרת Express לאתר הטרנדים
import express from 'express';
import cors from 'cors';
import { TikTokTrendsCollector } from './trends-data.js';
import { TrendsAnalyzer } from './analyzer.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// אתחול המודולים
const trendsCollector = new TikTokTrendsCollector();
const analyzer = new TrendsAnalyzer();

// API endpoints
app.get('/api/trends', async (req, res) => {
  try {
    const trends = await trendsCollector.fetchTrends();
    res.json({ success: true, data: trends });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/trends/top', async (req, res) => {
  try {
    await trendsCollector.fetchTrends();
    const limit = parseInt(req.query.limit) || 5;
    const topGrowing = trendsCollector.getTopGrowing(limit);
    res.json({ success: true, data: topGrowing });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/trends/category/:category', async (req, res) => {
  try {
    await trendsCollector.fetchTrends();
    const filtered = trendsCollector.filterByCategory(req.params.category);
    res.json({ success: true, data: filtered });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/analyze/:hashtag', async (req, res) => {
  try {
    await trendsCollector.fetchTrends();
    const hashtag = req.params.hashtag.startsWith('#')
      ? req.params.hashtag
      : '#' + req.params.hashtag;

    const trend = trendsCollector.trends.find(
      (t) => t.hashtag.toLowerCase() === hashtag.toLowerCase()
    );

    if (!trend) {
      return res.status(404).json({ success: false, error: 'טרנד לא נמצא' });
    }

    const analysis = await analyzer.analyzeTrend(trend);
    res.json({ success: true, data: analysis });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

app.get('/api/report', async (req, res) => {
  try {
    await trendsCollector.fetchTrends();
    const analyzed = await analyzer.analyzeMultiple(trendsCollector.trends);
    const summary = analyzer.generateOverallSummary(analyzed);

    res.json({
      success: true,
      data: {
        summary,
        trends: analyzed,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// דף הבית - אתר הטרנדים
app.get('/', (req, res) => {
  res.send(getHomePage());
});

function getHomePage() {
  return `<!DOCTYPE html>
<html lang="he" dir="rtl">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>אתר הטרנדים - TikTok Trends</title>
    <link href="https://fonts.googleapis.com/css2?family=Heebo:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Heebo', sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            color: #333;
        }
        .container { max-width: 1200px; margin: 0 auto; padding: 20px; }
        header { text-align: center; padding: 40px 0; color: white; }
        header h1 { font-size: 3rem; margin-bottom: 10px; text-shadow: 2px 2px 4px rgba(0,0,0,0.2); }
        header p { font-size: 1.2rem; opacity: 0.9; }
        .stats-bar { display: flex; justify-content: center; gap: 40px; margin: 20px 0; flex-wrap: wrap; }
        .stat-item { background: rgba(255,255,255,0.2); padding: 15px 30px; border-radius: 10px; text-align: center; }
        .stat-item .number { font-size: 2rem; font-weight: 700; }
        .stat-item .label { font-size: 0.9rem; opacity: 0.8; }
        .filters { display: flex; justify-content: center; gap: 10px; margin: 30px 0; flex-wrap: wrap; }
        .filter-btn {
            background: white; border: none; padding: 10px 20px; border-radius: 25px;
            cursor: pointer; font-family: inherit; font-size: 0.9rem; transition: all 0.3s;
        }
        .filter-btn:hover, .filter-btn.active { background: #ff0050; color: white; }
        .trends-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(350px, 1fr)); gap: 20px; margin-top: 20px; }
        .trend-card {
            background: white; border-radius: 20px; padding: 25px;
            box-shadow: 0 10px 40px rgba(0,0,0,0.1); transition: transform 0.3s, box-shadow 0.3s; cursor: pointer;
        }
        .trend-card:hover { transform: translateY(-5px); box-shadow: 0 15px 50px rgba(0,0,0,0.15); }
        .trend-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 15px; }
        .hashtag { font-size: 1.4rem; font-weight: 700; color: #ff0050; }
        .growth { background: linear-gradient(135deg, #00f260, #0575e6); color: white; padding: 5px 12px; border-radius: 20px; font-size: 0.9rem; font-weight: 600; }
        .category-tag { display: inline-block; background: #f0f0f0; padding: 5px 15px; border-radius: 15px; font-size: 0.85rem; color: #666; margin-bottom: 10px; }
        .views { font-size: 1.1rem; color: #333; margin: 10px 0; }
        .views span { font-weight: 700; color: #ff0050; }
        .description { color: #666; line-height: 1.6; margin: 15px 0; }
        .related-tags { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 15px; }
        .related-tag { background: #e8e8e8; padding: 4px 10px; border-radius: 10px; font-size: 0.8rem; color: #555; }
        .audience { margin-top: 15px; padding-top: 15px; border-top: 1px solid #eee; font-size: 0.9rem; color: #888; }
        .modal { display: none; position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.7); z-index: 1000; justify-content: center; align-items: center; padding: 20px; }
        .modal.active { display: flex; }
        .modal-content { background: white; border-radius: 20px; max-width: 700px; width: 100%; max-height: 90vh; overflow-y: auto; padding: 30px; position: relative; }
        .close-modal { position: absolute; top: 15px; left: 15px; background: none; border: none; font-size: 1.5rem; cursor: pointer; color: #999; }
        .analysis-section { margin: 20px 0; padding: 20px; background: #f9f9f9; border-radius: 15px; }
        .analysis-section h3 { color: #ff0050; margin-bottom: 10px; }
        .analysis-section ul { padding-right: 20px; }
        .analysis-section li { margin: 8px 0; line-height: 1.5; }
        .forecast-box { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 15px; margin: 20px 0; }
        .forecast-status { font-size: 1.2rem; font-weight: 700; margin-bottom: 10px; }
        .loading { text-align: center; padding: 50px; color: white; font-size: 1.2rem; }
        footer { text-align: center; padding: 30px; color: white; opacity: 0.8; margin-top: 40px; }
        @media (max-width: 768px) { header h1 { font-size: 2rem; } .trends-grid { grid-template-columns: 1fr; } }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>אתר הטרנדים</h1>
            <p>הטרנדים החמים ביותר מטיקטוק - מעודכן בזמן אמת</p>
            <div class="stats-bar">
                <div class="stat-item"><div class="number" id="total-trends">-</div><div class="label">טרנדים פעילים</div></div>
                <div class="stat-item"><div class="number" id="avg-growth">-</div><div class="label">צמיחה ממוצעת</div></div>
                <div class="stat-item"><div class="number" id="last-update">-</div><div class="label">עדכון אחרון</div></div>
            </div>
        </header>
        <div class="filters">
            <button class="filter-btn active" data-category="all">הכל</button>
            <button class="filter-btn" data-category="קניות">קניות</button>
            <button class="filter-btn" data-category="אוכל">אוכל</button>
            <button class="filter-btn" data-category="יופי">יופי ואופנה</button>
            <button class="filter-btn" data-category="כושר">כושר</button>
            <button class="filter-btn" data-category="חינוך">חינוך</button>
            <button class="filter-btn" data-category="עסקים">עסקים</button>
        </div>
        <div class="loading" id="loading">טוען טרנדים...</div>
        <div class="trends-grid" id="trends-grid"></div>
    </div>
    <div class="modal" id="modal">
        <div class="modal-content" id="modal-content">
            <button class="close-modal" onclick="closeModal()">×</button>
            <div id="analysis-content"></div>
        </div>
    </div>
    <footer>
        <p>מופעל על ידי MCP Agent</p>
        <p>הנתונים מתעדכנים באופן אוטומטי</p>
    </footer>
    <script>
        let allTrends = [];
        async function loadTrends() {
            try {
                const response = await fetch('/api/trends');
                const result = await response.json();
                if (result.success) {
                    allTrends = result.data;
                    displayTrends(allTrends);
                    updateStats();
                }
            } catch (error) {
                console.error('Error loading trends:', error);
            } finally {
                document.getElementById('loading').style.display = 'none';
            }
        }
        function displayTrends(trends) {
            const grid = document.getElementById('trends-grid');
            grid.innerHTML = trends.map(trend =>
                '<div class="trend-card" onclick="showAnalysis(\\'' + trend.hashtag + '\\')">' +
                '<div class="trend-header"><div class="hashtag">' + trend.hashtag + '</div><div class="growth">' + trend.growth + '</div></div>' +
                '<div class="category-tag">' + trend.category + '</div>' +
                '<div class="views">צפיות: <span>' + trend.views + '</span></div>' +
                '<div class="description">' + trend.description + '</div>' +
                '<div class="related-tags">' + trend.relatedHashtags.map(tag => '<span class="related-tag">' + tag + '</span>').join('') + '</div>' +
                '<div class="audience">גילאים: ' + trend.audienceDemo.age + ' | ' + (trend.audienceDemo.gender === 'mixed' ? 'מעורב' : trend.audienceDemo.gender === 'female-dominant' ? 'נשים בעיקר' : 'גברים בעיקר') + '</div>' +
                '</div>'
            ).join('');
        }
        function updateStats() {
            document.getElementById('total-trends').textContent = allTrends.length;
            const avgGrowth = allTrends.reduce((sum, t) => sum + parseInt(t.growth.replace(/[^0-9]/g, '')), 0) / allTrends.length;
            document.getElementById('avg-growth').textContent = '+' + Math.round(avgGrowth) + '%';
            const now = new Date();
            document.getElementById('last-update').textContent = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');
        }
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                const category = btn.dataset.category;
                if (category === 'all') { displayTrends(allTrends); }
                else { displayTrends(allTrends.filter(t => t.category.includes(category))); }
            });
        });
        async function showAnalysis(hashtag) {
            const modal = document.getElementById('modal');
            const content = document.getElementById('analysis-content');
            content.innerHTML = '<div class="loading">🤖 מנתח את הטרנד עם AI...</div>';
            modal.classList.add('active');
            try {
                const response = await fetch('/api/analyze/' + encodeURIComponent(hashtag));
                const result = await response.json();
                if (result.success) {
                    const a = result.data;
                    var aiLabel = a.aiPowered ? '<span style="background: linear-gradient(135deg, #667eea, #764ba2); color: white; padding: 4px 12px; border-radius: 15px; font-size: 0.8rem; margin-right: 10px;">🤖 מופעל על ידי AI</span>' : '';
                    content.innerHTML = '<h2 style="color: #ff0050; margin-bottom: 10px;">' + a.hashtag + '</h2>' +
                        '<p style="margin-bottom: 20px;">' + aiLabel + '</p>' +
                        '<div class="analysis-section"><h3>📝 סיכום</h3><p>' + a.summary + '</p></div>' +
                        '<div class="analysis-section"><h3>🚀 למה זה פופולרי?</h3><ul>' + a.whyPopular.map(r => '<li>' + r + '</li>').join('') + '</ul></div>' +
                        '<div class="analysis-section"><h3>💡 הזדמנויות</h3><ul>' + a.opportunities.map(o => '<li>' + o + '</li>').join('') + '</ul></div>' +
                        '<div class="forecast-box"><div class="forecast-status">📈 סטטוס: ' + a.forecast.status + '</div><p>' + a.forecast.prediction + '</p><p style="margin-top: 10px; opacity: 0.8;">רמת ביטחון: ' + a.forecast.confidence + '</p></div>' +
                        '<div class="analysis-section"><h3>💪 טיפים ליוצרי תוכן</h3><ul>' + a.tips.map(t => '<li>' + t + '</li>').join('') + '</ul></div>' +
                        '<p style="text-align: center; color: #999; margin-top: 20px;">נותח ב: ' + new Date(a.analyzedAt).toLocaleString('he-IL') + '</p>';
                }
            } catch (error) { content.innerHTML = '<p style="color: red;">שגיאה בטעינת הניתוח</p>'; }
        }
        function closeModal() { document.getElementById('modal').classList.remove('active'); }
        document.getElementById('modal').addEventListener('click', (e) => { if (e.target.id === 'modal') closeModal(); });
        loadTrends();
        setInterval(loadTrends, 5 * 60 * 1000);
    </script>
</body>
</html>`;
}

app.listen(PORT, () => {
  console.log('');
  console.log('========================================');
  console.log('   אתר הטרנדים - TikTok Trends');
  console.log('========================================');
  console.log('');
  console.log('   השרת פועל בכתובת: http://localhost:' + PORT);
  console.log('');
  console.log('   API Endpoints:');
  console.log('   - GET /api/trends - כל הטרנדים');
  console.log('   - GET /api/trends/top - הטרנדים הצומחים');
  console.log('   - GET /api/analyze/:hashtag - ניתוח טרנד');
  console.log('   - GET /api/report - דוח מלא');
  console.log('');
  console.log('========================================');
});
