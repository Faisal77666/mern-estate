import express from "express"
import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config(); // looks for .env in api/
import userRouter from "./routes/userRoutes.js"
import authRouter from "./routes/authRoutes.js"
import cookieParser from "cookie-parser";
import listingRoutes from './routes/listingRoutes.js'
import path from 'path'

const app=express()

const PORT = process.env.PORT || 3000;


mongoose.connect(process.env.MONGO).then(()=>{
  console.log("MongoDb is connected!");
  
}).catch((error)=>{
  console.log(error);
})

const __dirname=path.resolve()


app.use(express.json())
app.use(cookieParser())


app.use("/api/user",userRouter)

app.use('/api/auth',authRouter)
app.use('/api/listing',listingRoutes)

 app.use(express.static(path.join(__dirname, '../client/dist')));

 app.get('*',(req,res)=>{
   res.sendFile(path.join(__dirname, '../client/dist/index.html'));
 });

app.get('/', (req, res, next) => {
  console.log("Faisal Pyara")
});


app.use((error,req,res,next)=>{
  const statuscode=error.statuscode || 500
  const message=error.message || "Internal server error"
  return res.status(statuscode).json({
    success:false,
    statuscode,
    message,
  })
})

app.listen(PORT, () => {
  console.log(`Server is listening on port ${PORT}...`);
});