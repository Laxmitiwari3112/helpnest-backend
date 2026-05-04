import jwt from 'jsonwebtoken';

export const verifyToken = (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
      console.error('[ERROR]', {
        url: req.originalUrl,
        message: 'No token provided',
        body: req.body,
        params: req.params,
        user: null,
      });
      return res.status(401).json({ message: 'No token provided' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_secret_key');
    req.user = {
      id: decoded.userId,
      role: decoded.role,
      _id: decoded.userId,
    };

    next();
  } catch (error) {
    console.error('[ERROR]', {
      url: req.originalUrl,
      message: error.message,
      stack: error.stack,
      body: req.body,
      params: req.params,
      user: null,
    });
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};
