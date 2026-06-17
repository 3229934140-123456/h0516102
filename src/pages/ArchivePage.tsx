import React, { useEffect, useState } from 'react';
import {
  Search,
  Filter,
  Calendar,
  Trophy,
  Star,
  ChevronDown,
  Loader2,
  AlertCircle,
  X,
} from 'lucide-react';
import type { Debate, Tag, Opinion } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi, tagApi, opinionApi } from '@/api/client';
import { formatDate, formatNumber, getSideName, getSideColor } from '@/utils/format';
import { Layout } from '@/components/Layout';
import { TagChip } from '@/components/TagChip';
import Empty from '@/components/Empty';
import { useNavigate, useSearchParams } from 'react-router-dom';

interface ArchivePageProps {}

interface TimeRangeOption {
  value: string;
  label: string;
  getStartDate: () => Date;
}

interface DebateWithHighlights extends Debate {
  highlights?: Opinion[];
}

const TIME_RANGES: TimeRangeOption[] = [
  { value: 'all', label: '全部时间', getStartDate: () => new Date(0) },
  { value: 'week', label: '最近一周', getStartDate: () => new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
  { value: 'month', label: '最近一月', getStartDate: () => new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) },
  { value: '3months', label: '最近三月', getStartDate: () => new Date(Date.now() - 90 * 24 * 60 * 60 * 1000) },
  { value: 'year', label: '最近一年', getStartDate: () => new Date(Date.now() - 365 * 24 * 60 * 60 * 1000) },
];

