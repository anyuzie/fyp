function getJsonSizeBytes(value) {
  if (value === undefined) return 0;

  try {
    const serialized = typeof value === 'string' ? value : JSON.stringify(value);
    return Buffer.byteLength(serialized || '', 'utf8');
  } catch {
    return 0;
  }
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(2)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function logSurveyPayloadSizes(req, res, next) {
  const startedAt = Date.now();
  const requestBodyBytes = getJsonSizeBytes(req.body);
  const requestQueryBytes = getJsonSizeBytes(req.query);

  let responseBytes = 0;

  const originalJson = res.json.bind(res);
  res.json = (body) => {
    responseBytes = getJsonSizeBytes(body);
    return originalJson(body);
  };

  const originalSend = res.send.bind(res);
  res.send = (body) => {
    if (responseBytes === 0) {
      responseBytes = getJsonSizeBytes(body);
    }
    return originalSend(body);
  };

  res.on('finish', () => {
    const durationMs = Date.now() - startedAt;
    console.log(
      `[SURVEY DEBUG] ${req.method} ${req.originalUrl} -> ${res.statusCode} | req.body=${formatBytes(requestBodyBytes)} | req.query=${formatBytes(requestQueryBytes)} | res=${formatBytes(responseBytes)} | ${durationMs}ms`,
    );
  });

  next();
}
