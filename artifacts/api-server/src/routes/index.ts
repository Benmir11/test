import { Router, type IRouter } from "express";
import healthRouter from "./health";
import groceryRouter from "./grocery";
import storageRouter from "./storage";
import receiptsRouter from "./receipts";
import historyRouter from "./history";
import chatRouter from "./chat";

const router: IRouter = Router();

router.use(healthRouter);
router.use(groceryRouter);
router.use(storageRouter);
router.use(receiptsRouter);
router.use(historyRouter);
router.use(chatRouter);

export default router;
