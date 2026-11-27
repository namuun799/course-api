import { prisma } from "../db.js";
import {
  httpError,
  parseId,
  parsePagination,
  parseSort,
  paginated,
  queryInt,
  queryBool,
  queryString,
} from "./helpers.js";

// Жагсаалтад курс бүрийн ангилал, багшийг товч хэлбэрээр хавсаргана
export const courseInclude = {
  category: { select: { id: true, name: true } },
  instructor: { select: { id: true, name: true } },
};

// categoryId, instructorId байгаа эсэхийг шалгана. Байхгүй бол 400
async function checkRefs({ categoryId, instructorId }) {
  if (categoryId !== undefined) {
    const c = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
    if (!c) throw httpError(400, `categoryId=${categoryId} ангилал байхгүй`, "categoryId");
  }
  if (instructorId !== undefined && instructorId !== null) {
    const i = await prisma.instructor.findUnique({ where: { id: instructorId }, select: { id: true } });
    if (!i) throw httpError(400, `instructorId=${instructorId} багш байхгүй`, "instructorId");
  }
}

// ?minRating=4 — 1-ээс 5 хүртэлх тоо (3.5 гэх мэт бутархай болно)
function queryRating(query, name) {
  const v = query[name];
  if (v === undefined) return undefined;
  if (typeof v !== "string" || !/^\d+(\.\d+)?$/.test(v)) {
    throw httpError(400, `${name} 1-ээс 5 хүртэлх тоо байх ёстой`, name);
  }
  const n = Number(v);
  if (n < 1 || n > 5) throw httpError(400, `${name} 1-ээс 5 хүртэлх тоо байх ёстой`, name);
  return n;
}

// GET /courses-ийн шүүлтүүр. Буруу утга бүрд 400
async function buildWhere(query) {
  const where = {};

  const q = queryString(query, "q");
  if (q !== undefined) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { description: { contains: q, mode: "insensitive" } },
    ];
  }

  const categoryId = queryInt(query, "categoryId");
  if (categoryId !== undefined) where.categoryId = categoryId;

  const instructorId = queryInt(query, "instructorId");
  const hasInstructor = queryBool(query, "hasInstructor");
  if (hasInstructor === false && instructorId !== undefined) {
    throw httpError(400, "instructorId ба hasInstructor=false хамт байж болохгүй", "hasInstructor");
  }
  if (instructorId !== undefined) where.instructorId = instructorId;
  else if (hasInstructor === true) where.instructorId = { not: null };
  else if (hasInstructor === false) where.instructorId = null; // багшгүй курсууд

  const minYear = queryInt(query, "minYear");
  const maxYear = queryInt(query, "maxYear");
  if (minYear !== undefined && maxYear !== undefined && minYear > maxYear) {
    throw httpError(400, "minYear нь maxYear-ээс их байж болохгүй", "minYear");
  }
  if (minYear !== undefined || maxYear !== undefined) {
    where.year = {};
    if (minYear !== undefined) where.year.gte = minYear;
    if (maxYear !== undefined) where.year.lte = maxYear;
  }

  const isPublished = queryBool(query, "isPublished");
  if (isPublished !== undefined) where.isPublished = isPublished;

  // Нэмэлт: хичээлүүдийн дундаж үнэлгээ minRating-ээс багагүй курсууд.
  // Prisma-ийн where дотор aggregate ашиглаж болдоггүй тул эхлээд groupBy + having-ээр
  // тохирох courseId-уудыг олоод, дараа нь id: { in: [...] } гэж шүүнэ.
  const minRating = queryRating(query, "minRating");
  if (minRating !== undefined) {
    const groups = await prisma.lesson.groupBy({
      by: ["courseId"],
      _avg: { rating: true },
      having: { rating: { _avg: { gte: minRating } } },
    });
    where.id = { in: groups.map((g) => g.courseId) };
  }

  return where;
}

// GET /courses
export async function list(req, res) {
  const where = await buildWhere(req.query);
  const orderBy = parseSort(req.query, ["title", "year", "durationMin", "createdAt"], "createdAt");
  const { page, limit, skip } = parsePagination(req.query);

  const [data, total] = await Promise.all([
    prisma.course.findMany({ where, orderBy: [orderBy, { id: "asc" }], skip, take: limit, include: courseInclude }),
    prisma.course.count({ where }),
  ]);
  res.json(paginated(data, total, page, limit));
}

// GET /courses/:id — ангилал, багш, хичээлийн тоо, нийт хугацаа, дундаж үнэлгээтэй
export async function getOne(req, res) {
  const id = parseId(req.params.id);
  const course = await prisma.course.findUnique({
    where: { id },
    include: { category: true, instructor: true, _count: { select: { lessons: true } } },
  });
  if (!course) throw httpError(404, "Курс олдсонгүй");

  // aggregate: нэг query-гээр нийлбэр (_sum) болон дундаж (_avg)-ийг тооцно
  const agg = await prisma.lesson.aggregate({
    where: { courseId: id },
    _sum: { durationMin: true },
    _avg: { rating: true },
  });
  const avg = agg._avg.rating; // хичээлгүй бол null

  const { _count, ...rest } = course;
  res.json({
    ...rest,
    lessonCount: _count.lessons,
    totalLessonMin: agg._sum.durationMin ?? 0,
    avgRating: avg === null ? null : Math.round(avg * 100) / 100,
  });
}

// POST /courses — байхгүй categoryId, instructorId бол 400
export async function create(req, res) {
  await checkRefs(req.body);
  const course = await prisma.course.create({ data: req.body, include: courseInclude });
  res.status(201).json(course);
}

// PATCH /courses/:id — ирсэн талбарыг л шалгаж засна
export async function update(req, res) {
  const id = parseId(req.params.id);
  const exists = await prisma.course.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw httpError(404, "Курс олдсонгүй");

  await checkRefs(req.body);
  const course = await prisma.course.update({ where: { id }, data: req.body, include: courseInclude });
  res.json(course);
}

// DELETE /courses/:id — хичээлүүд нь хамт устна (onDelete: Cascade)
export async function remove(req, res) {
  const id = parseId(req.params.id);
  await prisma.course.delete({ where: { id } });
  res.status(204).end();
}
