import express from 'express'
import authRoutes from './routes/authRoutes.js'
import expenseRoutes from './routes/expenseRoutes.js'
import partyRoutes from './routes/partyRoutes.js'
import cookieParser from 'cookie-parser'
import bodyParser from 'body-parser'
import './config/passport.js'
import cors from 'cors'
const app = express()

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

app.get('/health', (req, res) => {
    res.json({status:"ok"})
})

app.use('/api', authRoutes)
app.use('/api', expenseRoutes)
app.use('/api',partyRoutes)
export default app