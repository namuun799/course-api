import { prisma } from "../db.js";
import { httpError, parseId, parsePagination, parseSort, paginated } from "./helpers.js";

async function findCourseOr404(id) {
  const course = await prisma.course.findUnique({ where: { id }, select: { id: true } });
  if (!course) throw httpError(404, "Курс олдсонгүй");
}

// GET /courses/:id/lessons — хуудаслалт, position, rating эсвэл createdAt-аар эрэмбэлнэ
export async function listForCourse(req, res) {
  const courseId = parseId(req.params.id);
  const orderBy = parseSort(req.query, ["position", "rating", "createdAt"], "position", "asc");
  const { page, limit, skip } = parsePagination(req.query);
  await findCourseOr404(courseId);

  const where = { courseId };
  const [data, total] = await Promise.all([
    prisma.lesson.findMany({ where, orderBy: [orderBy, { id: "asc" }], skip, take: limit }),
    prisma.lesson.count({ where }),
  ]);
  res.json(paginated(data, total, page, limit));
}

// POST /courses/:id/lessons — нэг курст ижил нэртэй хичээл байвал @@unique -> P2002 -> 409
export async function createForCourse(req, res) {
  const courseId = parseId(req.params.id);
  await findCourseOr404(courseId);

  const lesson = await prisma.lesson.create({ data: { ...req.body, courseId } });
  res.status(201).json(lesson);
}

// PATCH /lessons/:id
export async function update(req, res) {
  const id = parseId(req.params.id);
  const lesson = await prisma.lesson.update({ where: { id }, data: req.body });
  res.json(lesson);
}

// DELETE /lessons/:id
export async function remove(req, res) {
  const id = parseId(req.params.id);
  await prisma.lesson.delete({ where: { id } });
  res.status(204).end();
}
