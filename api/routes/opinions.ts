import { Router } from 'express';
import { opinionController } from '../controllers/OpinionController.js';

const router = Router();

router.get('/debate/:id', opinionController.getOpinionsByDebateId);
router.post('/debate/:id', opinionController.createOpinion);
router.get('/debate/:id/highlights', opinionController.getHighlightOpinions);
router.get('/debate/:id/top', opinionController.getTopOpinions);
router.post('/:id/like', opinionController.likeOpinion);
router.get('/:id/liked', opinionController.hasUserLiked);
router.post('/:id/reply', opinionController.replyOpinion);

export default router;
