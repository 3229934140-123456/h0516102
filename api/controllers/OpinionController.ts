import { Request, Response } from 'express';
import { opinionService } from '../services/OpinionService.js';
import type { ApiResponse, CreateOpinionRequest } from '../../shared/types.js';

export class OpinionController {
  async getOpinionsByDebateId(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const opinions = opinionService.getOpinionsByDebateId(debateId);
      res.json({ success: true, data: opinions } as ApiResponse<typeof opinions>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取观点列表失败' } as ApiResponse<null>);
    }
  }

  async createOpinion(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const request: CreateOpinionRequest = req.body;
      if (!request.userId || !request.side || !request.content) {
        return res.status(400).json({ success: false, error: '缺少必要参数' } as ApiResponse<null>);
      }
      const opinion = opinionService.createOpinion(debateId, request);
      if (!opinion) {
        return res.status(400).json({ success: false, error: '发表失败，请先加入辩论' } as ApiResponse<null>);
      }
      res.status(201).json({ success: true, data: opinion, message: '发表成功' } as ApiResponse<typeof opinion>);
    } catch (error) {
      res.status(500).json({ success: false, error: '发表观点失败' } as ApiResponse<null>);
    }
  }

  async likeOpinion(req: Request, res: Response) {
    try {
      const opinionId = parseInt(req.params.id);
      const { userId } = req.body;
      if (!userId) {
        return res.status(400).json({ success: false, error: '缺少userId' } as ApiResponse<null>);
      }
      const result = opinionService.likeOpinion(opinionId, userId);
      res.json({ success: true, data: result, message: result.liked ? '点赞成功' : '取消点赞' } as ApiResponse<typeof result>);
    } catch (error) {
      res.status(500).json({ success: false, error: '点赞失败' } as ApiResponse<null>);
    }
  }

  async hasUserLiked(req: Request, res: Response) {
    try {
      const opinionId = parseInt(req.params.id);
      const userId = parseInt(req.query.userId as string);
      if (!userId) {
        return res.status(400).json({ success: false, error: '缺少userId参数' } as ApiResponse<null>);
      }
      const hasLiked = opinionService.hasUserLiked(opinionId, userId);
      res.json({ success: true, data: hasLiked } as ApiResponse<boolean>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取点赞状态失败' } as ApiResponse<null>);
    }
  }

  async getHighlightOpinions(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const opinions = opinionService.getHighlightOpinions(debateId);
      res.json({ success: true, data: opinions } as ApiResponse<typeof opinions>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取优质观点失败' } as ApiResponse<null>);
    }
  }

  async getTopOpinions(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const side = req.query.side as any;
      const limit = parseInt(req.query.limit as string) || 5;
      const opinions = opinionService.getTopOpinions(debateId, side, limit);
      res.json({ success: true, data: opinions } as ApiResponse<typeof opinions>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取热门观点失败' } as ApiResponse<null>);
    }
  }

  async replyOpinion(req: Request, res: Response) {
    try {
      const opinionId = parseInt(req.params.id);
      const request: CreateOpinionRequest & { debateId: number } = req.body;
      if (!request.userId || !request.side || !request.content || !request.debateId) {
        return res.status(400).json({ success: false, error: '缺少必要参数' } as ApiResponse<null>);
      }
      const opinion = opinionService.createOpinion(request.debateId, {
        ...request,
        parentId: opinionId,
        referencedOpinionId: opinionId,
      });
      if (!opinion) {
        return res.status(400).json({ success: false, error: '回复失败，请先加入辩论' } as ApiResponse<null>);
      }
      res.status(201).json({ success: true, data: opinion, message: '回复成功' } as ApiResponse<typeof opinion>);
    } catch (error) {
      res.status(500).json({ success: false, error: '回复观点失败' } as ApiResponse<null>);
    }
  }
}

export const opinionController = new OpinionController();
