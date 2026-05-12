import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { categories, checklistItems, policies, policyTemplates } from '../db/schema.js';
import { eq, asc } from 'drizzle-orm';

export async function listCategories(req: Request, res: Response): Promise<void> {
  try {
    const result = await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder));

    res.json(result);
  } catch (error) {
    console.error('List categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function getCategoryDetail(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    const [category] = await db.select().from(categories).where(eq(categories.id, Number(id))).limit(1);
    if (!category) {
      res.status(404).json({ error: 'Category not found' });
      return;
    }

    const checklist = await db
      .select()
      .from(checklistItems)
      .where(eq(checklistItems.categoryId, Number(id)))
      .orderBy(asc(checklistItems.sortOrder));

    const categoryPolicies = await db
      .select()
      .from(policies)
      .where(eq(policies.categoryId, Number(id)));

    const templates = await db
      .select()
      .from(policyTemplates)
      .where(eq(policyTemplates.categoryId, Number(id)));

    res.json({
      ...category,
      checklist,
      policies: categoryPolicies,
      templates,
    });
  } catch (error) {
    console.error('Category detail error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
