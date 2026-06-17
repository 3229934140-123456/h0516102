import { db } from '../data/database.js';
import type { Debate, DebateStatus, DebateFilterParams, DebateSide, UserDebateParticipation } from '../../shared/types.js';
import { tagRepository } from './TagRepository.js';
import { userRepository } from './UserRepository.js';

export class DebateRepository {
  private enrichDebate(debate: Debate): Debate {
    const creator = userRepository.findById(debate.creatorId);
    const tags = tagRepository.findByDebateId(debate.id);
    return {
      ...debate,
      creator: creator || debate.creator,
      tags: tags.length > 0 ? tags : debate.tags,
    };
  }

  findById(id: number): Debate | undefined {
    const debate = db.debates.find(d => d.id === id);
    return debate ? this.enrichDebate(debate) : undefined;
  }

  findAll(params: DebateFilterParams = {}): { debates: Debate[]; total: number } {
    let debates = [...db.debates];

    if (params.status) {
      debates = debates.filter(d => d.status === params.status);
    }

    if (params.tagId) {
      const debateIds = db.debateTag
        .filter(dt => dt.tagId === params.tagId)
        .map(dt => dt.debateId);
      debates = debates.filter(d => debateIds.includes(d.id));
    }

    if (params.keyword) {
      const keyword = params.keyword.toLowerCase();
      debates = debates.filter(d =>
        d.title.toLowerCase().includes(keyword) ||
        d.proPosition.toLowerCase().includes(keyword) ||
        d.conPosition.toLowerCase().includes(keyword)
      );
    }

    if (params.sortBy === 'newest') {
      debates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else if (params.sortBy === 'popular') {
      debates.sort((a, b) => (b.proSupportCount + b.conSupportCount) - (a.proSupportCount + a.conSupportCount));
    } else if (params.sortBy === 'ending') {
      debates.sort((a, b) => new Date(a.endTime).getTime() - new Date(b.endTime).getTime());
    } else {
      debates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    const total = debates.length;
    const page = params.page || 1;
    const pageSize = params.pageSize || 10;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    debates = debates.slice(start, end);

    return {
      debates: debates.map(d => this.enrichDebate(d)),
      total,
    };
  }

  create(debate: Omit<Debate, 'id' | 'createdAt' | 'proSupportCount' | 'conSupportCount' | 'winner' | 'status' | 'creator' | 'tags' | 'startTime' | 'endTime'> & { tagIds: number[]; startTime?: string; endTime?: string }): Debate {
    const now = new Date();
    const startTime = debate.startTime || now.toISOString();
    const endTime = debate.endTime || new Date(now.getTime() + debate.duration * 60 * 1000).toISOString();

    const newDebate: Debate = {
      ...debate,
      id: db.getNextDebateId(),
      status: 'active',
      proSupportCount: 0,
      conSupportCount: 0,
      winner: null,
      startTime,
      endTime,
      createdAt: now.toISOString(),
      creator: userRepository.findById(debate.creatorId)!,
      tags: [],
    };

    const savedDebate = db.addDebate(newDebate);

    debate.tagIds.forEach(tagId => {
      tagRepository.addDebateTag(savedDebate.id, tagId);
    });

    return this.enrichDebate(savedDebate);
  }

  update(id: number, updates: Partial<Debate>): Debate | undefined {
    const updated = db.updateDebate(id, updates);
    return updated ? this.enrichDebate(updated) : undefined;
  }

  joinDebate(debateId: number, userId: number, side: DebateSide): UserDebateParticipation | null {
    const existing = db.userDebateParticipation.find(p => p.userId === userId && p.debateId === debateId);
    if (existing) return null;

    const participation: UserDebateParticipation = {
      userId,
      debateId,
      side,
      joinedAt: new Date().toISOString(),
    };

    const saved = db.addUserDebateParticipation(participation);
    this.updateSupportCount(debateId, side, 1);

    return saved;
  }

  getUserParticipation(userId: number, debateId: number): UserDebateParticipation | undefined {
    return db.userDebateParticipation.find(p => p.userId === userId && p.debateId === debateId);
  }

  getUserDebates(userId: number): Debate[] {
    const debateIds = db.userDebateParticipation
      .filter(p => p.userId === userId)
      .map(p => p.debateId);
    return db.debates
      .filter(d => debateIds.includes(d.id) || d.creatorId === userId)
      .map(d => this.enrichDebate(d))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  updateSupportCount(debateId: number, side: DebateSide, increment: number): void {
    const debate = this.findById(debateId);
    if (!debate) return;

    const field = side === 'pro' ? 'proSupportCount' : 'conSupportCount';
    const currentCount = debate[field];
    db.updateDebate(debateId, { [field]: Math.max(0, currentCount + increment) });
  }

  endDebate(id: number): Debate | undefined {
    const debate = this.findById(id);
    if (!debate || debate.status === 'ended') return undefined;

    const winner: DebateSide | null = debate.proSupportCount > debate.conSupportCount
      ? 'pro'
      : debate.conSupportCount > debate.proSupportCount
        ? 'con'
        : null;

    return this.update(id, { status: 'ended', winner });
  }

  checkAndEndExpiredDebates(): void {
    const now = new Date();
    db.debates.forEach(debate => {
      if (debate.status === 'active' && new Date(debate.endTime) <= now) {
        this.endDebate(debate.id);
      }
    });
  }

  search(keyword: string, status?: DebateStatus): Debate[] {
    let debates = db.debates;
    if (status) {
      debates = debates.filter(d => d.status === status);
    }
    const kw = keyword.toLowerCase();
    return debates
      .filter(d =>
        d.title.toLowerCase().includes(kw) ||
        d.proPosition.toLowerCase().includes(kw) ||
        d.conPosition.toLowerCase().includes(kw)
      )
      .map(d => this.enrichDebate(d))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  getDebatesByTagIds(tagIds: number[]): Debate[] {
    const debateIds = new Set<number>();
    db.debateTag.forEach(dt => {
      if (tagIds.includes(dt.tagId)) {
        debateIds.add(dt.debateId);
      }
    });
    return db.debates
      .filter(d => debateIds.has(d.id) && d.status === 'active')
      .map(d => this.enrichDebate(d))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }
}

export const debateRepository = new DebateRepository();
