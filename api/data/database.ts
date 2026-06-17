import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import type { User, Tag, Debate, Opinion, UserDebateParticipation, OpinionLike, Invitation } from '../../shared/types.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_FILE = path.join(__dirname, 'db.json');

interface DatabaseData {
  users: User[];
  tags: Tag[];
  debates: Debate[];
  opinions: Opinion[];
  userDebateParticipation: UserDebateParticipation[];
  userTagFollow: { userId: number; tagId: number; createdAt: string }[];
  debateTag: { debateId: number; tagId: number }[];
  opinionLikes: OpinionLike[];
  invitations: Invitation[];
}

const defaultData: DatabaseData = {
  users: [],
  tags: [],
  debates: [],
  opinions: [],
  userDebateParticipation: [],
  userTagFollow: [],
  debateTag: [],
  opinionLikes: [],
  invitations: [],
};

class Database {
  private data: DatabaseData;
  private autoSave: boolean;

  constructor(initialData?: DatabaseData) {
    this.autoSave = true;
    this.data = initialData || this.loadData();
  }

  private loadData(): DatabaseData {
    try {
      if (fs.existsSync(DATA_FILE)) {
        const content = fs.readFileSync(DATA_FILE, 'utf-8');
        const parsed = JSON.parse(content);
        return { ...defaultData, ...parsed };
      }
    } catch (error) {
      console.error('Error loading database:', error);
    }
    return { ...defaultData };
  }

  private getCircularReplacer(): (key: string, value: any) => any {
    const seen = new WeakSet();
    return (key: string, value: any) => {
      if (typeof value === 'object' && value !== null) {
        if (seen.has(value)) {
          return undefined;
        }
        seen.add(value);
      }
      return value;
    };
  }

  private cleanDataForPersistence(data: DatabaseData): DatabaseData {
    const cleaned = JSON.parse(JSON.stringify(data, this.getCircularReplacer()));
    
    cleaned.opinions = cleaned.opinions.map((opinion: any) => ({
      ...opinion,
      children: [],
      referencedOpinion: null,
      user: undefined,
    }));
    
    cleaned.debates = cleaned.debates.map((debate: any) => ({
      ...debate,
      creator: undefined,
      tags: undefined,
    }));
    
    return cleaned;
  }

  save(): void {
    if (!this.autoSave) return;
    try {
      const cleanedData = this.cleanDataForPersistence(this.data);
      fs.writeFileSync(DATA_FILE, JSON.stringify(cleanedData, null, 2));
    } catch (error) {
      console.error('Error saving database:', error);
    }
  }

  setAutoSave(value: boolean): void {
    this.autoSave = value;
  }

  reset(newData: DatabaseData): void {
    this.data = newData;
    this.save();
  }

  get users(): User[] {
    return this.data.users;
  }

  get tags(): Tag[] {
    return this.data.tags;
  }

  get debates(): Debate[] {
    return this.data.debates;
  }

  get opinions(): Opinion[] {
    return this.data.opinions;
  }

  get userDebateParticipation(): UserDebateParticipation[] {
    return this.data.userDebateParticipation;
  }

  get userTagFollow(): { userId: number; tagId: number; createdAt: string }[] {
    return this.data.userTagFollow;
  }

  get debateTag(): { debateId: number; tagId: number }[] {
    return this.data.debateTag;
  }

  get opinionLikes(): OpinionLike[] {
    return this.data.opinionLikes;
  }

  get invitations(): Invitation[] {
    return this.data.invitations;
  }

  addUser(user: User): User {
    this.data.users.push(user);
    this.save();
    return user;
  }

  addTag(tag: Tag): Tag {
    this.data.tags.push(tag);
    this.save();
    return tag;
  }

  addDebate(debate: Debate): Debate {
    this.data.debates.push(debate);
    this.save();
    return debate;
  }

  addOpinion(opinion: Opinion): Opinion {
    this.data.opinions.push(opinion);
    this.save();
    return opinion;
  }

  addUserDebateParticipation(participation: UserDebateParticipation): UserDebateParticipation {
    this.data.userDebateParticipation.push(participation);
    this.save();
    return participation;
  }

  addUserTagFollow(follow: { userId: number; tagId: number; createdAt: string }): void {
    this.data.userTagFollow.push(follow);
    this.save();
  }

  removeUserTagFollow(userId: number, tagId: number): void {
    this.data.userTagFollow = this.data.userTagFollow.filter(
      f => !(f.userId === userId && f.tagId === tagId)
    );
    this.save();
  }

  addDebateTag(debateTag: { debateId: number; tagId: number }): void {
    this.data.debateTag.push(debateTag);
    this.save();
  }

  addOpinionLike(like: OpinionLike): void {
    this.data.opinionLikes.push(like);
    this.save();
  }

  removeOpinionLike(opinionId: number, userId: number): void {
    this.data.opinionLikes = this.data.opinionLikes.filter(
      l => !(l.opinionId === opinionId && l.userId === userId)
    );
    this.save();
  }

  addInvitation(invitation: Invitation): Invitation {
    this.data.invitations.push(invitation);
    this.save();
    return invitation;
  }

  updateDebate(id: number, updates: Partial<Debate>): Debate | undefined {
    const index = this.data.debates.findIndex(d => d.id === id);
    if (index === -1) return undefined;
    this.data.debates[index] = { ...this.data.debates[index], ...updates };
    this.save();
    return this.data.debates[index];
  }

  updateOpinion(id: number, updates: Partial<Opinion>): Opinion | undefined {
    const index = this.data.opinions.findIndex(o => o.id === id);
    if (index === -1) return undefined;
    this.data.opinions[index] = { ...this.data.opinions[index], ...updates };
    this.save();
    return this.data.opinions[index];
  }

  updateTag(id: number, updates: Partial<Tag>): Tag | undefined {
    const index = this.data.tags.findIndex(t => t.id === id);
    if (index === -1) return undefined;
    this.data.tags[index] = { ...this.data.tags[index], ...updates };
    this.save();
    return this.data.tags[index];
  }

  getNextUserId(): number {
    return Math.max(0, ...this.data.users.map(u => u.id)) + 1;
  }

  getNextDebateId(): number {
    return Math.max(0, ...this.data.debates.map(d => d.id)) + 1;
  }

  getNextOpinionId(): number {
    return Math.max(0, ...this.data.opinions.map(o => o.id)) + 1;
  }

  getNextTagId(): number {
    return Math.max(0, ...this.data.tags.map(t => t.id)) + 1;
  }
}

export const db = new Database();
export default Database;
