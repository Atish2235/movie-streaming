import { verifyAccessToken } from '../utils/tokens.js';
import { awsVerifierEnabled, verifyAwsToken } from '../utils/awsVerify.js';

const getBearerToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
};

export const requireAuth = async (req, res, next) => {
  const token = req.cookies?.access_token || getBearerToken(req);

  if (!token) {
    return res.status(401).json({ message: 'Unauthorized' });
  }

  try {
    const payload = verifyAccessToken(token);
    req.user = { ...payload, source: 'local' };
    return next();
  } catch {
    if (!awsVerifierEnabled) {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    try {
      const payload = await verifyAwsToken(token);
      req.user = {
        sub: payload.sub,
        email: payload.email || payload.username || '',
        role: 'user',
        source: 'aws',
      };
      return next();
    } catch {
      return res.status(401).json({ message: 'Invalid or expired token' });
    }
  }
};