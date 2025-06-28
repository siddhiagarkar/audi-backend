import { Router } from 'express'
import { Round2UserData } from '../controllers/roundTwoController'
import { verifyJWT } from '../middleware/verifyJWT'

const router = Router()

router.post('/', verifyJWT, Round2UserData as any);

export default router
