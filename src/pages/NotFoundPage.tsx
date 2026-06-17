import React from 'react';
import { Home, Search, AlertTriangle } from 'lucide-react';
import { Layout } from '@/components/Layout';
import { useNavigate } from 'react-router-dom';

interface NotFoundPageProps {}

export const NotFoundPage: React.FC<NotFoundPageProps> = () => {
  const navigate = useNavigate();

  return (
    <Layout>
      <div className="min-h-[60vh] flex items-center justify-center animate-fade-in">
        <div className="text-center px-4">
          <div className="relative mb-8">
            <h1 className="font-display text-[120px] md:text-[180px] font-bold text-primary-200 leading-none">
              404
            </h1>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 bg-gold-100 rounded-full flex items-center justify-center">
                <AlertTriangle className="w-12 h-12 text-gold" />
              </div>
            </div>
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-bold text-primary-900 mb-4">
            页面走丢了
          </h2>

          <p className="text-primary-600 text-lg mb-8 max-w-md mx-auto">
            抱歉，您访问的页面不存在或已被移除。
            <br />
            让我们带您回到正确的轨道上。
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-2 px-8 py-3 bg-gold text-primary-900 font-semibold rounded-xl hover:bg-gold-400 transition-all shadow-lg hover:shadow-xl"
            >
              <Home className="w-5 h-5" />
              返回首页
            </button>

            <button
              onClick={() => navigate('/archive')}
              className="flex items-center gap-2 px-8 py-3 bg-white text-primary-700 font-semibold rounded-xl border-2 border-primary-200 hover:border-gold hover:text-gold transition-all"
            >
              <Search className="w-5 h-5" />
              浏览辩题
            </button>
          </div>

          <div className="mt-12 pt-8 border-t border-primary-200">
            <p className="text-primary-500 text-sm mb-4">您可能在找：</p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <a
                href="/"
                className="px-4 py-2 text-sm text-primary-600 hover:text-gold bg-primary-50 rounded-lg hover:bg-gold-50 transition-colors"
              >
                热门辩论
              </a>
              <a
                href="/create"
                className="px-4 py-2 text-sm text-primary-600 hover:text-gold bg-primary-50 rounded-lg hover:bg-gold-50 transition-colors"
              >
                发起辩论
              </a>
              <a
                href="/archive"
                className="px-4 py-2 text-sm text-primary-600 hover:text-gold bg-primary-50 rounded-lg hover:bg-gold-50 transition-colors"
              >
                历史归档
              </a>
              <a
                href="/profile"
                className="px-4 py-2 text-sm text-primary-600 hover:text-gold bg-primary-50 rounded-lg hover:bg-gold-50 transition-colors"
              >
                个人中心
              </a>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default NotFoundPage;
