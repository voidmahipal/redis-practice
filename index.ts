import express from "express";
import restaurantRouter from './routes/restaurants.js';
import cuisinesRouter from './routes/cuisines.js';
import errorHandler from "./middlewares/errorhandler.js";

const app = express();

app.use(express.json());

app.use("/restaurants",restaurantRouter);
app.use("/cuisines",cuisinesRouter);

app.use(errorHandler);

const PORT = process.env.PORT || 3000;
app.listen(PORT,(err)=>{
    if(err) {
        console.error(err);
        return;
    }
    console.log("Server is running at port",PORT);
});