import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { merchants, merchantPolicies, policies, activityLog, categories } from '../db/schema.js';
import { eq, like, or, desc, and } from 'drizzle-orm';

export async function listMerchants(req: Request, res: Response): Promise<void> {
  try {
    const { search, status, categoryId } = req.query;
    const conditions = [];

    if (search) {
      conditions.push(
        or(
          like(merchants.businessName, `%${search}%`),
          like(merchants.contactName, `%${search}%`),
          like(merchants.email, `%${search}%`)
        )!
      );
    }
    if (status) {
      conditions.push(eq(merchants.status, status as string));
    }
    if (categoryId) {
      conditions.push(eq(merchants.categoryId, Number(categoryId)));
    }

    const result = conditions.length > 0
      ? await db.select().from(merchants).where(and(...conditions)).orderBy(desc(merchants.updatedAt))
      : await db.select().from(merchants).orderBy(desc(merchants.updatedAt));

    const allCategories = await db.select().from(categories);
    const catMap = new Map(allCategories.map(c => [c.id, c.name]));

    const enriched = result.map(m => ({
      ...m,
      categoryName: catMap.get(m.categoryId) ?? 'Unknown',
    }));

    res.json(enriched);
  } catch (error) {
    console.error('List merchants error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getMerchant(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, Number(id))).limit(1);

    if (!merchant) {
      res.status(404).json({ error: 'Merchant not found' });
      return;
    }

    const [category] = await db.select().from(categories).where(eq(categories.id, merchant.categoryId)).limit(1);

    const policyAssignments = await db
      .select()
      .from(merchantPolicies)
      .where(eq(merchantPolicies.merchantId, Number(id)));

    const allPolicies = await db.select().from(policies);
    const policyMap = new Map(allPolicies.map(p => [p.id, p]));

    const enrichedPolicies = policyAssignments.map(mp => ({
      ...mp,
      policy: policyMap.get(mp.policyId),
    }));

    res.json({
      ...merchant,
      categoryName: category?.name ?? 'Unknown',
      policyAssignments: enrichedPolicies,
    });
  } catch (error) {
    console.error('Get merchant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createMerchant(req: Request, res: Response): Promise<void> {
  try {
    const { businessName, contactName, email, phone, website, categoryId, riskLevel, notes } = req.body;

    const [result] = await db.insert(merchants).values({
      businessName,
      contactName,
      email,
      phone,
      website,
      categoryId,
      riskLevel: riskLevel || 'medium',
      notes,
      createdBy: req.user?.userId,
    }).returning();

    const industryPolicies = await db
      .select()
      .from(policies)
      .where(and(eq(policies.categoryId, categoryId), eq(policies.isArchived, false)));

    for (const policy of industryPolicies) {
      await db.insert(merchantPolicies).values({
        merchantId: result.id,
        policyId: policy.id,
      });
    }

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'created',
      entityType: 'merchant',
      entityId: result.id,
      details: `Created merchant: ${businessName}`,
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Create merchant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateMerchant(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { businessName, contactName, email, phone, website, status, riskLevel, notes } = req.body;

    const [existing] = await db.select().from(merchants).where(eq(merchants.id, Number(id))).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Merchant not found' });
      return;
    }

    const [result] = await db.update(merchants).set({
      businessName: businessName || existing.businessName,
      contactName: contactName || existing.contactName,
      email: email || existing.email,
      phone: phone ?? existing.phone,
      website: website ?? existing.website,
      status: status || existing.status,
      riskLevel: riskLevel || existing.riskLevel,
      notes: notes ?? existing.notes,
      updatedAt: new Date().toISOString(),
    }).where(eq(merchants.id, Number(id))).returning();

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'updated',
      entityType: 'merchant',
      entityId: Number(id),
      details: `Updated merchant: ${result?.businessName}`,
    });

    res.json(result);
  } catch (error) {
    console.error('Update merchant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function reviewMerchantPolicy(req: Request, res: Response): Promise<void> {
  try {
    const { id, policyId } = req.params;
    const { status, reviewNotes } = req.body;

    if (!['approved', 'rejected', 'requires_update'].includes(status)) {
      res.status(400).json({ error: 'Invalid status. Must be: approved, rejected, or requires_update' });
      return;
    }

    const [result] = await db.update(merchantPolicies).set({
      status,
      reviewNotes,
      reviewedBy: req.user?.userId,
      reviewedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }).where(
      and(
        eq(merchantPolicies.merchantId, Number(id)),
        eq(merchantPolicies.policyId, Number(policyId))
      )
    ).returning();

    if (!result) {
      res.status(404).json({ error: 'Merchant policy assignment not found' });
      return;
    }

    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, Number(id))).limit(1);
    const [policy] = await db.select().from(policies).where(eq(policies.id, Number(policyId))).limit(1);

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: status,
      entityType: 'merchant_policy',
      entityId: result.id,
      details: `${status} policy "${policy?.title}" for merchant "${merchant?.businessName}"`,
    });

    res.json(result);
  } catch (error) {
    console.error('Review merchant policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteMerchant(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { pin } = req.body;

    const ADMIN_PIN = '1234';

    if (pin !== ADMIN_PIN) {
      res.status(403).json({ error: 'Invalid PIN' });
      return;
    }

    const [merchant] = await db.select().from(merchants).where(eq(merchants.id, Number(id))).limit(1);
    if (!merchant) {
      res.status(404).json({ error: 'Merchant not found' });
      return;
    }

    // Delete associated policies
    await db.delete(merchantPolicies).where(eq(merchantPolicies.merchantId, Number(id)));

    // Delete associated activity logs
    await db.delete(activityLog).where(
      and(
        eq(activityLog.entityType, 'merchant'),
        eq(activityLog.entityId, Number(id))
      )
    );

    // Delete merchant
    await db.delete(merchants).where(eq(merchants.id, Number(id)));

    res.json({ message: 'Merchant deleted successfully' });
  } catch (error) {
    console.error('Delete merchant error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
