import { Router } from 'express'
import candidatures from './candidatures'
import contact from './contact'
import laureates from './laureates'
import auth from './auth'
import dashboard from './dashboard'
import adminCandidatures from './adminCandidatures'
import adminMessages from './adminMessages'

const router = Router()

router.use(candidatures)
router.use(contact)
router.use(laureates)
router.use(auth)
router.use(dashboard)
router.use(adminCandidatures)
router.use(adminMessages)

export default router
