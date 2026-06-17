import { tagRepository } from '../repositories/TagRepository.js';
import type { Tag } from '../../shared/types.js';

export class TagService {
  getTagById(id: number): Tag | undefined {
    return tagRepository.findById(id);
  }

  getAllTags(): Tag[] {
    return tagRepository.findAll();
  }

  getTagsByDebateId(debateId: number): Tag[] {
    return tagRepository.findByDebateId(debateId);
  }

  createTag(tag: Omit<Tag, 'id' | 'debateCount'>): Tag {
    return tagRepository.create(tag);
  }

  searchTags(keyword: string): Tag[] {
    return tagRepository.search(keyword);
  }

  getPopularTags(limit: number = 10): Tag[] {
    return tagRepository.findAll().slice(0, limit);
  }
}

export const tagService = new TagService();
