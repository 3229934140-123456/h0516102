import React, { useState } from 'react';
import { Menu, X, Home, Flame, Clock, TrendingUp, User } from 'lucide-react';
import type { Tag, User as UserType } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { tagApi } from '@/api/client';
import { Navbar } from '@/components/Navbar';
import { TagChip } from '@/components/TagChip';

interface LayoutProps {
  children: React.ReactNode;
}

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { currentUser, followingTags, tags, setTags, setFollowingTags } = useAppStore();

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        const [tagsRes, followingRes] = await Promise.all([
          tagApi.getPopularTags(10),
          currentUser ? tagApi.getAllTags() : null,
        ]);
        if (tagsRes.data.success) {
          setTags(tagsRes.data.data || []);
        }
        if (followingRes?.data.success && currentUser) {
          setFollowingTags(followingRes.data.data || []);
        }
      } catch (error) {
        console.error('Failed to fetch tags:', error);
      }
    };
    fetchData();
  }, [currentUser, setTags, setFollowingTags]);

  const navItems = [
    { icon: Home, label: '首页', path: '/' },
    { icon: Flame, label: '热门辩论', path: '/hot' },
    { icon: TrendingUp, label: '即将结束', path: '/ending' },
    { icon: Clock, label: '我的参与', path: '/my' },
    { icon: User, label: '个人中心', path: '/profile' },
  ];

  return (
    <div className="min-h-screen bg-primary-50 font-body">
      <Navbar />
      
      <div className="flex">
        <aside
          className={`fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-primary-200 transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:h-auto ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          style={{ top: '64px' }}
        >
          <div className="h-full overflow-y-auto p-4">
            <div className="mb-6">
              <h3 className="font-display text-lg font-bold text-primary-900 mb-3">导航</h3>
              <nav className="space-y-1">
                {navItems.map((item) => (
                  <a
                    key={item.path}
                    href={item.path}
                    className="flex items-center px-3 py-2 text-primary-700 rounded-lg hover:bg-primary-100 transition-colors"
                  >
                    <item.icon className="w-5 h-5 mr-3" />
                    <span>{item.label}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="mb-6">
              <h3 className="font-display text-lg font-bold text-primary-900 mb-3">关注标签</h3>
              <div className="flex flex-wrap gap-2">
                {followingTags.length > 0 ? (
                  followingTags.slice(0, 6).map((tag: Tag) => (
                    <TagChip key={tag.id} tag={tag} showFollow={false} />
                  ))
                ) : (
                  <p className="text-sm text-primary-500">还没有关注任何标签</p>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-display text-lg font-bold text-primary-900 mb-3">热门标签</h3>
              <div className="flex flex-wrap gap-2">
                {tags.slice(0, 8).map((tag: Tag) => (
                  <TagChip key={tag.id} tag={tag} />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        <main className="flex-1 min-w-0">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden fixed top-20 left-4 z-50 p-2 bg-white rounded-lg shadow-md"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="p-4 lg:p-6" style={{ paddingTop: '80px' }}>
            {children}
          </div>
        </main>
      </div>

      <footer className="bg-primary-900 text-white py-8">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div>
              <h3 className="font-display text-xl font-bold mb-4">思辨平台</h3>
              <p className="text-primary-300 text-sm">
                在这里，每一个观点都值得被倾听，每一次辩论都能碰撞出智慧的火花。
              </p>
            </div>
            <div>
              <h4 className="font-bold mb-3">快速链接</h4>
              <ul className="space-y-2 text-primary-300 text-sm">
                <li><a href="/about" className="hover:text-gold transition-colors">关于我们</a></li>
                <li><a href="/rules" className="hover:text-gold transition-colors">辩论规则</a></li>
                <li><a href="/help" className="hover:text-gold transition-colors">帮助中心</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">联系我们</h4>
              <p className="text-primary-300 text-sm">
                邮箱：contact@debate.com<br />
                电话：400-123-4567
              </p>
            </div>
          </div>
          <div className="border-t border-primary-700 mt-8 pt-6 text-center text-primary-400 text-sm">
            © 2026 思辨平台. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
