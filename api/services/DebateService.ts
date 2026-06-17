import { debateRepository } from '../repositories/DebateRepository.js';
import { opinionRepository } from '../repositories/OpinionRepository.js';
import { userRepository } from '../repositories/UserRepository.js';
import { v4 as uuidv4 } from 'uuid';
import type { Debate, DebateStatus, DebateFilterParams, DebateSide, UserDebateParticipation, Invitation, CreateDebateRequest } from '../../shared/types.js';
import { db } from '../data/database.js';

export class DebateService {
  getDebateById(id: number): Debate | undefined {
    this.checkAndEndExpiredDebates();
    return debateRepository.findById(id);
  }

  getDebates(params: DebateFilterParams = {}): { debates: Debate[]; total: number } {
    this.checkAndEndExpiredDebates();
    return debateRepository.findAll(params);
  }

  createDebate(request: CreateDebateRequest): Debate {
    return debateRepository.create(request);
  }

  updateDebate(id: number, updates: Partial<Debate>): Debate | undefined {
    return debateRepository.update(id, updates);
  }

  joinDebate(debateId: number, userId: number, side: DebateSide): UserDebateParticipation | null {
    const debate = this.getDebateById(debateId);
    if (!debate || debate.status === 'ended') return null;
    return debateRepository.joinDebate(debateId, userId, side);
  }

  getUserParticipation(userId: number, debateId: number): UserDebateParticipation | undefined {
    return debateRepository.getUserParticipation(userId, debateId);
  }

  getUserDebates(userId: number): Debate[] {
    this.checkAndEndExpiredDebates();
    return debateRepository.getUserDebates(userId);
  }

  endDebate(id: number): Debate | undefined {
    return debateRepository.endDebate(id);
  }

  checkAndEndExpiredDebates(): void {
    debateRepository.checkAndEndExpiredDebates();
  }

  searchDebates(keyword: string, status?: DebateStatus): Debate[] {
    this.checkAndEndExpiredDebates();
    return debateRepository.search(keyword, status);
  }

  getDebatesForUserFeed(userId: number): Debate[] {
    this.checkAndEndExpiredDebates();
    const followingTags = userRepository.getFollowingTags(userId);
    const tagIds = followingTags.map(t => t.id);
    if (tagIds.length === 0) {
      return [];
    }
    return debateRepository.getDebatesByTagIds(tagIds);
  }

  createInvitation(debateId: number, inviterId: number, targetSide: DebateSide): Invitation {
    const invitation: Invitation = {
      id: uuidv4(),
      debateId,
      inviterId,
      targetSide,
      createdAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(),
    };
    return db.addInvitation(invitation);
  }

  getInvitation(id: string): Invitation | undefined {
    return db.invitations.find(i => i.id === id);
  }

  getDebateStats(debateId: number) {
    const debate = this.getDebateById(debateId);
    if (!debate) return null;

    const opinions = opinionRepository.findByDebateId(debateId);
    const proOpinions = opinions.filter(o => o.side === 'pro');
    const conOpinions = opinions.filter(o => o.side === 'con');

    const countOpinions = (list: any[]): number => {
      let count = list.length;
      list.forEach(o => { count += countOpinions(o.children); });
      return count;
    };

    const proCount = countOpinions(proOpinions);
    const conCount = countOpinions(conOpinions);
    const totalCount = proCount + conCount;

    const highlights = opinionRepository.getHighlightOpinions(debateId);

    return {
      debate,
      totalProSupport: debate.proSupportCount,
      totalConSupport: debate.conSupportCount,
      totalSupport: debate.proSupportCount + debate.conSupportCount,
      proOpinionCount: proCount,
      conOpinionCount: conCount,
      totalOpinionCount: totalCount,
      highlightOpinions: highlights,
      topProOpinions: opinionRepository.getTopOpinions(debateId, 'pro', 3),
      topConOpinions: opinionRepository.getTopOpinions(debateId, 'con', 3),
    };
  }
}

export const debateService = new DebateService();