export const ArchivePage: React.FC<ArchivePageProps> = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { tags, setTags } = useAppStore();

  const [debates, setDebates] = useState<DebateWithHighlights[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [selectedTagId, setSelectedTagId] = useState<number | null>(
    searchParams.get('tagId') ? parseInt(searchParams.get('tagId')!, 10) : null
  );
  const [timeRange, setTimeRange] = useState('all');
  const [showTagFilter, setShowTagFilter] = useState(false);
  const [showTimeFilter, setShowTimeFilter] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const [tagsRes, debatesRes] = await Promise.all([
          tagApi.getAllTags(),
          debateApi.getDebates({ status: 'ended', pageSize: 50 }),
        ]);

        if (tagsRes.data.success) {
          setTags(tagsRes.data.data || []);
        }

        let filteredDebates: DebateWithHighlights[] = debatesRes.data.data?.debates || [];

        if (keyword.trim()) {
          filteredDebates = filteredDebates.filter(
            (d) =>
              d.title.toLowerCase().includes(keyword.toLowerCase()) ||
              d.proPosition.toLowerCase().includes(keyword.toLowerCase()) ||
              d.conPosition.toLowerCase().includes(keyword.toLowerCase())
          );
        }

        if (selectedTagId) {
          filteredDebates = filteredDebates.filter((d) =>
            d.tags.some((t) => t.id === selectedTagId)
          );
        }

        if (timeRange !== 'all') {
          const rangeOption = TIME_RANGES.find((r) => r.value === timeRange);
          if (rangeOption) {
            const startDate = rangeOption.getStartDate();
            filteredDebates = filteredDebates.filter(
              (d) => new Date(d.endTime) >= startDate
            );
          }
        }

        filteredDebates.sort(
          (a, b) => new Date(b.endTime).getTime() - new Date(a.endTime).getTime()
        );

        const debatesWithHighlights = await Promise.all(
          filteredDebates.slice(0, 20).map(async (debate) => {
            try {
              const highlightsRes = await opinionApi.getHighlights(debate.id);
              if (highlightsRes.data.success) {
                return { ...debate, highlights: highlightsRes.data.data || [] };
              }
              return debate;
            } catch {
              return debate;
            }
          })
        );

        setDebates(debatesWithHighlights);
      } catch (err) {
        console.error('Failed to fetch archive data:', err);
        setError('加载归档数据失败，请稍后重试');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [keyword, selectedTagId, timeRange, setTags]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params: Record<string, string> = {};
    if (keyword) params.keyword = keyword;
    if (selectedTagId) params.tagId = selectedTagId.toString();
    setSearchParams(params);
  };

  const handleTagSelect = (tagId: number | null) => {
    setSelectedTagId(tagId);
    setShowTagFilter(false);
  };

  const handleTimeRangeSelect = (value: string) => {
    setTimeRange(value);
    setShowTimeFilter(false);
  };

  const handleDebateClick = (debate: Debate) => {
    navigate(`/debate/${debate.id}`);
  };

  const clearFilters = () => {
    setKeyword('');
    setSelectedTagId(null);
    setTimeRange('all');
    setSearchParams({});
  };

  const hasFilters = keyword || selectedTagId || timeRange !== 'all';
  const selectedTag = tags.find((t: Tag) => t.id === selectedTagId);
  const selectedTimeRange = TIME_RANGES.find((r) => r.value === timeRange);

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-12 h-12 text-gold animate-spin" />
            <p className="text-primary-600 font-medium">加载中...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="flex flex-col items-center gap-4 text-center">
            <AlertCircle className="w-12 h-12 text-pro" />
            <p className="text-primary-700 font-medium">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              重新加载
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-fade-in">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-bold text-primary-900">历史归档</h1>
            <p className="text-primary-600 mt-1">探索已结束的精彩辩论</p>
          </div>
          <button
            onClick={() => navigate('/create')}
            className="px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors whitespace-nowrap"
          >
            发起新辩论
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-card p-4 space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-primary-400" />
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="搜索辩题、立场描述..."
                className="w-full pl-10 pr-4 py-2.5 border border-primary-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
              />
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowTagFilter(!showTagFilter);
                  setShowTimeFilter(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg transition-all ${
                  selectedTagId
                    ? 'border-gold bg-gold-50 text-gold'
                    : 'border-primary-200 text-primary-700 hover:border-primary-300'
                }`}
              >
                <Filter className="w-4 h-4" />
                {selectedTag ? selectedTag.name : '标签筛选'}
                <ChevronDown className={`w-4 h-4 transition-transform ${showTagFilter ? 'rotate-180' : ''}`} />
              </button>

              {showTagFilter && (
                <div className="absolute top-full left-0 mt-2 w-64 bg-white rounded-lg shadow-xl border border-primary-200 z-50 max-h-80 overflow-y-auto">
                  <div className="p-2">
                    <button
                      onClick={() => handleTagSelect(null)}
                      className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                        selectedTagId === null
                          ? 'bg-gold-100 text-gold font-medium'
                          : 'hover:bg-primary-50'
                      }`}
                    >
                      全部标签
                    </button>
                    {tags.map((tag: Tag) => (
                      <button
                        key={tag.id}
                        onClick={() => handleTagSelect(tag.id)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                          selectedTagId === tag.id
                            ? 'bg-gold-100 text-gold font-medium'
                            : 'hover:bg-primary-50'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span
                            className="w-2 h-2 rounded-full"
                            style={{ backgroundColor: tag.color }}
                          />
                          {tag.name}
                          <span className="text-xs text-primary-400 ml-auto">
                            ({formatNumber(tag.debateCount)})
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setShowTimeFilter(!showTimeFilter);
                  setShowTagFilter(false);
                }}
                className={`flex items-center gap-2 px-4 py-2.5 border rounded-lg transition-all ${
                  timeRange !== 'all'
                    ? 'border-gold bg-gold-50 text-gold'
                    : 'border-primary-200 text-primary-700 hover:border-primary-300'
                }`}
              >
                <Calendar className="w-4 h-4" />
                {selectedTimeRange?.label || '时间范围'}
                <ChevronDown className={`w-4 h-4 transition-transform ${showTimeFilter ? 'rotate-180' : ''}`} />
              </button>

              {showTimeFilter && (
                <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-lg shadow-xl border border-primary-200 z-50">
                  <div className="p-2">
                    {TIME_RANGES.map((range) => (
                      <button
                        key={range.value}
                        onClick={() => handleTimeRangeSelect(range.value)}
                        className={`w-full text-left px-3 py-2 rounded-lg transition-colors ${
                          timeRange === range.value
                            ? 'bg-gold-100 text-gold font-medium'
                            : 'hover:bg-primary-50'
                        }`}
                      >
                        {range.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="px-6 py-2.5 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
            >
              搜索
            </button>
          </form>

          {hasFilters && (
            <div className="flex items-center gap-2 pt-2 border-t border-primary-100">
              <span className="text-sm text-primary-500">已选筛选：</span>
              {keyword && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                  关键词: {keyword}
                  <button onClick={() => setKeyword('')} className="hover:text-pro">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {selectedTag && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                  标签: {selectedTag.name}
                  <button onClick={() => handleTagSelect(null)} className="hover:text-pro">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              {timeRange !== 'all' && (
                <span className="inline-flex items-center gap-1 px-2 py-1 bg-primary-100 text-primary-700 text-sm rounded-full">
                  时间: {selectedTimeRange?.label}
                  <button onClick={() => handleTimeRangeSelect('all')} className="hover:text-pro">
                    <X className="w-3 h-3" />
                  </button>
                </span>
              )}
              <button
                onClick={clearFilters}
                className="text-sm text-primary-500 hover:text-pro ml-auto"
              >
                清除全部
              </button>
            </div>
          )}
        </div>

        <div className="text-sm text-primary-500">
          共找到 {debates.length} 场辩论
        </div>

        {debates.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center">
            <Empty />
            <p className="text-primary-600 font-medium mt-4">暂无符合条件的辩论</p>
            <p className="text-primary-500 text-sm mt-2">尝试调整筛选条件或清除筛选</p>
            {hasFilters && (
              <button
                onClick={clearFilters}
                className="mt-4 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
              >
                清除筛选
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            {debates.map((debate) => {
              const winnerColor = debate.winner ? getSideColor(debate.winner) : '#D4AF37';
              const winnerName = debate.winner ? getSideName(debate.winner) : '平局';

              return (
                <div
                  key={debate.id}
                  className="bg-white rounded-xl shadow-card hover:shadow-card-hover transition-all duration-300 overflow-hidden cursor-pointer"
                  onClick={() => handleDebateClick(debate)}
                >
                  <div className="p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          {debate.winner && (
                            <div
                              className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-white"
                              style={{ backgroundColor: winnerColor }}
                            >
                              <Trophy className="w-3 h-3" />
                              {winnerName}获胜
                            </div>
                          )}
                          <span className="text-sm text-primary-500">
                            结束于 {formatDate(debate.endTime)}
                          </span>
                        </div>
                        <h3 className="font-display text-xl font-bold text-primary-900 hover:text-gold transition-colors">
                          {debate.title}
                        </h3>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div className="bg-pro-50 p-4 rounded-lg border-l-4 border-pro">
                        <p className="text-xs text-pro font-semibold mb-1">正方立场</p>
                        <p className="text-sm text-primary-800 line-clamp-2">{debate.proPosition}</p>
                        <p className="text-xs text-primary-500 mt-2">
                          {formatNumber(debate.proSupportCount)} 人支持
                        </p>
                      </div>
                      <div className="bg-con-50 p-4 rounded-lg border-l-4 border-con">
                        <p className="text-xs text-con font-semibold mb-1">反方立场</p>
                        <p className="text-sm text-primary-800 line-clamp-2">{debate.conPosition}</p>
                        <p className="text-xs text-primary-500 mt-2">
                          {formatNumber(debate.conSupportCount)} 人支持
                        </p>
                      </div>
                    </div>

                    {debate.highlights && debate.highlights.length > 0 && (
                      <div className="border-t border-primary-100 pt-4">
                        <h4 className="flex items-center gap-2 text-sm font-semibold text-primary-900 mb-3">
                          <Star className="w-4 h-4 text-gold fill-gold" />
                          优质论点摘要
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {debate.highlights.slice(0, 2).map((opinion) => {
                            const sideColor = getSideColor(opinion.side);
                            return (
                              <div
                                key={opinion.id}
                                className="bg-primary-50 p-3 rounded-lg border-l-2"
                                style={{ borderLeftColor: sideColor }}
                              >
                                <div className="flex items-center gap-2 mb-1">
                                  <img
                                    src={opinion.user.avatar}
                                    alt={opinion.user.name}
                                    className="w-5 h-5 rounded-full"
                                  />
                                  <span className="text-xs font-medium text-primary-700">
                                    {opinion.user.name}
                                  </span>
                                  <span
                                    className="text-xs px-1.5 py-0.5 rounded-full"
                                    style={{
                                      backgroundColor: `${sideColor}20`,
                                      color: sideColor,
                                    }}
                                  >
                                    {getSideName(opinion.side)}
                                  </span>
                                </div>
                                <p className="text-sm text-primary-700 line-clamp-2">
                                  {opinion.content}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between mt-4 pt-4 border-t border-primary-100">
                      <div className="flex flex-wrap gap-2">
                        {debate.tags.slice(0, 3).map((tag) => (
                          <TagChip key={tag.id} tag={tag} showFollow={false} showCount={false} />
                        ))}
                      </div>
                      <span className="text-sm text-primary-500">
                        {formatNumber(debate.proSupportCount + debate.conSupportCount)} 人参与
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ArchivePage;
