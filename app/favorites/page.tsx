'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Car, Zap } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';

interface EvModel {
  id: string;
  brand: string;
  model: string;
  variant?: string;
  bodyType: string;
  priceMin?: string;
  priceMax?: string;
  image?: string;
}

interface FavoriteRow {
  id: string;
  created_at: string;
  ev_models: EvModel | null;
}

export default function FavoritesPage() {
  const supabase = createClient();
  const router = useRouter();

  const [favorites, setFavorites] = useState<FavoriteRow[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAuthed, setIsAuthed] = useState<boolean | null>(null);

  const formatPrice = (min?: string, max?: string) => {
    if (!min && !max) return '价格待定';
    if (min && max) {
      const minNum = parseFloat(min) / 10000;
      const maxNum = parseFloat(max) / 10000;
      return `¥${minNum.toFixed(2)}万 - ¥${maxNum.toFixed(2)}万`;
    }
    if (min) return `¥${(parseFloat(min) / 10000).toFixed(2)}万起`;
    if (max) return `¥${(parseFloat(max) / 10000).toFixed(2)}万内`;
    return '价格待定';
  };

  useEffect(() => {
    const loadFavorites = async () => {
      try {
        setLoading(true);
        setError(null);

        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          setIsAuthed(false);
          setFavorites(null);
          return;
        }

        setIsAuthed(true);

        const { data, error } = await supabase
          .from('favorites')
          // 依赖于 favorites.ev_model_id → ev_models.id 的外键关系
          .select('id, created_at, ev_models:ev_models(*)')
          .order('created_at', { ascending: false });

        if (error) {
          console.error('加载收藏失败:', error);
          setError('加载收藏失败，请稍后重试。');
          return;
        }

        setFavorites((data as FavoriteRow[]) || []);
      } catch (err) {
        console.error('加载收藏异常:', err);
        setError('加载收藏失败，请稍后重试。');
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();
  }, [supabase]);

  if (loading && isAuthed === null) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-500" />
          <p className="text-white mt-4">加载中...</p>
        </div>
      </div>
    );
  }

  if (isAuthed === false) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center space-y-4">
          <h1 className="text-2xl font-semibold text-white">请先登录后查看收藏</h1>
          <p className="text-gray-400 text-sm">
            登录后，您可以在这里查看和管理自己收藏的车型。
          </p>
          <Button
            className="bg-green-600 hover:bg-green-700"
            onClick={() => router.push('/')}
          >
            返回首页
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="absolute inset-0 bg-gradient-to-br from-green-900/10 via-black to-blue-900/10" />

      <div className="relative z-10 container mx-auto px-4 py-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-10">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-green-500/30 bg-green-500/10 text-green-300 text-sm mb-3">
              <Zap className="w-4 h-4" />
              我的收藏
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold">
              已收藏的新能源汽车
            </h1>
            <p className="text-gray-400 text-sm mt-2">
              这里会展示您收藏的车型，方便随时对比与回看。
            </p>
          </div>

          <Button
            variant="outline"
            className="border-gray-600 text-white hover:bg-gray-800"
            onClick={() => router.push('/')}
          >
            返回首页
          </Button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-10 w-10 border-b-2 border-green-500" />
              <p className="text-gray-300 mt-4">加载收藏中...</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center text-red-400">
              <p>{error}</p>
              <Button
                className="mt-4 bg-green-600 hover:bg-green-700"
                onClick={() => router.refresh()}
              >
                重试
              </Button>
            </div>
          </div>
        ) : !favorites || favorites.length === 0 ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center text-gray-300">
              <Car className="mx-auto w-16 h-16 text-gray-600 mb-4" />
              <p className="text-lg mb-2">还没有收藏任何车型</p>
              <p className="text-sm text-gray-400 mb-4">
                在车型列表或详情页点击心形图标即可收藏喜欢的车。
              </p>
              <Button
                className="bg-green-600 hover:bg-green-700"
                onClick={() => router.push('/')}
              >
                去发现理想座驾
              </Button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {favorites.map((fav) => {
              const car = fav.ev_models;
              if (!car) {
                return null;
              }

              return (
                <button
                  key={fav.id}
                  type="button"
                  onClick={() => router.push(`/ev/${car.id}`)}
                  className="text-left"
                >
                  <Card className="group bg-gray-900/60 border-gray-800 hover:border-green-500/50 transition-all duration-300 overflow-hidden cursor-pointer hover:scale-105">
                    <div className="aspect-video bg-gradient-to-br from-gray-800 to-gray-900 relative overflow-hidden">
                      {car.image ? (
                        <img
                          src={car.image}
                          alt={`${car.brand} ${car.model}`}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Car className="w-16 h-16 text-gray-600" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    </div>

                    <div className="p-4">
                      <div className="mb-2">
                        <h3 className="text-lg font-semibold text-white group-hover:text-green-400 transition-colors">
                          {car.brand} {car.model}
                        </h3>
                        {car.variant && (
                          <p className="text-sm text-gray-400">{car.variant}</p>
                        )}
                      </div>

                      <div className="flex items-center justify-between mb-3">
                        <span className="px-2 py-1 bg-blue-500/20 text-blue-300 text-xs rounded-full">
                          {car.bodyType}
                        </span>
                      </div>

                      <div className="text-green-400 font-semibold">
                        {formatPrice(car.priceMin, car.priceMax)}
                      </div>

                      <div className="mt-2 text-xs text-gray-500">
                        收藏于 {new Date(fav.created_at).toLocaleString('zh-CN')}
                      </div>
                    </div>
                  </Card>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

