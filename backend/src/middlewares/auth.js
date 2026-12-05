import jwt from "jsonwebtoken";

export function autenticar(req, res, next) {
  const [tipo, token] = (req.headers.authorization ?? "").split(" ");
  if (tipo !== "Bearer" || !token) return res.sendStatus(401);
  try {
    req.usuario = jwt.verify(token, process.env.JWT_SECRET);
    return next();
  } catch {
    // assinatura alterada, token expirado ou lixo: tudo vira 401
    return res.sendStatus(401);
  }
}
