/**
 * Stream NDJSON execution events from POST /api/plan so the frontend
 * reflects genuine backend orchestration state transitions in real time.
 */
export async function runEventPlanStream(eventInput, onEvent) {
  const response = await fetch('/api/plan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/x-ndjson',
    },
    body: JSON.stringify({ ...eventInput, stream: true }),
  });

  if (!response.ok) {
    let errMsg = `Server error (${response.status})`;
    try {
      const data = await response.json();
      if (data?.error) errMsg = data.error;
    } catch {
      // Ignore parse error
    }
    throw new Error(errMsg);
  }

  if (!response.body) {
    // Fallback if streaming body is unavailable
    const result = await response.json();
    onEvent({ type: 'pipeline_completed', result });
    return result;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let finalResult = null;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) continue;
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch {
        continue;
      }
      if (parsed.type === 'pipeline_error') {
        throw new Error(parsed.error || 'Agent orchestration failed.');
      }
      if (parsed.type === 'pipeline_completed') {
        finalResult = parsed.result;
      }
      onEvent(parsed);
    }
  }

  if (buffer.trim()) {
    try {
      const parsed = JSON.parse(buffer.trim());
      if (parsed.type === 'pipeline_error') {
        throw new Error(parsed.error || 'Agent orchestration failed.');
      }
      if (parsed.type === 'pipeline_completed') {
        finalResult = parsed.result;
      }
      onEvent(parsed);
    } catch (err) {
      if (err instanceof Error && err.message !== 'Unexpected end of JSON input') {
        throw err;
      }
    }
  }

  if (!finalResult) {
    throw new Error('Pipeline ended before producing a final event plan.');
  }

  return finalResult;
}
