import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import answersRouter from "./answers";
import tradesRouter from "./trades";
import mentorRouter from "./mentor";

const router: IRouter = Router();

router.use(healthRouter);
router.use(usersRouter);
router.use(answersRouter);
router.use(tradesRouter);
router.use(mentorRouter);

export default router;
