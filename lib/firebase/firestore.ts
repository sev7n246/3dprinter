/**
 * Firebase Firestore Helper Functions
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  startAfter,
  QueryConstraint,
  DocumentData,
  serverTimestamp,
  Timestamp,
  addDoc,
  WhereFilterOp,
} from 'firebase/firestore';
import { db } from './config';
import {
  Order,
  Material,
  ModelFile,
  PaginatedResponse,
} from '@/types/models';

// ===== GENERIC FIRESTORE OPERATIONS =====

/**
 * Lấy 1 document theo ID
 */
export async function getDocument<T>(
  collectionName: string,
  docId: string
): Promise<T | null> {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);

    if (!docSnap.exists()) {
      return null;
    }

    return {
      id: docSnap.id,
      ...docSnap.data(),
    } as T;
  } catch (error) {
    console.error(`❌ Lỗi lấy document từ ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Tạo document mới
 */
export async function createDocument<T extends DocumentData>(
  collectionName: string,
  data: T,
  customId?: string
): Promise<string> {
  try {
    const dataWithTimestamp = {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (customId) {
      await setDoc(doc(db, collectionName, customId), dataWithTimestamp);
      return customId;
    } else {
      const docRef = await addDoc(
        collection(db, collectionName),
        dataWithTimestamp
      );
      return docRef.id;
    }
  } catch (error) {
    console.error(`❌ Lỗi tạo document trong ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Cập nhật document
 */
export async function updateDocument<T extends Partial<DocumentData>>(
  collectionName: string,
  docId: string,
  data: T
): Promise<void> {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    console.error(`❌ Lỗi cập nhật document trong ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Xóa document
 */
export async function deleteDocument(
  collectionName: string,
  docId: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, collectionName, docId));
  } catch (error) {
    console.error(`❌ Lỗi xóa document từ ${collectionName}:`, error);
    throw error;
  }
}

/**
 * Lấy nhiều documents với query
 */
export async function queryDocuments<T>(
  collectionName: string,
  constraints: QueryConstraint[]
): Promise<T[]> {
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);

    return querySnapshot.docs.map(
      (doc) =>
        ({
          id: doc.id,
          ...doc.data(),
        } as T)
    );
  } catch (error) {
    console.error(`❌ Lỗi query documents từ ${collectionName}:`, error);
    throw error;
  }
}

// ===== ORDERS =====

/**
 * Tạo đơn hàng mới
 */
export async function createOrder(
  orderData: Omit<Order, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  return createDocument<Omit<Order, 'id'>>('orders', orderData as any);
}

/**
 * Lấy đơn hàng theo ID
 */
export async function getOrder(orderId: string): Promise<Order | null> {
  return getDocument<Order>('orders', orderId);
}

/**
 * Lấy danh sách đơn hàng của user
 */
export async function getUserOrders(userId: string): Promise<Order[]> {
  return queryDocuments<Order>('orders', [
    where('userId', '==', userId),
    orderBy('createdAt', 'desc'),
  ]);
}

/**
 * Lấy tất cả đơn hàng (admin)
 */
export async function getAllOrders(): Promise<Order[]> {
  return queryDocuments<Order>('orders', [orderBy('createdAt', 'desc')]);
}

/**
 * Cập nhật trạng thái đơn hàng
 */
export async function updateOrderStatus(
  orderId: string,
  status: Order['status'],
  note?: string
): Promise<void> {
  const order = await getOrder(orderId);

  if (!order) {
    throw new Error('Không tìm thấy đơn hàng');
  }

  const statusHistory = [
    ...order.statusHistory,
    {
      status,
      timestamp: Timestamp.now(),
      note,
    },
  ];

  await updateDocument('orders', orderId, {
    status,
    statusHistory,
  });
}

// ===== MATERIALS =====

/**
 * Lấy tất cả vật liệu
 */
export async function getAllMaterials(): Promise<Material[]> {
  return queryDocuments<Material>('materials', [orderBy('name', 'asc')]);
}

/**
 * Lấy vật liệu đang có sẵn
 */
export async function getAvailableMaterials(): Promise<Material[]> {
  return queryDocuments<Material>('materials', [
    where('inStock', '==', true),
    orderBy('name', 'asc'),
  ]);
}

/**
 * Lấy 1 vật liệu theo ID
 */
export async function getMaterial(materialId: string): Promise<Material | null> {
  return getDocument<Material>('materials', materialId);
}

/**
 * Tạo vật liệu mới (admin)
 */
export async function createMaterial(
  materialData: Omit<Material, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  return createDocument<Omit<Material, 'id'>>('materials', materialData as any);
}

/**
 * Cập nhật vật liệu (admin)
 */
export async function updateMaterial(
  materialId: string,
  data: Partial<Material>
): Promise<void> {
  return updateDocument('materials', materialId, data);
}

/**
 * Xóa vật liệu (admin)
 */
export async function deleteMaterial(materialId: string): Promise<void> {
  return deleteDocument('materials', materialId);
}

// ===== MODEL FILES =====

/**
 * Lưu thông tin model file
 */
export async function saveModelFile(
  fileData: Omit<ModelFile, 'id' | 'uploadedAt'>
): Promise<string> {
  return createDocument<Omit<ModelFile, 'id'>>('modelFiles', fileData as any);
}

/**
 * Lấy model files của user
 */
export async function getUserModelFiles(userId: string): Promise<ModelFile[]> {
  return queryDocuments<ModelFile>('modelFiles', [
    where('userId', '==', userId),
    orderBy('uploadedAt', 'desc'),
  ]);
}

/**
 * Lấy model file theo ID
 */
export async function getModelFile(fileId: string): Promise<ModelFile | null> {
  return getDocument<ModelFile>('modelFiles', fileId);
}

// ===== PAGINATION HELPERS =====

/**
 * Lấy documents với pagination
 */
export async function getPaginatedDocuments<T>(
  collectionName: string,
  pageSize: number = 10,
  lastDoc?: any,
  constraints: QueryConstraint[] = []
): Promise<PaginatedResponse<T>> {
  try {
    const baseConstraints = [...constraints, limit(pageSize + 1)];

    if (lastDoc) {
      baseConstraints.push(startAfter(lastDoc));
    }

    const q = query(collection(db, collectionName), ...baseConstraints);
    const querySnapshot = await getDocs(q);

    const hasMore = querySnapshot.docs.length > pageSize;
    const items = querySnapshot.docs
      .slice(0, pageSize)
      .map(
        (doc) =>
          ({
            id: doc.id,
            ...doc.data(),
          } as T)
      );

    return {
      items,
      total: -1, // Firestore không hỗ trợ count trong query
      page: 1,
      pageSize,
      hasMore,
    };
  } catch (error) {
    console.error(`❌ Lỗi pagination từ ${collectionName}:`, error);
    throw error;
  }
}
