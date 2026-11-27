import { prisma } from "../db.js";
import { httpError, parseId, parsePagination, paginated } from "./helpers.js";
import { courseInclude } from "./courses.controller.js";

// GET /instructors
export async function list(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [data, total] = await Promise.all([
    prisma.instructor.findMany({ skip, take: limit, orderBy: { id: "asc" } }),
    prisma.instructor.count(),
  ]);
  res.json(paginated(data, total, page, limit));
}

// GET /instructors/:id — курсийн тоотой
export async function getOne(req, res) {
  const id = parseId(req.params.id);
  const instructor = await prisma.instructor.findUnique({
    where: { id },
    include: { _count: { select: { courses: true } } },
  });
  if (!instructor) throw httpError(404, "Багш олдсонгүй");

  const { _count, ...rest } = instructor;
  res.json({ ...rest, courseCount: _count.courses });
}

// POST /instructors
export async function create(req, res) {
  const instructor = await prisma.instructor.create({ data: req.body });
  res.status(201).json(instructor);
}

// PATCH /instructors/:id
export async function update(req, res) {
  const id = parseId(req.params.id);
  const instructor = await prisma.instructor.update({ where: { id }, data: req.body });
  res.json(instructor);
}

// DELETE /instructors/:id — курсууд үлдэж, instructorId нь null болно (onDelete: SetNull)
export async function remove(req, res) {
  const id = parseId(req.params.id);
  await prisma.instructor.delete({ where: { id } });
  res.status(204).end();
}

// GET /instructors/:id/courses
export async function listCourses(req, res) {
  const id = parseId(req.params.id);
  const { page, limit, skip } = parsePagination(req.query);

  const exists = await prisma.instructor.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw httpError(404, "Багш олдсонгүй");

  const where = { instructorId: id };
  const [data, total] = await Promise.all([
    prisma.course.findMany({ where, skip, take: limit, orderBy: { id: "asc" }, include: courseInclude }),
    prisma.course.count({ where }),
  ]);
  res.json(paginated(data, total, page, limit));
}
