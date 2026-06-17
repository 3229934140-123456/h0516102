import { Request, Response } from 'express';
import { userService } from '../services/UserService.js';
import type { ApiResponse } from '../../shared/types.js';

export class UserController {
  async getUserById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const user = userService.getUserById(id);
      if (!user) {
        return res.status(404).json({ success: false, error: '用户不存在' } as ApiResponse<null>);
      }
      res.json({ success: true, data: user } as ApiResponse<typeof user>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取用户信息失败' } as ApiResponse<null>);
    }
  }

  async getFollowingTags(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.id);
      const tags = userService.getFollowingTags(userId);
      res.json({ success: true, data: tags } as ApiResponse<typeof tags>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取关注标签失败' } as ApiResponse<null>);
    }
  }

  async followTag(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.id);
      const { tagId } = req.body;
      userService.followTag(userId, tagId);
      res.json({ success: true, message: '关注成功' } as ApiResponse<null>);
    } catch (error) {
      res.status(500).json({ success: false, error: '关注失败' } as ApiResponse<null>);
    }
  }

  async unfollowTag(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.id);
      const tagId = parseInt(req.params.tagId);
      userService.unfollowTag(userId, tagId);
      res.json({ success: true, message: '取消关注成功' } as ApiResponse<null>);
    } catch (error) {
      res.status(500).json({ success: false, error: '取消关注失败' } as ApiResponse<null>);
    }
  }

  async isFollowingTag(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.id);
      const tagId = parseInt(req.params.tagId);
      const isFollowing = userService.isFollowingTag(userId, tagId);
      res.json({ success: true, data: isFollowing } as ApiResponse<boolean>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取关注状态失败' } as ApiResponse<null>);
    }
  }
}

export const userController = new UserController();
