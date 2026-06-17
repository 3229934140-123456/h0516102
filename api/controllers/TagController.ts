import { Request, Response } from 'express';
import { tagService } from '../services/TagService.js';
import type { ApiResponse } from '../../shared/types.js';

export class TagController {
  async getAllTags(req: Request, res: Response) {
    try {
      const tags = tagService.getAllTags();
      res.json({ success: true, data: tags } as ApiResponse<typeof tags>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取标签列表失败' } as ApiResponse<null>);
    }
  }

  async getTagById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const tag = tagService.getTagById(id);
      if (!tag) {
        return res.status(404).json({ success: false, error: '标签不存在' } as ApiResponse<null>);
      }
      res.json({ success: true, data: tag } as ApiResponse<typeof tag>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取标签信息失败' } as ApiResponse<null>);
    }
  }

  async getPopularTags(req: Request, res: Response) {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const tags = tagService.getPopularTags(limit);
      res.json({ success: true, data: tags } as ApiResponse<typeof tags>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取热门标签失败' } as ApiResponse<null>);
    }
  }

  async searchTags(req: Request, res: Response) {
    try {
      const keyword = req.query.keyword as string;
      if (!keyword) {
        return res.status(400).json({ success: false, error: '请提供搜索关键词' } as ApiResponse<null>);
      }
      const tags = tagService.searchTags(keyword);
      res.json({ success: true, data: tags } as ApiResponse<typeof tags>);
    } catch (error) {
      res.status(500).json({ success: false, error: '搜索标签失败' } as ApiResponse<null>);
    }
  }
}

export const tagController = new TagController();
