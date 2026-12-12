import express from "express";
import { validateAPIKey } from "./middlewares/validateAPIKey";
import logRoutes from "./routes/logRoutes"
import { pool } from "./config/database";


const app = express();
const port: number = 3000;

app.use("/api/logs",logRoutes);




app.get('/api/health', (req, res) =>{
    res.status(200).json({
        status: "ok",
        service: "SentinelAI API"
    })
})




pool.query("SELECT current_database(), current_user")
    .then(result => {
        console.log("PostgreSQL connected:", result.rows[0]);
    })
    .catch(error => {
        console.error("PostgreSQL connection failed:", error.message);
    });

app.listen(port, ()=> {
    console.log("Sentinel AI API is running")
})