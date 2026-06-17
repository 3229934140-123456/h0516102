import React, { useEffect, useState } from 'react';
import { Send, Clock, Hash, AlertCircle, Check, Loader2, ArrowLeft } from 'lucide-react';
import type { Tag, CreateDebateRequest } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi, tagApi } from '@/api/client';
import { Layout } from '@/components/Layout';
import { TagChip } from '@/components/TagChip';
import { useNavigate } from 'react-router-dom';

interface CreateDebatePageProps {}

interface FormErrors {
  title?: string;
  proPosition?: string;
  conPosition?: string;
  tagIds?: string;
  duration?: string;
}

const DURATION_OPTIONS = [
  { value: 30, label: '30分钟' },
  { value: 60, label: '1小时' },
  { value: 120, label: '2小时' },
  { value: 360, label: '6小时' },
  { value: 720, label: '12小时' },
  { value: 1440, label: '24小时' },
  { value: 4320, label: '3天' },
];

export const CreateDebatePage: React.FC<CreateDebatePageProps> = () => {
  const navigate = useNavigate();
  const { currentUser, tags, setTags, addDebate } = useAppStore();

  const [title, setTitle] = useState('');
  const [proPosition, setProPosition] = useState('');
  const [conPosition, setConPosition] = useState('');
  const [selectedTagIds, setSelectedTagIds] = useState<number[]>([]);
  const [duration, setDuration] = useState<number>(120);
  const [errors, setErrors] = useState<FormErrors>({});
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [tagSearchKeyword, setTagSearchKeyword] = useState('');

  useEffect(() => {
    const fetchTags = async () => {
      try {
        setIsLoading(true);
        const res = await tagApi.getAllTags();
        if (res.data.success) {
          setTags(res.data.data || []);
        }
      } catch (err) {
        console.error('Failed to fetch tags:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTags();
  }, [setTags]);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!title.trim()) {
      newErrors.title = '请输入辩题标题';
    } else if (title.length < 5) {
      newErrors.title = '辩题标题至少需要5个字符';
    } else if (title.length > 100) {
      newErrors.title = '辩题标题不能超过100个字符';
    }

    if (!proPosition.trim()) {
      newErrors.proPosition = '请输入正方立场描述';
    } else if (proPosition.length < 10) {
      newErrors.proPosition = '正方立场描述至少需要10个字符';
    } else if (proPosition.length > 200) {
      newErrors.proPosition = '正方立场描述不能超过200个字符';
    }

    if (!conPosition.trim()) {
      newErrors.conPosition = '请输入反方立场描述';
    } else if (conPosition.length < 10) {
      newErrors.conPosition = '反方立场描述至少需要10个字符';
    } else if (conPosition.length > 200) {
      newErrors.conPosition = '反方立场描述不能超过200个字符';
    }

    if (selectedTagIds.length === 0) {
      newErrors.tagIds = '请至少选择一个标签';
    } else if (selectedTagIds.length > 5) {
      newErrors.tagIds = '最多只能选择5个标签';
    }

    if (!duration) {
      newErrors.duration = '请选择辩论时长';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleTagToggle = (tagId: number) => {
    setSelectedTagIds((prev) => {
      if (prev.includes(tagId)) {
        return prev.filter((id) => id !== tagId);
      }
      if (prev.length >= 5) {
        return prev;
      }
      return [...prev, tagId];
    });
    setErrors((prev) => ({ ...prev, tagIds: undefined }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentUser) {
      navigate('/login');
      return;
    }

    if (!validateForm()) {
      return;
    }

    try {
      setIsSubmitting(true);

      const requestData: CreateDebateRequest = {
        title: title.trim(),
        proPosition: proPosition.trim(),
        conPosition: conPosition.trim(),
        tagIds: selectedTagIds,
        duration,
        creatorId: currentUser.id,
      };

      const res = await debateApi.createDebate(requestData);

      if (res.data.success && res.data.data) {
        const newDebate = res.data.data;
        addDebate(newDebate);
        navigate(`/debate/${newDebate.id}`);
      }
    } catch (err) {
      console.error('Failed to create debate:', err);
      setErrors((prev) => ({
        ...prev,
        title: '创建辩论失败，请稍后重试',
      }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredTags = tags.filter((tag: Tag) =>
    tag.name.toLowerCase().includes(tagSearchKeyword.toLowerCase())
  );

  if (!currentUser) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <p className="text-primary-600 mb-4">请先登录后发起辩论</p>
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              去登录
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto animate-fade-in">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-primary-600 hover:text-primary-900 mb-6 transition-colors"
        >
          <ArrowLeft className="w-5 h-5" />
          <span>返回</span>
        </button>

        <div className="bg-white rounded-2xl shadow-card overflow-hidden">
          <div className="bg-gradient-to-r from-primary-900 to-primary-800 p-8 text-center">
            <h1 className="font-display text-3xl font-bold text-white mb-2">发起新辩论</h1>
            <p className="text-primary-300">提出一个有价值的辩题，让思想碰撞出火花</p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 space-y-8">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-primary-900 mb-2">
                  辩题标题 <span className="text-pro">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => {
                    setTitle(e.target.value);
                    setErrors((prev) => ({ ...prev, title: undefined }));
                  }}
                  placeholder="例如：人工智能是否会取代人类工作？"
                  maxLength={100}
                  className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all ${
                    errors.title ? 'border-pro' : 'border-primary-200'
                  }`}
                />
                <div className="flex justify-between mt-1">
                  {errors.title && (
                    <p className="text-sm text-pro flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.title}
                    </p>
                  )}
                  <span className={`text-sm ml-auto ${title.length > 90 ? 'text-pro' : 'text-primary-400'}`}>
                    {title.length}/100
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-primary-900 mb-2">
                    正方立场 <span className="text-pro">*</span>
                  </label>
                  <div className="bg-pro-50 rounded-lg p-4 border-l-4 border-pro">
                    <textarea
                      value={proPosition}
                      onChange={(e) => {
                        setProPosition(e.target.value);
                        setErrors((prev) => ({ ...prev, proPosition: undefined }));
                      }}
                      placeholder="描述正方的核心立场..."
                      maxLength={200}
                      rows={4}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all resize-none bg-white ${
                        errors.proPosition ? 'border-pro' : 'border-primary-200'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    {errors.proPosition && (
                      <p className="text-sm text-pro flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {errors.proPosition}
                      </p>
                    )}
                    <span className={`text-sm ml-auto ${proPosition.length > 180 ? 'text-pro' : 'text-primary-400'}`}>
                      {proPosition.length}/200
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-primary-900 mb-2">
                    反方立场 <span className="text-con">*</span>
                  </label>
                  <div className="bg-con-50 rounded-lg p-4 border-l-4 border-con">
                    <textarea
                      value={conPosition}
                      onChange={(e) => {
                        setConPosition(e.target.value);
                        setErrors((prev) => ({ ...prev, conPosition: undefined }));
                      }}
                      placeholder="描述反方的核心立场..."
                      maxLength={200}
                      rows={4}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all resize-none bg-white ${
                        errors.conPosition ? 'border-con' : 'border-primary-200'
                      }`}
                    />
                  </div>
                  <div className="flex justify-between mt-1">
                    {errors.conPosition && (
                      <p className="text-sm text-con flex items-center gap-1">
                        <AlertCircle className="w-4 h-4" />
                        {errors.conPosition}
                      </p>
                    )}
                    <span className={`text-sm ml-auto ${conPosition.length > 180 ? 'text-con' : 'text-primary-400'}`}>
                      {conPosition.length}/200
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-900 mb-2">
                  <Hash className="w-4 h-4 inline mr-1" />
                  选择标签 <span className="text-primary-500">（至少1个，最多5个）</span>
                  <span className="text-pro">*</span>
                </label>
                <input
                  type="text"
                  value={tagSearchKeyword}
                  onChange={(e) => setTagSearchKeyword(e.target.value)}
                  placeholder="搜索标签..."
                  className="w-full px-4 py-2 border border-primary-200 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
                />
                {errors.tagIds && (
                  <p className="text-sm text-pro flex items-center gap-1 mb-2">
                    <AlertCircle className="w-4 h-4" />
                    {errors.tagIds}
                  </p>
                )}
                {isLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <Loader2 className="w-6 h-6 text-gold animate-spin" />
                  </div>
                ) : (
                  <div className="bg-primary-50 rounded-lg p-4 max-h-48 overflow-y-auto">
                    <div className="flex flex-wrap gap-2">
                      {filteredTags.length === 0 ? (
                        <p className="text-primary-500">没有找到匹配的标签</p>
                      ) : (
                        filteredTags.map((tag: Tag) => {
                          const isSelected = selectedTagIds.includes(tag.id);
                          return (
                            <button
                              key={tag.id}
                              type="button"
                              onClick={() => handleTagToggle(tag.id)}
                              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                                isSelected
                                  ? 'bg-gold text-primary-900 shadow-md'
                                  : 'bg-white border border-primary-200 text-primary-700 hover:border-gold hover:text-gold'
                              }`}
                            >
                              {isSelected && <Check className="w-4 h-4" />}
                              <Hash className="w-3 h-3" />
                              {tag.name}
                            </button>
                          );
                        })
                      )}
                    </div>
                  </div>
                )}
                {selectedTagIds.length > 0 && (
                  <div className="mt-3">
                    <p className="text-sm text-primary-600 mb-2">已选择的标签：</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedTagIds.map((id) => {
                        const tag = tags.find((t: Tag) => t.id === id);
                        return tag ? (
                          <TagChip key={id} tag={tag} showFollow={false} showCount={false} />
                        ) : null;
                      })}
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-primary-900 mb-2">
                  <Clock className="w-4 h-4 inline mr-1" />
                  辩论时长 <span className="text-pro">*</span>
                </label>
                {errors.duration && (
                  <p className="text-sm text-pro flex items-center gap-1 mb-2">
                    <AlertCircle className="w-4 h-4" />
                    {errors.duration}
                  </p>
                )}
                <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
                  {DURATION_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => {
                        setDuration(option.value);
                        setErrors((prev) => ({ ...prev, duration: undefined }));
                      }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                        duration === option.value
                          ? 'bg-gold text-primary-900 shadow-md'
                          : 'bg-primary-50 text-primary-700 hover:bg-primary-100'
                      }`}
                    >
                      {option.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="border-t border-primary-200 pt-6">
              <div className="bg-primary-50 rounded-lg p-4 mb-6">
                <h4 className="font-semibold text-primary-900 mb-2">辩论预览</h4>
                <div className="space-y-3">
                  <h3 className="font-display text-xl font-bold text-primary-900">
                    {title || '辩题标题预览'}
                  </h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-pro-50 p-3 rounded-lg border-l-4 border-pro">
                      <p className="text-xs text-pro font-semibold mb-1">正方</p>
                      <p className="text-sm text-primary-700">
                        {proPosition || '正方立场描述预览'}
                      </p>
                    </div>
                    <div className="bg-con-50 p-3 rounded-lg border-l-4 border-con">
                      <p className="text-xs text-con font-semibold mb-1">反方</p>
                      <p className="text-sm text-primary-700">
                        {conPosition || '反方立场描述预览'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 px-6 py-4 bg-gold text-primary-900 font-bold text-lg rounded-xl hover:bg-gold-400 disabled:bg-primary-300 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    创建中...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    发起辩论
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default CreateDebatePage;
