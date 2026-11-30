import express from 'express'
import authRoutes from './routes/authRoutes.js'
const app = express()

app.use(express.json())

app.get('/health', (req, res) => {
    res.json({status:"ok"})
})

app.use('/api', authRoutes)
export default app