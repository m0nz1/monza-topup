import { Router, type IRouter } from "express";
import healthRouter from "./health";
import productsRouter from "./products";
import transactionsRouter from "./transactions";
import adminRouter from "./admin";
import storageRouter from "./storage";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/products", productsRouter);
router.use("/transactions", transactionsRouter);
router.use("/admin", adminRouter);
router.use(storageRouter);

export default router;
