import { opinionRepository } from '../repositories/OpinionRepository.js';
import { debateRepository } from '../repositories/DebateRepository.js';
import type { Opinion, DebateSide, CreateOpinionRequest } from '../../shared/types.js';

export class OpinionService {
  getOpinionById(id: number): Opinion | undefined {
    return opinionRepository.findById(id);
  }

  getOpinionsByDebateId(debateId: number): Opinion[] {
    return opinionRepository.findByDebateId(debateId);
  }

  getRootOpinions(debateId: number): Opinion[] {
    return opinionRepository.findRootOpinions(debateId);
  }

  createOpinion(debateId: number, request: CreateOpinionRequest): Opinion | null {
    const debate = debateRepository.findById(debateId);
    if (!debate || debate.status === 'ended') return null;

    const participation = debateRepository.getUserParticipation(request.userId, debateId);
    if (!participation) return null;

    let parentId = request.parentId;
    if (request.referencedOpinionId && !parentId) {
      parentId = request.referencedOpinionId;
    }

    return opinionRepository.create({
      debateId,
      userId: request.userId,
      side: request.side,
      content: request.content,
      parentId: parentId || null,
      referencedOpinionId: request.referencedOpinionId || null,
    });
  }

  likeOpinion(opinionId: number, userId: number): { liked: boolean; likeCount: number } {
    return opinionRepository.likeOpinion(opinionId, userId);
  }

  hasUserLiked(opinionId: number, userId: number): boolean {
    return opinionRepository.hasUserLiked(opinionId, userId);
  }

  getHighlightOpinions(debateId: number): Opinion[] {
    return opinionRepository.getHighlightOpinions(debateId);
  }

  getTopOpinions(debateId: number, side?: DebateSide, limit: number = 5): Opinion[] {
    return opinionRepository.getTopOpinions(debateId, side, limit);
  }

  getChildOpinions(parentId: number): Opinion[] {
    return opinionRepository.getChildOpinions(parentId);
  }

  getUserOpinions(userId: number): Opinion[] {
    return opinionRepository.getUserOpinions(userId);
  }
}

export const opinionService = new OpinionService();
