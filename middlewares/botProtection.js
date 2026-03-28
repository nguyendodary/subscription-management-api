import AppError from '../utils/AppError.js';

// Known bot / crawler user-agents (lowercase)
const BOT_PATTERNS = [
  'googlebot',
  'bingbot',
  'slurp',
  'duckduckbot',
  'baiduspider',
  'yandexbot',
  'facebot',
  'ia_archiver',
];

/**
 * Basic bot protection — rejects requests whose User-Agent matches known bots.
 * Skip for health-check endpoints.
 */
const botProtection = (req, _res, next) => {
  if (req.path === '/health' || req.path === '/api/health') return next();

  const ua = (req.headers['user-agent'] || '').toLowerCase();

  if (BOT_PATTERNS.some((pattern) => ua.includes(pattern))) {
    throw new AppError('Access denied for automated clients.', 403);
  }

  next();
};

export default botProtection;
