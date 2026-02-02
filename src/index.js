// MCP Agent - TikTok Trends
// סוכן לאיתור וניתוח טרנדים בטיקטוק

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';

import { TikTokTrendsCollector } from './trends-data.js';
import { TrendsAnalyzer } from './analyzer.js';

// יצירת השרת
const server = new Server(
  {
    name: 'tiktok-trends-agent',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

// אתחול המודולים
const trendsCollector = new TikTokTrendsCollector();
const analyzer = new TrendsAnalyzer();

// הגדרת הכלים הזמינים
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: 'fetch_trends',
        description: 'אוסף את הטרנדים העדכניים מטיקטוק',
        inputSchema: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              description: 'קטגוריה לסינון (אופציונלי)',
            },
          },
        },
      },
      {
        name: 'analyze_trend',
        description: 'מנתח טרנד ספציפי ומספק תובנות',
        inputSchema: {
          type: 'object',
          properties: {
            hashtag: {
              type: 'string',
              description: 'ההאשטאג לניתוח',
            },
          },
          required: ['hashtag'],
        },
      },
      {
        name: 'get_top_growing',
        description: 'מחזיר את הטרנדים עם הצמיחה הגבוהה ביותר',
        inputSchema: {
          type: 'object',
          properties: {
            limit: {
              type: 'number',
              description: 'מספר הטרנדים להחזיר (ברירת מחדל: 5)',
            },
          },
        },
      },
      {
        name: 'generate_report',
        description: 'מייצר דוח מלא של כל הטרנדים עם ניתוח',
        inputSchema: {
          type: 'object',
          properties: {},
        },
      },
    ],
  };
});

// טיפול בקריאות לכלים
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  try {
    switch (name) {
      case 'fetch_trends': {
        const trends = await trendsCollector.fetchTrends();
        if (args?.category) {
          const filtered = trendsCollector.filterByCategory(args.category);
          return {
            content: [
              {
                type: 'text',
                text: JSON.stringify(filtered, null, 2),
              },
            ],
          };
        }
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(trends, null, 2),
            },
          ],
        };
      }

      case 'analyze_trend': {
        await trendsCollector.fetchTrends();
        const trend = trendsCollector.trends.find(
          (t) => t.hashtag.toLowerCase() === args.hashtag.toLowerCase()
        );

        if (!trend) {
          return {
            content: [
              {
                type: 'text',
                text: `לא נמצא טרנד עם ההאשטאג ${args.hashtag}`,
              },
            ],
          };
        }

        const analysis = analyzer.analyzeTrend(trend);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(analysis, null, 2),
            },
          ],
        };
      }

      case 'get_top_growing': {
        await trendsCollector.fetchTrends();
        const limit = args?.limit || 5;
        const topGrowing = trendsCollector.getTopGrowing(limit);
        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(topGrowing, null, 2),
            },
          ],
        };
      }

      case 'generate_report': {
        await trendsCollector.fetchTrends();
        const analyzed = analyzer.analyzeMultiple(trendsCollector.trends);
        const summary = analyzer.generateOverallSummary(analyzed);

        const report = {
          summary,
          trends: analyzed,
        };

        return {
          content: [
            {
              type: 'text',
              text: JSON.stringify(report, null, 2),
            },
          ],
        };
      }

      default:
        return {
          content: [
            {
              type: 'text',
              text: `כלי לא מוכר: ${name}`,
            },
          ],
        };
    }
  } catch (error) {
    return {
      content: [
        {
          type: 'text',
          text: `שגיאה: ${error.message}`,
        },
      ],
    };
  }
});

// הפעלת השרת
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('TikTok Trends MCP Server running');
}

main().catch(console.error);
