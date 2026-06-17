export type DebateStatus = 'active' | 'ended';
export type DebateSide = 'pro' | 'con';

export interface User {
  id: number;
  name: string;
  avatar: string;
  email: string;
  createdAt: string;
}

export interface Tag {
  id: number;
  name: string;
  color: string;
  debateCount: number;
}

export interface Debate {
  id: number;
  title: string;
  proPosition: string;
  conPosition: string;
  creatorId: number;
  creator: User;
  tags: Tag[];
  status: DebateStatus;
  duration: number;
  startTime: string;
  endTime: string;
  proSupportCount: number;
  conSupportCount: number;
  winner: DebateSide | null;
  createdAt: string;
}

export interface Opinion {
  id: number;
  debateId: number;
  userId: number;
  user: User;
  side: DebateSide;
  content: string;
  likeCount: number;
  isHighlight: boolean;
  parentId: number | null;
  referencedOpinionId: number | null;
  referencedOpinion: Opinion | null;
  children: Opinion[];
  createdAt: string;
}

export interface UserDebateParticipation {
  userId: number;
  debateId: number;
  side: DebateSide;
  joinedAt: string;
}

export interface Invitation {
  id: string;
  debateId: number;
  inviterId: number;
  targetSide: DebateSide;
  createdAt: string;
  expiresAt: string;
}

export interface OpinionLike {
  opinionId: number;
  userId: number;
  createdAt: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

export interface DebateFilterParams extends PaginationParams {
  tagId?: number;
  status?: DebateStatus;
  keyword?: string;
  sortBy?: 'newest' | 'popular' | 'ending';
}

export interface CreateDebateRequest {
  title: string;
  proPosition: string;
  conPosition: string;
  tagIds: number[];
  duration: number;
  creatorId: number;
}

export interface CreateOpinionRequest {
  userId: number;
  side: DebateSide;
  content: string;
  parentId?: number;
  referencedOpinionId?: number;
}

export interface JoinDebateRequest {
  userId: number;
  side: DebateSide;
}

export interface CreateInvitationRequest {
  inviterId: number;
  targetSide: DebateSide;
}
