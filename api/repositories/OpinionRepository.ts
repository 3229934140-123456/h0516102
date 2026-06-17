import { db } from '../data/database.js';
import type { Opinion, DebateSide, OpinionLike } from '../../shared/types.js';
import { userRepository } from './UserRepository.js';
import { debateRepository } from './DebateRepository.js';

export class OpinionRepository {
  private enrichOpinion(opinion: Opinion): Opinion {
    const user = userRepository.findById(opinion.userId);
    let referencedOpinion: Opinion | null = null;
    if (opinion.referencedOpinionId) {
      referencedOpinion = db.opinions.find(o => o.id === opinion.referencedOpinionId) || null;
      if (referencedOpinion) {
        referencedOpinion = this.enrichOpinion(referencedOpinion);
      }
    }
    return {
      ...opinion,
      user: user || opinion.user,
      referencedOpinion,
    };
  }

  private buildOpinionTree(opinions: Opinion[], parentId: number | null = null): Opinion[] {
    return opinions
      .filter(o => o.parentId === parentId)
      .map(opinion => ({
        ...this.enrichOpinion(opinion),
        children: this.buildOpinionTree(opinions, opinion.id),
      }))
      .sort((a, b) => b.likeCount - a.likeCount || new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  findById(id: number): Opinion | undefined {
    const opinion = db.opinions.find(o => o.id === id);
    return opinion ? this.enrichOpinion(opinion) : undefined;
  }

  findByDebateId(debateId: number): Opinion[] {
    const opinions = db.opinions.filter(o => o.debateId === debateId);
    return this.buildOpinionTree(opinions);
  }

  findRootOpinions(debateId: number): Opinion[] {
    const opinions = db.opinions.filter(o => o.debateId === debateId);
    return this.buildOpinionTree(opinions, null);
  }

  create(opinion: Omit<Opinion, 'id' | 'createdAt' | 'likeCount' | 'isHighlight' | 'children' | 'user' | 'referencedOpinion'>): Opinion {
    const newOpinion: Opinion = {
      ...opinion,
      id: db.getNextOpinionId(),
      createdAt: new Date().toISOString(),
      likeCount: 0,
      isHighlight: false,
      children: [],
      user: userRepository.findById(opinion.userId)!,
      referencedOpinion: null,
    };

    const saved = db.addOpinion(newOpinion);

    debateRepository.updateSupportCount(opinion.debateId, opinion.side, 1);

    return this.enrichOpinion(saved);
  }

  update(id: number, updates: Partial<Opinion>): Opinion | undefined {
    const updated = db.updateOpinion(id, updates);
    return updated ? this.enrichOpinion(updated) : undefined;
  }

  likeOpinion(opinionId: number, userId: number): { liked: boolean; likeCount: number } {
    const existing = db.opinionLikes.find(l => l.opinionId === opinionId && l.userId === userId);
    const opinion = this.findById(opinionId);
    if (!opinion) return { liked: false, likeCount: 0 };

    if (existing) {
      db.removeOpinionLike(opinionId, userId);
      const newCount = Math.max(0, opinion.likeCount - 1);
      this.update(opinionId, { likeCount: newCount });
      debateRepository.updateSupportCount(opinion.debateId, opinion.side, -1);
      if (newCount >= 50) {
        this.update(opinionId, { isHighlight: true });
      }
      return { liked: false, likeCount: newCount };
    } else {
      const like: OpinionLike = { opinionId, userId, createdAt: new Date().toISOString() };
      db.addOpinionLike(like);
      const newCount = opinion.likeCount + 1;
      this.update(opinionId, { likeCount: newCount });
      debateRepository.updateSupportCount(opinion.debateId, opinion.side, 1);
      if (newCount >= 50) {
        this.update(opinionId, { isHighlight: true });
      }
      return { liked: true, likeCount: newCount };
    }
  }

  hasUserLiked(opinionId: number, userId: number): boolean {
    return db.opinionLikes.some(l => l.opinionId === opinionId && l.userId === userId);
  }

  getHighlightOpinions(debateId: number): Opinion[] {
    return db.opinions
      .filter(o => o.debateId === debateId && o.isHighlight)
      .map(o => this.enrichOpinion(o))
      .sort((a, b) => b.likeCount - a.likeCount);
  }

  getTopOpinions(debateId: number, side?: DebateSide, limit: number = 5): Opinion[] {
    let opinions = db.opinions.filter(o => o.debateId === debateId);
    if (side) {
      opinions = opinions.filter(o => o.side === side);
    }
    return opinions
      .sort((a, b) => b.likeCount - a.likeCount)
      .slice(0, limit)
      .map(o => this.enrichOpinion(o));
  }

  getChildOpinions(parentId: number): Opinion[] {
    return db.opinions
      .filter(o => o.parentId === parentId)
      .map(o => this.enrichOpinion(o))
      .sort((a, b) => b.likeCount - a.likeCount);
  }

  getUserOpinions(userId: number): Opinion[] {
    return db.opinions
      .filter(o => o.userId === userId)
      .map(o => this.enrichOpinion(o))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export const opinionRepository = new OpinionRepository();
