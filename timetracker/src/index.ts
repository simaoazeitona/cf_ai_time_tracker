export interface Env {
  AI: any;
  DB: D1Database;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
};

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: corsHeaders });
    }

    const url = new URL(request.url);

    try {
      // ==========================================
      // ROUTE: FETCH CURRENT STATUS (GET)
      // ==========================================
      if (url.pathname === '/api/status' && request.method === 'GET') {
        const userId = url.searchParams.get('userId');
        if (!userId) return new Response("Missing userId", { status: 400, headers: corsHeaders });

        // 1. Check if there is a timer currently running
        const activeTimer = await env.DB.prepare(
          "SELECT * FROM activity_logs WHERE user_id = ? AND status = 'incomplete' ORDER BY start_time DESC LIMIT 1"
        ).bind(userId).first();

        // 2. Count total complete entries
        const { count } = await env.DB.prepare(
          "SELECT COUNT(*) as count FROM activity_logs WHERE user_id = ? AND status = 'complete'"
        ).bind(userId).first() as any;

        // 3. EFFICIENT SQL AGGREGATION: Calculate total worked milliseconds for TODAY only
        const todayTotalQuery = await env.DB.prepare(`
          SELECT SUM(cast(strftime('%s', end_time) as integer) - cast(strftime('%s', start_time) as integer)) as total_seconds 
          FROM activity_logs 
          WHERE user_id = ? AND status = 'complete' AND date(start_time) = date('now')
        `).bind(userId).first() as any;
        
        // Convert the SQL seconds sum back to milliseconds for the React frontend
        const todayTotalMs = (todayTotalQuery?.total_seconds || 0) * 1000;

        return new Response(JSON.stringify({ 
          activeTimer, 
          totalEntries: count,
          todayTotalMs 
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
      }

      // ==========================================
      // ROUTE 1: TRACKING (PLAY/STOP)
      // ==========================================
      if (url.pathname === '/api/timer' && request.method === 'POST') {
        const data = await request.json() as any;
        const { action, userId } = data;
        const now = new Date().toISOString();
        const lat = request.cf?.latitude ?? data.latitude ?? 0;
        const lon = request.cf?.longitude ?? data.longitude ?? 0;

        if (action === 'play') {
          await env.DB.prepare(
            "INSERT INTO activity_logs (user_id, start_time, start_latitude, start_longitude, status) VALUES (?, ?, ?, ?, 'incomplete')"
          ).bind(userId, now, lat, lon).run();
          
          return new Response(JSON.stringify({ status: 'started' }), { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        } 
        
        if (action === 'stop') {
          await env.DB.prepare(
            "UPDATE activity_logs SET end_time = ?, end_latitude = ?, end_longitude = ?, status = 'complete' WHERE user_id = ? AND status = 'incomplete'"
          ).bind(now, lat, lon, userId).run();
          
          return new Response(JSON.stringify({ status: 'stopped' }), { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        }
      }

      // ==========================================
      // ROUTE 2: ARTIFICIAL INTELLIGENCE (LLAMA 3.3)
      // ==========================================
      if (url.pathname === '/api/ask' && request.method === 'POST') {
        const { question, userId } = await request.json() as any;
        
        if (!env.AI) {
           return new Response(JSON.stringify({ error: "AI binding is not configured in the Worker." }), { 
             status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
           });
        }

        const { results } = await env.DB.prepare(
          "SELECT start_time, end_time, status FROM activity_logs WHERE user_id = ? ORDER BY start_time DESC LIMIT 40"
        ).bind(userId).all();

        const safeContext = JSON.stringify(results);

        try {
          const aiResponse = await env.AI.run('@cf/meta/llama-3.3-70b-instruct-fp8-fast', {
            messages: [
              { 
                role: 'system', 
                content: `You are a TimeTracker Assistant. Context: ${safeContext}. Answer the user briefly.` 
              },
              { role: 'user', content: question }
            ]
          });

          return new Response(JSON.stringify(aiResponse), { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
          
        } catch (aiError: any) {
          return new Response(JSON.stringify({ error: `Cloudflare AI Failure: ${aiError.message}` }), { 
            status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
          });
        }
      }

      return new Response("API Online", { headers: corsHeaders });
      
    } catch (error: any) {
      return new Response(JSON.stringify({ error: error.message }), { 
        status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      });
    }
  }
};