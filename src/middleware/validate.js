// POST, PATCH-ийн body-г model бүрийн дүрмээр шалгана.
// POST: заавал талбарууд байх ёстой. PATCH: ирсэн талбарыг л шалгана.

const NEXT_YEAR = () => new Date().getFullYear() + 1;
const INT_MAX = 2147483647;

// Талбарын төрөл бүрийн шалгагч. Алдаатай бол мессеж, зөв бол null буцаана.
const text = (max) => (v) => {
  if (typeof v !== "string") return "текст байх ёстой";
  if (v.trim() === "") return "хоосон эсвэл зөвхөн зайтай байж болохгүй";
  if (v.includes("\0")) return "буруу тэмдэгт агуулсан байна"; // PostgreSQL \0 хүлээж авдаггүй
  if (v.trim().length > max) return `${max} тэмдэгтээс урт байж болохгүй`;
  return null;
};

const int = (min, max) => (v) => {
  if (typeof v !== "number" || !Number.isInteger(v)) return "бүхэл тоо байх ёстой";
  const hi = typeof max === "function" ? max() : max;
  if (v < min || v > hi) return `${min}-ээс ${hi} хооронд байх ёстой`;
  return null;
};

const bool = (v) => (typeof v === "boolean" ? null : "true эсвэл false байх ёстой");

// required: POST-д заавал. nullable: null утга зөвшөөрнө (optional талбар)
export const rules = {
  category: {
    name: { check: text(100), required: true },
  },
  instructor: {
    name: { check: text(100), required: true },
    birthYear: { check: int(1900, () => new Date().getFullYear()), nullable: true },
  },
  course: {
    title: { check: text(200), required: true },
    year: { check: int(1900, NEXT_YEAR), required: true },
    durationMin: { check: int(1, 100000), required: true },
    description: { check: text(2000), nullable: true },
    isPublished: { check: bool },
    categoryId: { check: int(1, INT_MAX), required: true },
    instructorId: { check: int(1, INT_MAX), nullable: true },
  },
  lesson: {
    title: { check: text(200), required: true },
    position: { check: int(1, 1000), required: true },
    durationMin: { check: int(1, 1000), required: true },
    rating: { check: int(1, 5), required: true },
    content: { check: text(5000), nullable: true },
  },
};

function fail(message, field) {
  const err = new Error(message);
  err.status = 400;
  if (field) err.field = field;
  return err;
}

export function validate(modelName) {
  const schema = rules[modelName];

  return (req, res, next) => {
    const body = req.body ?? {};
    const isPatch = req.method === "PATCH";

    if (typeof body !== "object" || Array.isArray(body) || body === null) {
      return next(fail("Body JSON объект байх ёстой"));
    }

    // Model-д байхгүй талбар (id, createdAt гэх мэт) -> 400
    for (const key of Object.keys(body)) {
      if (!Object.hasOwn(schema, key)) return next(fail(`'${key}' талбарыг илгээж болохгүй`, key));
    }

    if (isPatch && Object.keys(body).length === 0) {
      return next(fail("Засах талбар нэг ч ирээгүй байна"));
    }

    const clean = {};
    for (const [key, rule] of Object.entries(schema)) {
      const has = Object.hasOwn(body, key);

      if (!has) {
        if (rule.required && !isPatch) return next(fail(`${key} заавал шаардлагатай`, key));
        continue;
      }

      const value = body[key];
      if (value === null) {
        if (rule.nullable) {
          clean[key] = null;
          continue;
        }
        return next(fail(`${key} null байж болохгүй`, key));
      }

      const msg = rule.check(value);
      if (msg) return next(fail(`${key} ${msg}`, key));

      clean[key] = typeof value === "string" ? value.trim() : value;
    }

    req.body = clean;
    next();
  };
}
