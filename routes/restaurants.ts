import express from "express";
import type { Response,Request } from "express";
import { validate } from "../middlewares/validate.js";
import { restaurantSchema, type Restuarant } from "../schemas/restaurant.js";
import { initializeRedisClient } from "../utilis/client.js";

const router = express.Router();

router.get("/",(req,res)=>{
    res.send("Hello!");
})
router.post("/",validate(restaurantSchema),async (req:Request<unknown,unknown,Restuarant>,res:Response)=>{
    const data = req.body;
    const client = await initializeRedisClient();
    res.send("hello world");
})

export default router;