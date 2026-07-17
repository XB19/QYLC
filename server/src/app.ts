import express from 'express'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import path from 'node:path'
import { CORS_ORIGIN, MEDIA_ROOT } from './config'
import { sessionMiddleware } from './middlewares/session'
import { verifyCsrf } from './middlewares/csrf'
import { notFoundHandler, errorHandler } from './middlewares/errorHandler'
import apiRouter from './routes'

export const app = express()

app.use(cors({ origin: CORS_ORIGIN, credentials: true }))
app.use(cookieParser())
app.use(express.json())
app.use(sessionMiddleware)

app.use('/media', express.static(MEDIA_ROOT))

app.use('/api', verifyCsrf, apiRouter)

app.use(notFoundHandler)
app.use(errorHandler)
