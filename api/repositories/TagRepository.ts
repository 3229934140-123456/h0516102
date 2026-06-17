import { db } from '../data/database.js';
import type { Tag } from '../../shared/types.js';

export class TagRepository {
  findById(id: number): Tag | undefined {
    return db.tags.find(t => t.id === id);
  }

  findAll(): Tag[] {
    return db.tags.sort((a, b) => b.debateCount - a.debateCount);
  }

  findByDebateId(debateId: number): Tag[] {
    const tagIds = db.debateTag
      .filter(dt => dt.debateId === debateId)
      .map(dt => dt.tagId);
    return db.tags.filter(t => tagIds.includes(t.id));
  }

  create(tag: Omit<Tag, 'id' | 'debateCount'>): Tag {
    const newTag: Tag = {
      ...tag,
      id: db.getNextTagId(),
      debateCount: 0,
    };
    return db.addTag(newTag);
  }

  incrementDebateCount(tagId: number): void {
    const tag = this.findById(tagId);
    if (tag) {
      db.updateTag(tagId, { debateCount: tag.debateCount + 1 });
    }
  }

  addDebateTag(debateId: number, tagId: number): void {
    const existing = db.debateTag.find(dt => dt.debateId === debateId && dt.tagId === tagId);
    if (existing) return;
    db.addDebateTag({ debateId, tagId });
    this.incrementDebateCount(tagId);
  }

  search(keyword: string): Tag[] {
    return db.tags.filter(t => t.name.toLowerCase().includes(keyword.toLowerCase()));
  }
}

export const tagRepository = new TagRepository();
