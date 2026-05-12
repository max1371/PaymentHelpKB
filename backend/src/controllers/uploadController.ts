import { Request, Response } from 'express';
import { db } from '../db/index.js';
import { policyTemplates, activityLog } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import path from 'path';
import { existsSync } from 'fs';

export async function listTemplates(req: Request, res: Response): Promise<void> {
  try {
    const { categoryId } = req.query;

    const result = categoryId
      ? await db.select().from(policyTemplates).where(eq(policyTemplates.categoryId, Number(categoryId)))
      : await db.select().from(policyTemplates);

    res.json(result);
  } catch (error) {
    console.error('List templates error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function downloadTemplate(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const [template] = await db.select().from(policyTemplates).where(eq(policyTemplates.id, Number(id))).limit(1);

    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }

    const filePath = path.resolve(template.filePath);

    if (!existsSync(filePath)) {
      res.status(404).json({ error: 'File not found on server' });
      return;
    }

    await db.update(policyTemplates).set({
      downloadCount: template.downloadCount + 1,
    }).where(eq(policyTemplates.id, Number(id)));

    res.download(filePath, template.fileName);
  } catch (error) {
    console.error('Download template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function uploadTemplate(req: Request, res: Response): Promise<void> {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const { categoryId, policyId, name, description } = req.body;

    const [result] = await db.insert(policyTemplates).values({
      categoryId: Number(categoryId),
      policyId: policyId ? Number(policyId) : null,
      name,
      description,
      fileName: req.file.originalname,
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user?.userId,
    }).returning();

    await db.insert(activityLog).values({
      userId: req.user?.userId,
      action: 'uploaded',
      entityType: 'template',
      entityId: result.id,
      details: `Uploaded template: ${name}`,
    });

    res.status(201).json(result);
  } catch (error) {
    console.error('Upload template error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
