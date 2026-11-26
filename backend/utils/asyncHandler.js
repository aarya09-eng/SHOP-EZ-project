export const asyncHandler = handler => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);

export function sendData(res, data, status = 200, meta = undefined) {
  return res.status(status).json({ success: true, data, ...(meta ? { meta } : {}) });
}
