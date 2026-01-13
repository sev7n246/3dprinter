/**
 * Firebase Users Admin Functions
 * Functions for admin to manage users
 */

import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  getDocs,
  doc,
  updateDoc,
  serverTimestamp,
  DocumentSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { User, UserRole } from '@/types/models';

export interface PaginatedUsers {
  users: User[];
  lastDoc: DocumentSnapshot | null;
  hasMore: boolean;
}

/**
 * Get all users with pagination (admin only)
 */
export async function getAllUsers(options?: {
  pageSize?: number;
  lastDoc?: DocumentSnapshot | null;
}): Promise<PaginatedUsers> {
  const { pageSize = 20, lastDoc } = options || {};

  try {
    let q = query(
      collection(db, 'users'),
      orderBy('createdAt', 'desc'),
      limit(pageSize + 1)
    );

    if (lastDoc) {
      q = query(
        collection(db, 'users'),
        orderBy('createdAt', 'desc'),
        startAfter(lastDoc),
        limit(pageSize + 1)
      );
    }

    const snapshot = await getDocs(q);
    const hasMore = snapshot.docs.length > pageSize;
    const docs = hasMore ? snapshot.docs.slice(0, pageSize) : snapshot.docs;

    const users = docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as User[];

    return {
      users,
      lastDoc: docs.length > 0 ? docs[docs.length - 1] : null,
      hasMore,
    };
  } catch (error) {
    console.error('❌ Error fetching users:', error);
    throw error;
  }
}

/**
 * Update user role (admin only)
 */
export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<void> {
  try {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, {
      role,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error('❌ Error updating user role:', error);
    throw error;
  }
}

/**
 * Get user statistics (admin only)
 */
export async function getUserStats(): Promise<{
  totalUsers: number;
  adminCount: number;
  customerCount: number;
}> {
  try {
    const snapshot = await getDocs(collection(db, 'users'));

    let adminCount = 0;
    let customerCount = 0;

    snapshot.docs.forEach((doc) => {
      const data = doc.data();
      if (data.role === 'admin') {
        adminCount++;
      } else {
        customerCount++;
      }
    });

    return {
      totalUsers: snapshot.size,
      adminCount,
      customerCount,
    };
  } catch (error) {
    console.error('❌ Error fetching user stats:', error);
    throw error;
  }
}
