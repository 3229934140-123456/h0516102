import { Request, Response } from 'express';
import { debateService } from '../services/DebateService.js';
import type { ApiResponse, DebateFilterParams, CreateDebateRequest, JoinDebateRequest, CreateInvitationRequest } from '../../shared/types.js';

export class DebateController {
  async getDebates(req: Request, res: Response) {
    try {
      const params: DebateFilterParams = {
        page: parseInt(req.query.page as string) || 1,
        pageSize: parseInt(req.query.pageSize as string) || 10,
        tagId: req.query.tagId ? parseInt(req.query.tagId as string) : undefined,
        status: req.query.status as any,
        keyword: req.query.keyword as string,
        sortBy: req.query.sortBy as any,
      };
      const result = debateService.getDebates(params);
      res.json({ success: true, data: result } as ApiResponse<typeof result>);
    } catch (error) {
      console.error('Error in getDebates:', error);
      res.status(500).json({ success: false, error: '获取辩论列表失败' } as ApiResponse<null>);
    }
  }

  async getDebateById(req: Request, res: Response) {
    try {
      const id = parseInt(req.params.id);
      const debate = debateService.getDebateById(id);
      if (!debate) {
        return res.status(404).json({ success: false, error: '辩论不存在' } as ApiResponse<null>);
      }
      res.json({ success: true, data: debate } as ApiResponse<typeof debate>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取辩论详情失败' } as ApiResponse<null>);
    }
  }

  async createDebate(req: Request, res: Response) {
    try {
      const request: CreateDebateRequest = req.body;
      if (!request.title || !request.proPosition || !request.conPosition || !request.creatorId) {
        return res.status(400).json({ success: false, error: '缺少必要参数' } as ApiResponse<null>);
      }
      const debate = debateService.createDebate(request);
      res.status(201).json({ success: true, data: debate } as ApiResponse<typeof debate>);
    } catch (error) {
      res.status(500).json({ success: false, error: '创建辩论失败' } as ApiResponse<null>);
    }
  }

  async joinDebate(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const request: JoinDebateRequest = req.body;
      const result = debateService.joinDebate(debateId, request.userId, request.side);
      if (!result) {
        return res.status(400).json({ success: false, error: '加入失败，辩论已结束或已加入' } as ApiResponse<null>);
      }
      res.json({ success: true, data: result, message: '加入成功' } as ApiResponse<typeof result>);
    } catch (error) {
      res.status(500).json({ success: false, error: '加入辩论失败' } as ApiResponse<null>);
    }
  }

  async getUserParticipation(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const userId = parseInt(req.query.userId as string);
      if (!userId) {
        return res.status(400).json({ success: false, error: '缺少userId参数' } as ApiResponse<null>);
      }
      const participation = debateService.getUserParticipation(userId, debateId);
      res.json({ success: true, data: participation } as ApiResponse<typeof participation>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取参与状态失败' } as ApiResponse<null>);
    }
  }

  async getUserDebates(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      const debates = debateService.getUserDebates(userId);
      res.json({ success: true, data: debates } as ApiResponse<typeof debates>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取用户辩论列表失败' } as ApiResponse<null>);
    }
  }

  async getUserFeed(req: Request, res: Response) {
    try {
      const userId = parseInt(req.params.userId);
      const debates = debateService.getDebatesForUserFeed(userId);
      res.json({ success: true, data: debates } as ApiResponse<typeof debates>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取推送列表失败' } as ApiResponse<null>);
    }
  }

  async searchDebates(req: Request, res: Response) {
    try {
      const keyword = req.query.keyword as string;
      const status = req.query.status as any;
      if (!keyword) {
        return res.status(400).json({ success: false, error: '请提供搜索关键词' } as ApiResponse<null>);
      }
      const debates = debateService.searchDebates(keyword, status);
      res.json({ success: true, data: debates } as ApiResponse<typeof debates>);
    } catch (error) {
      res.status(500).json({ success: false, error: '搜索辩论失败' } as ApiResponse<null>);
    }
  }

  async createInvitation(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const request: CreateInvitationRequest = req.body;
      const invitation = debateService.createInvitation(debateId, request.inviterId, request.targetSide);
      res.json({ success: true, data: invitation } as ApiResponse<typeof invitation>);
    } catch (error) {
      res.status(500).json({ success: false, error: '创建邀请失败' } as ApiResponse<null>);
    }
  }

  async getInvitation(req: Request, res: Response) {
    try {
      const id = req.params.invitationId;
      const invitation = debateService.getInvitation(id);
      if (!invitation) {
        return res.status(404).json({ success: false, error: '邀请不存在' } as ApiResponse<null>);
      }
      res.json({ success: true, data: invitation } as ApiResponse<typeof invitation>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取邀请信息失败' } as ApiResponse<null>);
    }
  }

  async getDebateStats(req: Request, res: Response) {
    try {
      const debateId = parseInt(req.params.id);
      const stats = debateService.getDebateStats(debateId);
      if (!stats) {
        return res.status(404).json({ success: false, error: '辩论不存在' } as ApiResponse<null>);
      }
      res.json({ success: true, data: stats } as ApiResponse<typeof stats>);
    } catch (error) {
      res.status(500).json({ success: false, error: '获取统计信息失败' } as ApiResponse<null>);
    }
  }
}

export const debateController = new DebateController();
