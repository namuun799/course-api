// Ямар ч route-д таараагүй хүсэлт
export function notFound(req, res) {
  res.status(404).json({ message: `${req.method} ${req.originalUrl} хаяг олдсонгүй` });
}
