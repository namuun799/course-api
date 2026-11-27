import { Router } from "express";
import * as c from "../controllers/categories.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", c.getOne);
router.post("/", validate("category"), c.create);
router.patch("/:id", validate("category"), c.update);
router.delete("/:id", c.remove);
router.get("/:id/courses", c.listCourses);

export default router;
