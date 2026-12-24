import { type Response,type NextFunction,type Request, response } from "express";
import { errorResponse } from "../utilis/responses.js";

export default function errorHandler(err : any,req:Request,res:Response,next : NextFunction) {
    console.error(err);
    errorResponse(res,500,err);
}
