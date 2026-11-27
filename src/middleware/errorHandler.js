// Бүх алдаа энд ирнэ. Prisma-ийн алдааны кодыг HTTP status болгох газар зөвхөн энэ.
export function errorHandler(err, req, res, next) {
  // Буруу JSON body (express.json() шидсэн алдаа)
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ message: "Body зөв JSON биш байна" });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "Body хэт том байна" });
  }

  // Бидний өөрсдөө шидсэн алдаа: { status, message, field? }
  if (err.status && err.status < 500) {
    const body = { message: err.message };
    if (err.field) body.field = err.field;
    return res.status(err.status).json(body);
  }

  // Prisma-ийн мэдэгдэж буй алдаанууд
  switch (err.code) {
    case "P2002": {
      // unique зөрчил
      const target = err.meta?.target;
      const fields = Array.isArray(target) ? target : [target].filter(Boolean);
      const body = { message: `Ийм утгатай бичлэг аль хэдийн байна (${fields.join(", ")})` };
      if (fields.length === 1) body.field = fields[0];
      return res.status(409).json(body);
    }
    case "P2003":
      // foreign key зөрчил — жишээ нь курстай category-г устгах (onDelete: Restrict)
      return res.status(409).json({ message: "Холбоотой бичлэг байгаа тул энэ үйлдлийг хийх боломжгүй" });
    case "P2025":
      // update/delete хийх бичлэг олдсонгүй
      return res.status(404).json({ message: "Бичлэг олдсонгүй" });
  }

  console.error(err);
  res.status(500).json({ message: "Серверийн дотоод алдаа" });
}
