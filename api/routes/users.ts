import { Router } from 'express';
import { userController } from '../controllers/UserController.js';

const router = Router();

router.get('/:id', userController.getUserById);
router.get('/:id/following-tags', userController.getFollowingTags);
router.post('/:id/tags', userController.followTag);
router.delete('/:id/tags/:tagId', userController.unfollowTag);
router.get('/:id/tags/:tagId/following', userController.isFollowingTag);

export default router;
