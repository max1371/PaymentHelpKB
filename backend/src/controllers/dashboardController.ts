import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { merchants, policies, categories, merchantPolicies, activityLog } from '../db/schema.js';
import { count, eq, sql, desc } from 'drizzle-orm';

export async function getMetrics(req: Request, res: Response): Promise<void> {
  try {
    const [totalMerchants] = await db.select({ count: count() }).from(merchants);
    const [pendingReviews] = await db.select({ count: count() }).from(merchantPolicies).where(eq(merchantPolicies.status, 'pending'));
    const [industriesCovered] = await db.select({ count: count() }).from(categories);
    const [totalPolicies] = await db.select({ count: count() }).from(policies).where(eq(policies.isArchived, false));
    const [activeMerchants] = await db.select({ count: count() }).from(merchants).where(eq(merchants.status, 'active'));
    const [highRiskMerchants] = await db.select({ count: count() }).from(merchants).where(eq(merchants.riskLevel, 'high'));
    const [criticalRiskMerchants] = await db.select({ count: count() }).from(merchants).where(eq(merchants.riskLevel, 'critical'));
    const merchantsByCategoryResult = await db.select({
      categoryId: merchants.categoryId,
      categoryName: categories.name,
      count: count()
    })
    .from(merchants)
    .leftJoin(categories, eq(merchants.categoryId, categories.id))
    .groupBy(merchants.categoryId, categories.name);

    res.json({
      totalMerchants: totalMerchants?.count ?? 0,
      pendingReviews: pendingReviews?.count ?? 0,
      industriesCovered: industriesCovered?.count ?? 0,
      totalPolicies: totalPolicies?.count ?? 0,
      activeMerchants: activeMerchants?.count ?? 0,
      highRiskMerchants: (highRiskMerchants?.count ?? 0) + (criticalRiskMerchants?.count ?? 0),
      merchantsByCategory: merchantsByCategoryResult.map(c => ({
        name: c.categoryName,
        count: c.count
      })),
    });
  } catch (error) {
    console.error('Metrics error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getRecentActivity(req: Request, res: Response): Promise<void> {
  try {
    const activities = await db
      .select()
      .from(activityLog)
      .orderBy(desc(activityLog.createdAt))
      .limit(20);

    res.json(activities);
  } catch (error) {
    console.error('Activity error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
