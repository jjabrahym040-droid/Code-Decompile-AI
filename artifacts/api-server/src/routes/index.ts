import { Router, type IRouter } from "express";
import healthRouter from "./health";
import appetizeRouter from "./appetize";
import authRouter from "./auth";
import projectsRouter from "./projects";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(appetizeRouter);
router.use(projectsRouter);

export default router;
