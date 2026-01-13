import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

const app = express();


app.use(
    cors({
        origin: process.env.CORS_ORIGIN,
        credentials: true
    })
);

//      common middleware       //
app.use(express.json({limit: "16kb"}));
app.use(express.urlencoded({extended:true, limit:"16kb"}));
app.use(express.static("public"));
app.use(cookieParser());


// routes 
import healthcheckRouter from "./routes/healthcheck.routes.js";
app.use("/api/v1/healthcheck", healthcheckRouter);

import userRouter from "./routes/user.routes.js";
app.use("/api/v1/users", userRouter);

// import { errorHandler } from "./middlewares/error.middlewares.js";
// app.use(errorHandler);


export { app };