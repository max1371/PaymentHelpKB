import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { policies, merchants, categories, policyTemplates } from '../db/schema.js';
import { like, or } from 'drizzle-orm';

export async function globalSearch(req: Request, res: Response): Promise<void> {
  try {
    const { q } = req.query;

    if (!q || typeof q !== 'string' || q.trim().length < 2) {
      res.status(400).json({ error: 'Search query must be at least 2 characters' });
      return;
    }

    const searchTerm = `%${q.trim()}%`;

    const policyResults = await db
      .select()
      .from(policies)
      .where(
        or(
          like(policies.title, searchTerm),
          like(policies.content, searchTerm),
          like(policies.summary, searchTerm)
        )
      )
      .limit(20);

    const merchantResults = await db
      .select()
      .from(merchants)
      .where(
        or(
          like(merchants.businessName, searchTerm),
          like(merchants.contactName, searchTerm),
          like(merchants.email, searchTerm)
        )
      )
      .limit(20);

    const categoryResults = await db
      .select()
      .from(categories)
      .where(
        or(
          like(categories.name, searchTerm),
          like(categories.description, searchTerm)
        )
      )
      .limit(10);

    const templateResults = await db
      .select()
      .from(policyTemplates)
      .where(
        or(
          like(policyTemplates.name, searchTerm),
          like(policyTemplates.description, searchTerm)
        )
      )
      .limit(10);

    res.json({
      policies: policyResults.map(p => ({ ...p, type: 'policy' })),
      merchants: merchantResults.map(m => ({ ...m, type: 'merchant' })),
      categories: categoryResults.map(c => ({ ...c, type: 'category' })),
      templates: templateResults.map(t => ({ ...t, type: 'template' })),
      totalResults:
        policyResults.length + merchantResults.length + categoryResults.length + templateResults.length,
    });
  } catch (error) {
    console.error('Search error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
