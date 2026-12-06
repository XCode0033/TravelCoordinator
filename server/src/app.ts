import express from 'express'
import authRoutes from './routes/authRoutes.js'
import cookieParser from 'cookie-parser'
const app = express()

app.use(express.json())
app.use(cookieParser())
app.get('/health', (req, res) => {
    res.json({status:"ok"})
})

app.use('/api', authRoutes)
export default app