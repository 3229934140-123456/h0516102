import { Router } from 'express';
import { tagController } from '../controllers/TagController.js';

const router = Router();

router.get('/', tagController.getAllTags);
router.get('/popular', tagController.getPopularTags);
router.get('/search', tagController.searchTags);
router.get('/:id', tagController.getTagById);

export default router;
