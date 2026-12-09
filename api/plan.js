import { orchestrateEventPlan } from '../server/orchestrator.js';

/**
 * Helper to read raw JSON request body safely across Vercel & local Node middleware.
 */
async function readJsonBody(req) {
  if (req.body && typeof req.body === 'object') {
    return req.body;
  }
  if (typeof req.body === 'string') {
    try {
      return req.body ? JSON.parse(req.body) : {};
    } catch {
      throw new Error('Invalid JSON body');
    }
  }
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

/**
 * Vercel-compatible serverless API endpoint: POST /api/plan
 * Streams real-time NDJSON agent execution events so the UI reflects genuine
 * backend orchestration progress (Mastermind -> Workhorse -> Devil's Advocate).
 */
export default async function handler(req, res) {
  if (req.method === 'GET') {
    const hasKey = Boolean(process.env.GEMINI_API_KEY?.trim());
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: true,
        service: 'Agent Trio Orchestrator',
        mode: hasKey ? 'live' : 'demo',
      })
    );
    return;
  }

  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: 'Method not allowed. Use POST.' }));
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ error: err.message }));
    return;
  }

  const wantsStream = req.headers.accept?.includes('application/x-ndjson') || body?.stream !== false;

  if (!wantsStream) {
    try {
      const result = await orchestrateEventPlan(body);
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify(result));
    } catch (err) {
      res.statusCode = err.statusCode || 500;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ error: err.message || 'Orchestration failed' }));
    }
    return;
  }

  // Stream NDJSON line-by-line
  res.statusCode = 200;
  res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');

  const writeLine = (obj) => {
    if (!res.writableEnded) {
      res.write(`${JSON.stringify(obj)}\n`);
    }
  };

  try {
    await orchestrateEventPlan(body, writeLine);
    res.end();
  } catch (err) {
    writeLine({
      type: 'pipeline_error',
      error: err.message || 'Unexpected error during multi-agent orchestration.',
      statusCode: err.statusCode || 500,
    });
    res.end();
  }
}
