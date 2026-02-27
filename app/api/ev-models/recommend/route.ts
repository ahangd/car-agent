import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/src/db';
import { evModels } from '@/src/db/schema';
import { and, gte, lte, eq, sql, or } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { preferences } = body;

    // 构建查询条件
    const conditions = [];

    // 价格范围
    if (preferences.budget) {
      const budgetMap: Record<string, [number, number]> = {
        '10万以下': [0, 100000],
        '10-20万': [100000, 200000],
        '20-30万': [200000, 300000],
        '30-50万': [300000, 500000],
        '50万以上': [500000, 10000000],
      };
      
      const [min, max] = budgetMap[preferences.budget] || [0, 10000000];
      conditions.push(
        and(
          gte(evModels.priceMin, min.toString()),
          lte(evModels.priceMax, max.toString())
        )
      );
    }

    // 车身类型
    if (preferences.bodyType && preferences.bodyType !== '不限') {
      conditions.push(eq(evModels.bodyType, preferences.bodyType));
    }

    // 续航里程
    if (preferences.range) {
      const rangeMap: Record<string, number> = {
        '300公里以下': 0,
        '300-500公里': 300,
        '500-700公里': 500,
        '700公里以上': 700,
      };
      
      const minRange = rangeMap[preferences.range];
      if (minRange !== undefined) {
        conditions.push(gte(evModels.rangeKm, minRange));
      }
    }

    // 动力类型
    if (preferences.powerType && preferences.powerType !== '不限') {
      conditions.push(eq(evModels.powerType, preferences.powerType));
    }

    // 执行查询
    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    
    const models = await db
      .select({
        id: evModels.id,
        brand: evModels.brand,
        model: evModels.model,
        variant: evModels.variant,
        bodyType: evModels.bodyType,
        priceMin: evModels.priceMin,
        priceMax: evModels.priceMax,
        rangeKm: evModels.rangeKm,
        batteryCapacityKwh: evModels.batteryCapacityKwh,
        powerType: evModels.powerType,
        autonomousLevel: evModels.autonomousLevel,
        driverAssistFeatures: evModels.driverAssistFeatures,
        image: evModels.image,
        marketPosition: evModels.marketPosition,
        releaseDate: evModels.releaseDate,
      })
      .from(evModels)
      .where(whereClause)
      .orderBy(evModels.rangeKm) // 按续航排序，续航长的优先
      .limit(10);

    return NextResponse.json({
      success: true,
      data: models,
      count: models.length,
      preferences: preferences, // 返回用户偏好，方便前端使用
    });
  } catch (error) {
    console.error('Error recommending EV models:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to recommend EV models' },
      { status: 500 }
    );
  }
}
