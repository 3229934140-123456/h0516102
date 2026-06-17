import React, { useState } from 'react';
import { Search, Plus, Bell, User, LogOut, MessageSquare } from 'lucide-react';
import type { User as UserType } from '../../shared/types';
import { useAppStore } from '@/store/useAppStore';
import { debateApi } from '@/api/client';

export const Navbar: React.FC = () => {
  const { currentUser, searchKeyword, setSearchKeyword, setCurrentUser } = useAppStore();
  const [showDropdown, setShowDropdown] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchKeyword);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchKeyword(localSearch);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    setShowDropdown(false);
  };

  return (
    <>
      <header className="fixed top-0 left-0 right-0 z-50 bg-primary-900 text-white h-16 shadow-lg">
        <div className="container mx-auto px-4 h-full flex items-center justify-between">
          <a href="/" className="flex items-center gap-2">
            <MessageSquare className="w-8 h-8 text-gold" />
            <span className="font-display text-xl font-bold hidden sm:block">思辨平台</span>
          </a>

          <form onSubmit={handleSearch} className="flex-1 max-w-xl mx-4 hidden md:block">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                placeholder="搜索辩题、标签..."
                className="w-full pl-10 pr-4 py-2 bg-primary-800 border border-primary-700 rounded-full text-white placeholder-primary-400 focus:outline-none focus:ring-2 focus:ring-gold focus:border-transparent transition-all"
              />
            </div>
          </form>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-gold text-primary-900 font-semibold rounded-full hover:bg-gold-400 transition-colors"
            >
              <Plus className="w-5 h-5" />
              <span className="hidden sm:inline">发起辩论</span>
            </button>

            <button className="relative p-2 hover:bg-primary-800 rounded-full transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-0 right-0 w-2 h-2 bg-pro rounded-full" />
            </button>

            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setShowDropdown(!showDropdown)}
                  className="flex items-center gap-2 p-1 hover:bg-primary-800 rounded-full transition-colors"
                >
                  <img
                    src={currentUser.avatar}
                    alt={currentUser.name}
                    className="w-8 h-8 rounded-full border-2 border-gold"
                  />
                </button>

                {showDropdown && (
                  <div className="absolute right-0 mt-2 w-48 bg-white text-primary-900 rounded-lg shadow-xl border border-primary-200 py-2 animate-fade-in">
                    <div className="px-4 py-3 border-b border-primary-100">
                      <p className="font-semibold">{currentUser.name}</p>
                      <p className="text-sm text-primary-500">{currentUser.email}</p>
                    </div>
                    <a
                      href="/profile"
                      className="flex items-center gap-2 px-4 py-2 hover:bg-primary-50 transition-colors"
                    >
                      <User className="w-4 h-4" />
                      个人中心
                    </a>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 px-4 py-2 hover:bg-primary-50 transition-colors w-full text-left text-pro"
                    >
                      <LogOut className="w-4 h-4" />
                      退出登录
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <a
                href="/login"
                className="px-4 py-2 bg-primary-800 hover:bg-primary-700 rounded-full transition-colors"
              >
                登录
              </a>
            )}
          </div>
        </div>
      </header>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg animate-slide-up">
            <div className="p-6 border-b border-primary-200">
              <h2 className="font-display text-2xl font-bold text-primary-900">发起新辩论</h2>
            </div>
            <div className="p-6">
              <p className="text-primary-600 mb-4">
                创建一个引人深思的辩题，邀请大家一起参与讨论。
              </p>
              <div className="flex gap-3 justify-end">
                <button
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2 border border-primary-300 text-primary-700 rounded-lg hover:bg-primary-50 transition-colors"
                >
                  取消
                </button>
                <a
                  href="/create"
                  onClick={() => setShowCreateModal(false)}
                  className="px-6 py-2 bg-gold text-primary-900 font-semibold rounded-lg hover:bg-gold-400 transition-colors"
                >
                  去创建
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
