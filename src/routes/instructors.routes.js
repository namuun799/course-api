import { Router } from "express";
import * as c from "../controllers/instructors.controller.js";
import { validate } from "../middleware/validate.js";

const router = Router();

router.get("/", c.list);
router.get("/:id", c.getOne);
router.post("/", validate("instructor"), c.create);
router.patch("/:id", validate("instructor"), c.update);
router.delete("/:id", c.remove);
router.get("/:id/courses", c.listCourses);

export default router;
