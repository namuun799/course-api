// Controller-уудын хуваалцдаг жижиг туслах функцүүд

const INT_MAX = 2147483647; // PostgreSQL Int-ийн дээд хязгаар

// { status, message, field? } хэлбэрийн алдаа үүсгэнэ. errorHandler үүнийг хариу болгоно.
export function httpError(status, message, field) {
  const err = new Error(message);
  err.status = status;
  if (field) err.field = field;
  return err;
}

// Query-д ижил нэртэй параметр хоёр удаа ирвэл массив болдог тул зөвхөн string-ийг зөвшөөрнө
function single(query, name) {
  const v = query[name];
  if (v === undefined) return undefined;
  if (typeof v !== "string") throw httpError(400, `${name} нэг л утгатай байх ёстой`, name);
  return v;
}

// "12" -> 12. Эерэг бүхэл тоо биш бол 400
function toPositiveInt(raw, name) {
  if (!/^\d+$/.test(raw)) throw httpError(400, `${name} эерэг бүхэл тоо байх ёстой`, name);
  const n = Number(raw);
  if (n < 1 || n > INT_MAX) throw httpError(400, `${name} 1-ээс ${INT_MAX} хооронд байх ёстой`, name);
  return n;
}

// URL-ийн :id
export function parseId(raw, name = "id") {
  return toPositiveInt(String(raw), name);
}

// Query-ийн бүхэл тоон параметр (genreId, minYear гэх мэт). Байхгүй бол undefined
export function queryInt(query, name) {
  const v = single(query, name);
  if (v === undefined) return undefined;
  return toPositiveInt(v, name);
}

// Query-ийн true/false параметр. Байхгүй бол undefined
export function queryBool(query, name) {
  const v = single(query, name);
  if (v === undefined) return undefined;
  if (v !== "true" && v !== "false") throw httpError(400, `${name} нь true эсвэл false байх ёстой`, name);
  return v === "true";
}

// Query-ийн string параметр. Хоосон бол 400
export function queryString(query, name) {
  const v = single(query, name);
  if (v === undefined) return undefined;
  if (v.trim() === "") throw httpError(400, `${name} хоосон байж болохгүй`, name);
  // PostgreSQL текстэд \0 тэмдэгт хадгалж/хайж чаддаггүй
  if (v.includes("\0")) throw httpError(400, `${name} буруу тэмдэгт агуулсан байна`, name);
  return v.trim();
}

// ?page, ?limit — анхдагч 1, 10. limit 1–50
export function parsePagination(query) {
  const page = queryInt(query, "page") ?? 1;
  const limit = queryInt(query, "limit") ?? 10;
  if (limit > 50) throw httpError(400, "limit 1-ээс 50 хооронд байх ёстой", "limit");
  return { page, limit, skip: (page - 1) * limit };
}

// ?sort, ?order — зөвшөөрсөн утгаас өөр бол 400
export function parseSort(query, allowed, defSort, defOrder = "desc") {
  const sort = single(query, "sort") ?? defSort;
  if (!allowed.includes(sort)) {
    throw httpError(400, `sort нь ${allowed.join(", ")}-ийн аль нэг байх ёстой`, "sort");
  }
  const order = single(query, "order") ?? defOrder;
  if (order !== "asc" && order !== "desc") throw httpError(400, "order нь asc эсвэл desc байх ёстой", "order");
  return { [sort]: order };
}

// Хуудаслалттай жагсаалтын нэг хэлбэрийн хариу
export function paginated(data, total, page, limit) {
  return { data, meta: { page, limit, total, pages: Math.ceil(total / limit) } };
}
