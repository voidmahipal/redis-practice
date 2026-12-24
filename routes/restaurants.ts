import express from "express";
import type { Response,Request } from "express";
import { validate } from "../middlewares/validate.js";
import { restaurantSchema, type Restuarant } from "../schemas/restaurant.js";

const router = express.Router();

router.get("/",(req,res)=>{
    res.send("Hello!");
})
router.post("/",validate(restaurantSchema),(req:Request<unknown,unknown,Restuarant>,res:Response)=>{
    const data = req.body;
    res.send("hello world");
})

export default router;