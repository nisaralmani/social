import { Router } from 'express';
import { videoController } from '../controllers/videoController';

const router = Router();

router.post('/generate-script', videoController.generateScript);
router.post('/render', videoController.renderVideo);
router.get('/jobs', videoController.getJobsList);
router.get('/generations', videoController.getVideoGenerations);

// Video campaign projects tracking
router.post('/projects', videoController.createProject);
router.get('/projects', videoController.getProjects);
router.put('/projects/:id', videoController.updateProject);
router.delete('/projects/:id', videoController.deleteProject);

export default router;
