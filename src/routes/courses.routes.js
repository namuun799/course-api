import { Router } from "express";
import * as c from "../controllers/courses.controller.js";
import * as l from "../controllers/lessons.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", c.getOne);
router.post("/", validate("course"), c.create);
router.patch("/:id", validate("course"), c.update);
router.delete("/:id", c.remove);
router.get("/:id/lessons", l.listForCourse);
router.post("/:id/lessons", validate("lesson"), l.createForCourse);

export default router;
