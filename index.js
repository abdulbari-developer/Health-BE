import express from 'express'
import authRoutes from './routes/authRoutes.js'
import productRoutes from './routes/ProductRoutes.js'
// import getProducts from './routes/publicProductRoutes.js'
import client from './config.js';
import dotenv from 'dotenv'
import jwt from 'jsonwebtoken'
import cors from "cors"
dotenv.config();
client.connect();
console.log("You successfully connected to MongoDB!");
const app = express()
const port = 3004
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"]
}))

app.use(express.json());
app.use('/user', authRoutes)
// app.use(getProducts)

const authenticate = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) {
    return res.status(401).json({ status: 0, message: "No token provided" });
  }

  const token = authHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ status: 0, message: "Malformed token" });
  }

  try {
    const decoded = jwt.verify(token, process.env.SECRET);
    req.user = decoded; // attach decoded info
    next();
  } catch (err) {
    return res.status(401).json({ status: 0, message: "Invalid token", error: err.message });
  }
};



app.use(productRoutes)


app.listen(port, () => {
  console.log(`Example app listening on port ${ port }`)
})

// export default app














