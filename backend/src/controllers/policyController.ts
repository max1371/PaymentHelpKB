import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { policies, policyVersions, activityLog } from '../db/schema.js';
import { eq, and, like, desc } from 'drizzle-orm';

export async function listPolicies(req: Request, res: Response): Promise<void> {
  try {
    const { categoryId, search, archived } = req.query;
    const conditions = [];

    if (categoryId) {
      conditions.push(eq(policies.categoryId, Number(categoryId)));
    }
    if (search) {
      conditions.push(like(policies.title, `%${search}%`));
    }
    if (archived !== 'true') {
      conditions.push(eq(policies.isArchived, false));
    }

    const result = conditions.length > 0
      ? await db.select().from(policies).where(and(...conditions)).orderBy(desc(policies.updatedAt))
      : await db.select().from(policies).where(eq(policies.isArchived, false)).orderBy(desc(policies.updatedAt));

    res.json(result);
  } catch (error) {
    console.error('List policies error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getPolicy(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const [policy] = await db.select().from(policies).where(eq(policies.id, Number(id))).limit(1);

    if (!policy) {
      res.status(404).json({ error: 'Policy not found' });
      return;
    }

    res.json(policy);
  } catch (error) {
    console.error('Get policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createPolicy(req: Request, res: Response): Promise<void> {
  try {
    const { categoryId, title, content, summary, severity } = req.body;
    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const [result] = await db.insert(policies).values({
      categoryId,
      title,
      slug,
      content,
      summary,
      severity: severity || 'medium',
      createdBy: req.user?.userId,
    }).returning();

    await db.insert(policyVersions).values({
      policyId: result.id,
      version: 1,
      title,
      content,
      changeNotes: 'Initial version',
      changedBy: req.user?.userId,
    });

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'created',
      entityType: 'policy',
      entityId: result.id,
      details: `Created policy: ${title}`,
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Create policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updatePolicy(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { title, content, summary, severity, changeNotes } = req.body;

    const [existing] = await db.select().from(policies).where(eq(policies.id, Number(id))).limit(1);
    if (!existing) {
      res.status(404).json({ error: 'Policy not found' });
      return;
    }

    const newVersion = existing.currentVersion + 1;

    const [result] = await db.update(policies).set({
      title: title || existing.title,
      content: content || existing.content,
      summary: summary ?? existing.summary,
      severity: severity || existing.severity,
      currentVersion: newVersion,
      updatedAt: new Date().toISOString(),
    }).where(eq(policies.id, Number(id))).returning();

    await db.insert(policyVersions).values({
      policyId: Number(id),
      version: newVersion,
      title: title || existing.title,
      content: content || existing.content,
      changeNotes: changeNotes || `Updated to version ${newVersion}`,
      changedBy: req.user?.userId,
    });

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'updated',
      entityType: 'policy',
      entityId: Number(id),
      details: `Updated policy to v${newVersion}: ${title || existing.title}`,
    });

    res.json(result);
  } catch (error) {
    console.error('Update policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function archivePolicy(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const [result] = await db.update(policies).set({
      isArchived: true,
      updatedAt: new Date().toISOString(),
    }).where(eq(policies.id, Number(id))).returning();

    if (!result) {
      res.status(404).json({ error: 'Policy not found' });
      return;
    }

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'archived',
      entityType: 'policy',
      entityId: Number(id),
      details: `Archived policy: ${result.title}`,
    });

    res.json({ message: 'Policy archived successfully' });
  } catch (error) {
    console.error('Archive policy error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getPolicyVersions(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const versions = await db
      .select()
      .from(policyVersions)
      .where(eq(policyVersions.policyId, Number(id)))
      .orderBy(desc(policyVersions.version));

    res.json(versions);
  } catch (error) {
    console.error('Get versions error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
