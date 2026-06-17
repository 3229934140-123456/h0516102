import { create } from 'zustand';
import type { User, Debate, Opinion, Tag, DebateSide, UserDebateParticipation } from '../../shared/types';

interface AppState {
  currentUser: User | null;
  setCurrentUser: (user: User | null) => void;

  debates: Debate[];
  setDebates: (debates: Debate[]) => void;
  addDebate: (debate: Debate) => void;
  updateDebate: (debate: Debate) => void;

  currentDebate: Debate | null;
  setCurrentDebate: (debate: Debate | null) => void;

  opinions: Opinion[];
  setOpinions: (opinions: Opinion[]) => void;
  addOpinion: (opinion: Opinion) => void;
  updateOpinion: (opinionId: number, updates: Partial<Opinion>) => void;

  tags: Tag[];
  setTags: (tags: Tag[]) => void;

  followingTags: Tag[];
  setFollowingTags: (tags: Tag[]) => void;
  toggleTagFollow: (tag: Tag) => void;

  userParticipation: Record<number, UserDebateParticipation>;
  setUserParticipation: (debateId: number, participation: UserDebateParticipation) => void;

  likedOpinions: Set<number>;
  setLiked: (opinionId: number, liked: boolean) => void;

  selectedSide: DebateSide | null;
  setSelectedSide: (side: DebateSide | null) => void;

  replyToOpinion: Opinion | null;
  setReplyToOpinion: (opinion: Opinion | null) => void;

  searchKeyword: string;
  setSearchKeyword: (keyword: string) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: {
    id: 1,
    name: '思辨者小明',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    email: 'xiaoming@example.com',
    createdAt: new Date().toISOString(),
  },
  setCurrentUser: (user) => set({ currentUser: user }),

  debates: [],
  setDebates: (debates) => set({ debates }),
  addDebate: (debate) => set((state) => ({ debates: [debate, ...state.debates] })),
  updateDebate: (debate) =>
    set((state) => ({
      debates: state.debates.map((d) => (d.id === debate.id ? debate : d)),
      currentDebate: state.currentDebate?.id === debate.id ? debate : state.currentDebate,
    })),

  currentDebate: null,
  setCurrentDebate: (debate) => set({ currentDebate: debate }),

  opinions: [],
  setOpinions: (opinions) => set({ opinions }),
  addOpinion: (opinion) => {
    const updateOpinionTree = (opinions: Opinion[]): Opinion[] => {
      if (!opinion.parentId) {
        return [opinion, ...opinions];
      }
      return opinions.map((o) => {
        if (o.id === opinion.parentId) {
          return { ...o, children: [opinion, ...o.children] };
        }
        if (o.children.length > 0) {
          return { ...o, children: updateOpinionTree(o.children) };
        }
        return o;
      });
    };
    set((state) => ({ opinions: updateOpinionTree(state.opinions) }));
  },
  updateOpinion: (opinionId, updates) => {
    const updateTree = (opinions: Opinion[]): Opinion[] =>
      opinions.map((o) => {
        if (o.id === opinionId) {
          return { ...o, ...updates };
        }
        if (o.children.length > 0) {
          return { ...o, children: updateTree(o.children) };
        }
        return o;
      });
    set((state) => ({ opinions: updateTree(state.opinions) }));
  },

  tags: [],
  setTags: (tags) => set({ tags }),

  followingTags: [],
  setFollowingTags: (tags) => set({ followingTags: tags }),
  toggleTagFollow: (tag) => {
    const isFollowing = get().followingTags.some((t) => t.id === tag.id);
    if (isFollowing) {
      set((state) => ({
        followingTags: state.followingTags.filter((t) => t.id !== tag.id),
      }));
    } else {
      set((state) => ({
        followingTags: [...state.followingTags, tag],
      }));
    }
  },

  userParticipation: {},
  setUserParticipation: (debateId, participation) =>
    set((state) => ({
      userParticipation: { ...state.userParticipation, [debateId]: participation },
    })),

  likedOpinions: new Set(),
  setLiked: (opinionId, liked) => {
    set((state) => {
      const newLiked = new Set(state.likedOpinions);
      if (liked) {
        newLiked.add(opinionId);
      } else {
        newLiked.delete(opinionId);
      }
      return { likedOpinions: newLiked };
    });
  },

  selectedSide: null,
  setSelectedSide: (side) => set({ selectedSide: side }),

  replyToOpinion: null,
  setReplyToOpinion: (opinion) => set({ replyToOpinion: opinion }),

  searchKeyword: '',
  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
}));
