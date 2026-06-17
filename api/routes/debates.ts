import { Router } from 'express';
import { debateController } from '../controllers/DebateController.js';

const router = Router();

router.get('/', debateController.getDebates);
router.get('/search', debateController.searchDebates);
router.post('/', debateController.createDebate);
router.get('/:id', debateController.getDebateById);
router.post('/:id/join', debateController.joinDebate);
router.get('/:id/participation', debateController.getUserParticipation);
router.get('/:id/stats', debateController.getDebateStats);
router.post('/:id/invite', debateController.createInvitation);
router.get('/invitation/:invitationId', debateController.getInvitation);
router.get('/user/:userId', debateController.getUserDebates);
router.get('/user/:userId/feed', debateController.getUserFeed);

export default router;
