import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { db } from '../db/index.js';
import { users, policies, policyVersions, policyTemplates, merchants, merchantPolicies, activityLog } from '../db/schema.js';
import { eq } from 'drizzle-orm';

export async function listUsers(_req: Request, res: Response): Promise<void> {
  try {
    const allUsers = await db.select({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      isActive: users.isActive,
      createdAt: users.createdAt,
    }).from(users);

    res.json(allUsers);
  } catch (error) {
    console.error('List users error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function createUser(req: Request, res: Response): Promise<void> {
  try {
    const { email, fullName, role } = req.body;
    if (!email || !fullName || !role) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const passwordHash = await bcrypt.hash('changeme123', 10);
    const [newUser] = await db.insert(users).values({
      email,
      fullName,
      role,
      passwordHash,
    }).returning({
      id: users.id,
      email: users.email,
      fullName: users.fullName,
      role: users.role,
      isActive: users.isActive,
    });

    res.status(201).json(newUser);
  } catch (error: any) {
    console.error('Create user error:', error);
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE') {
      res.status(409).json({ error: 'Email already exists' });
      return;
    }
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function updateUser(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;
    const { role, isActive, fullName } = req.body;

    const [updatedUser] = await db.update(users)
      .set({ role, isActive, fullName })
      .where(eq(users.id, Number(id)))
      .returning({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        role: users.role,
        isActive: users.isActive,
      });

    if (!updatedUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json(updatedUser);
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}

export async function deleteUser(req: Request, res: Response): Promise<void> {
  try {
    const { id } = req.params;

    // Prevent deleting the very first admin user to avoid lockout, or the currently logged-in user if needed
    // Assuming user 1 is the main admin
    if (Number(id) === 1) {
      res.status(403).json({ error: 'Cannot delete the primary administrator' });
      return;
    }

    // Nullify related records
    await db.update(policies).set({ createdBy: null }).where(eq(policies.createdBy, Number(id)));
    await db.update(policyVersions).set({ changedBy: null }).where(eq(policyVersions.changedBy, Number(id)));
    await db.update(policyTemplates).set({ uploadedBy: null }).where(eq(policyTemplates.uploadedBy, Number(id)));
    await db.update(merchants).set({ assignedTo: null }).where(eq(merchants.assignedTo, Number(id)));
    await db.update(merchants).set({ createdBy: null }).where(eq(merchants.createdBy, Number(id)));
    await db.update(merchantPolicies).set({ reviewedBy: null }).where(eq(merchantPolicies.reviewedBy, Number(id)));
    await db.update(activityLog).set({ userId: null }).where(eq(activityLog.userId, Number(id)));

    const [deletedUser] = await db.delete(users)
      .where(eq(users.id, Number(id)))
      .returning({ id: users.id });

    if (!deletedUser) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
}
