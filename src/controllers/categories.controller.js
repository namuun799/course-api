import { prisma } from "../db.js";
import { httpError, parseId, parsePagination, paginated } from "./helpers.js";
import { courseInclude } from "./courses.controller.js";

// GET /categories
export async function list(req, res) {
  const { page, limit, skip } = parsePagination(req.query);
  const [data, total] = await Promise.all([
    prisma.category.findMany({ skip, take: limit, orderBy: { id: "asc" } }),
    prisma.category.count(),
  ]);
  res.json(paginated(data, total, page, limit));
}

// GET /categories/:id — курсийн тоотой
export async function getOne(req, res) {
  const id = parseId(req.params.id);
  const category = await prisma.category.findUnique({
    where: { id },
    include: { _count: { select: { courses: true } } },
  });
  if (!category) throw httpError(404, "Ангилал олдсонгүй");

  const { _count, ...rest } = category;
  res.json({ ...rest, courseCount: _count.courses });
}

// POST /categories — нэр давхцвал P2002 -> 409 (errorHandler)
export async function create(req, res) {
  const category = await prisma.category.create({ data: req.body });
  res.status(201).json(category);
}

// PATCH /categories/:id — байхгүй бол P2025 -> 404, нэр давхцвал 409
export async function update(req, res) {
  const id = parseId(req.params.id);
  const category = await prisma.category.update({ where: { id }, data: req.body });
  res.json(category);
}

// DELETE /categories/:id — курстай бол onDelete: Restrict -> P2003 -> 409
export async function remove(req, res) {
  const id = parseId(req.params.id);
  await prisma.category.delete({ where: { id } });
  res.status(204).end();
}

// GET /categories/:id/courses
export async function listCourses(req, res) {
  const id = parseId(req.params.id);
  const { page, limit, skip } = parsePagination(req.query);

  const exists = await prisma.category.findUnique({ where: { id }, select: { id: true } });
  if (!exists) throw httpError(404, "Ангилал олдсонгүй");

  const where = { categoryId: id };
  const [data, total] = await Promise.all([
    prisma.course.findMany({ where, skip, take: limit, orderBy: { id: "asc" }, include: courseInclude }),
    prisma.course.count({ where }),
  ]);
  res.json(paginated(data, total, page, limit));
}
