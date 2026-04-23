import { NextApiRequest, NextApiResponse } from 'next'
import { verifyToken, JWTPayload } from './auth'

export type AuthenticatedRequest = NextApiRequest & {
  user: JWTPayload
}

export function withAuth(
  handler: (req: AuthenticatedRequest, res: NextApiResponse) => Promise<any>,
  options?: { requireAdmin?: boolean }
) {
  return async (req: NextApiRequest, res: NextApiResponse) => {
    const token = req.cookies['gh_token'] || req.headers.authorization?.replace('Bearer ', '')

    if (!token) {
      return res.status(401).json({ error: 'Unauthorized' })
    }

    const payload = verifyToken(token)
    if (!payload) {
      return res.status(401).json({ error: 'Invalid token' })
    }

    if (options?.requireAdmin && payload.role !== 'admin') {
      return res.status(403).json({ error: 'Forbidden' })
    }

    ;(req as AuthenticatedRequest).user = payload
    return handler(req as AuthenticatedRequest, res)
  }
}
