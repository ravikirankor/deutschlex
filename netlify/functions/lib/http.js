const allowedMobileOrigins = new Set([
  'https://localhost',
  'http://localhost',
  'capacitor://localhost',
]);

function normalizeOrigin(origin) {
  return origin ? origin.replace(/\/$/, '') : '';
}

function getAllowedOrigins() {
  return (process.env.CORS_ORIGIN || process.env.NEXT_PUBLIC_SITE_URL || '')
    .split(',')
    .map((origin) => normalizeOrigin(origin.trim()))
    .filter(Boolean);
}

function corsHeaders(event) {
  const origin = normalizeOrigin(event.headers.origin || event.headers.Origin || '');
  const configuredOrigins = getAllowedOrigins();
  const allowOrigin =
    configuredOrigins.includes(origin) || allowedMobileOrigins.has(origin)
      ? origin
      : configuredOrigins[0] || '*';

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json',
    Vary: 'Origin',
  };
}

function json(event, statusCode, body) {
  return {
    statusCode,
    headers: corsHeaders(event),
    body: JSON.stringify(body),
  };
}

function options(event) {
  return {
    statusCode: 204,
    headers: corsHeaders(event),
    body: '',
  };
}

module.exports = {
  json,
  options,
};
