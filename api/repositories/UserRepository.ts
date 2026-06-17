import { db } from '../data/database.js';
import type { User, Tag } from '../../shared/types.js';

export class UserRepository {
  findById(id: number): User | undefined {
    return db.users.find(u => u.id === id);
  }

  findAll(): User[] {
    return db.users;
  }

  findByEmail(email: string): User | undefined {
    return db.users.find(u => u.email === email);
  }

  create(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: db.getNextUserId(),
      createdAt: new Date().toISOString(),
    };
    return db.addUser(newUser);
  }

  getFollowingTags(userId: number): Tag[] {
    const followedTagIds = db.userTagFollow
      .filter(f => f.userId === userId)
      .map(f => f.tagId);
    return db.tags.filter(t => followedTagIds.includes(t.id));
  }

  followTag(userId: number, tagId: number): void {
    const existing = db.userTagFollow.find(f => f.userId === userId && f.tagId === tagId);
    if (existing) return;
    db.addUserTagFollow({ userId, tagId, createdAt: new Date().toISOString() });
  }

  unfollowTag(userId: number, tagId: number): void {
    db.removeUserTagFollow(userId, tagId);
  }

  isFollowingTag(userId: number, tagId: number): boolean {
    return db.userTagFollow.some(f => f.userId === userId && f.tagId === tagId);
  }
}

export const userRepository = new UserRepository();
