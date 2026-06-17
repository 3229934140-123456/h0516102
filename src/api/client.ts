import axios from 'axios';
import type {
  ApiResponse,
  Debate,
  Opinion,
  Tag,
  User,
  DebateFilterParams,
  CreateDebateRequest,
  CreateOpinionRequest,
  JoinDebateRequest,
  UserDebateParticipation,
  CreateInvitationRequest,
  Invitation,
} from '../../shared/types';

const client = axios.create({
  baseURL: '/api',
  timeout: 10000,
});

export const debateApi = {
  getDebates: (params?: DebateFilterParams) =>
    client.get<ApiResponse<{ debates: Debate[]; total: number }>>('/debates', { params }),

  getDebateById: (id: number) =>
    client.get<ApiResponse<Debate>>(`/debates/${id}`),

  createDebate: (data: CreateDebateRequest) =>
    client.post<ApiResponse<Debate>>('/debates', data),

  joinDebate: (id: number, data: JoinDebateRequest) =>
    client.post<ApiResponse<UserDebateParticipation>>(`/debates/${id}/join`, data),

  getParticipation: (debateId: number, userId: number) =>
    client.get<ApiResponse<UserDebateParticipation | undefined>>(`/debates/${debateId}/participation`, {
      params: { userId },
    }),

  getDebateStats: (id: number) =>
    client.get<ApiResponse<any>>(`/debates/${id}/stats`),

  getUserDebates: (userId: number) =>
    client.get<ApiResponse<Debate[]>>(`/debates/user/${userId}`),

  getUserFeed: (userId: number) =>
    client.get<ApiResponse<Debate[]>>(`/debates/user/${userId}/feed`),

  searchDebates: (keyword: string, status?: string) =>
    client.get<ApiResponse<Debate[]>>('/debates/search', { params: { keyword, status } }),

  createInvitation: (debateId: number, data: CreateInvitationRequest) =>
    client.post<ApiResponse<Invitation>>(`/debates/${debateId}/invite`, data),

  getInvitation: (invitationId: string) =>
    client.get<ApiResponse<Invitation>>(`/debates/invitation/${invitationId}`),
};

export const opinionApi = {
  getOpinions: (debateId: number) =>
    client.get<ApiResponse<Opinion[]>>(`/opinions/debate/${debateId}`),

  createOpinion: (debateId: number, data: CreateOpinionRequest) =>
    client.post<ApiResponse<Opinion>>(`/opinions/debate/${debateId}`, data),

  likeOpinion: (opinionId: number, userId: number) =>
    client.post<ApiResponse<{ liked: boolean; likeCount: number }>>(`/opinions/${opinionId}/like`, { userId }),

  hasLiked: (opinionId: number, userId: number) =>
    client.get<ApiResponse<boolean>>(`/opinions/${opinionId}/liked`, { params: { userId } }),

  getHighlights: (debateId: number) =>
    client.get<ApiResponse<Opinion[]>>(`/opinions/debate/${debateId}/highlights`),

  getTopOpinions: (debateId: number, side?: string, limit?: number) =>
    client.get<ApiResponse<Opinion[]>>(`/opinions/debate/${debateId}/top`, { params: { side, limit } }),

  replyOpinion: (opinionId: number, data: CreateOpinionRequest & { debateId: number }) =>
    client.post<ApiResponse<Opinion>>(`/opinions/${opinionId}/reply`, data),
};

export const tagApi = {
  getAllTags: () =>
    client.get<ApiResponse<Tag[]>>('/tags'),

  getPopularTags: (limit?: number) =>
    client.get<ApiResponse<Tag[]>>('/tags/popular', { params: { limit } }),

  getTagById: (id: number) =>
    client.get<ApiResponse<Tag>>(`/tags/${id}`),

  searchTags: (keyword: string) =>
    client.get<ApiResponse<Tag[]>>('/tags/search', { params: { keyword } }),
};

export const userApi = {
  getUserById: (id: number) =>
    client.get<ApiResponse<User>>(`/users/${id}`),

  getFollowingTags: (userId: number) =>
    client.get<ApiResponse<Tag[]>>(`/users/${userId}/following-tags`),

  followTag: (userId: number, tagId: number) =>
    client.post<ApiResponse<null>>(`/users/${userId}/tags`, { tagId }),

  unfollowTag: (userId: number, tagId: number) =>
    client.delete<ApiResponse<null>>(`/users/${userId}/tags/${tagId}`),

  isFollowingTag: (userId: number, tagId: number) =>
    client.get<ApiResponse<boolean>>(`/users/${userId}/tags/${tagId}/following`),
};

export default client;
