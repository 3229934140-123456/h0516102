import { userRepository } from '../repositories/UserRepository.js';
import type { User, Tag } from '../../shared/types.js';

export class UserService {
  getUserById(id: number): User | undefined {
    return userRepository.findById(id);
  }

  getAllUsers(): User[] {
    return userRepository.findAll();
  }

  getUserByEmail(email: string): User | undefined {
    return userRepository.findByEmail(email);
  }

  createUser(user: Omit<User, 'id' | 'createdAt'>): User {
    return userRepository.create(user);
  }

  getFollowingTags(userId: number): Tag[] {
    return userRepository.getFollowingTags(userId);
  }

  followTag(userId: number, tagId: number): void {
    userRepository.followTag(userId, tagId);
  }

  unfollowTag(userId: number, tagId: number): void {
    userRepository.unfollowTag(userId, tagId);
  }

  isFollowingTag(userId: number, tagId: number): boolean {
    return userRepository.isFollowingTag(userId, tagId);
  }
}

export const userService = new UserService();
