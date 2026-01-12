/**
 * Firebase Authentication Helpers
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser,
  UserCredential,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from './config';
import { User, UserRole } from '@/types/models';

/**
 * Đăng ký người dùng mới
 */
export async function registerUser(
  email: string,
  password: string,
  displayName: string,
  role: UserRole = 'customer'
): Promise<User> {
  try {
    // Tạo user trong Firebase Auth
    const userCredential: UserCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    // Cập nhật profile
    await updateProfile(userCredential.user, { displayName });

    // Tạo user document trong Firestore
    const userData: Omit<User, 'id'> = {
      email,
      displayName,
      photoURL: null,
      role,
      createdAt: serverTimestamp() as Timestamp,
      updatedAt: serverTimestamp() as Timestamp,
    };

    await setDoc(doc(db, 'users', userCredential.user.uid), userData);

    return {
      id: userCredential.user.uid,
      ...userData,
      createdAt: Timestamp.now(),
      updatedAt: Timestamp.now(),
    };
  } catch (error: any) {
    console.error('❌ Lỗi đăng ký:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Đăng nhập
 */
export async function loginUser(
  email: string,
  password: string
): Promise<User> {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    const userDoc = await getDoc(doc(db, 'users', userCredential.user.uid));

    if (!userDoc.exists()) {
      throw new Error('Không tìm thấy thông tin người dùng');
    }

    return {
      id: userCredential.user.uid,
      ...userDoc.data(),
    } as User;
  } catch (error: any) {
    console.error('❌ Lỗi đăng nhập:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Đăng xuất
 */
export async function logoutUser(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error('❌ Lỗi đăng xuất:', error);
    throw new Error('Không thể đăng xuất. Vui lòng thử lại');
  }
}

/**
 * Lấy thông tin user từ Firestore
 */
export async function getUserData(uid: string): Promise<User | null> {
  try {
    const userDoc = await getDoc(doc(db, 'users', uid));

    if (!userDoc.exists()) {
      return null;
    }

    return {
      id: uid,
      ...userDoc.data(),
    } as User;
  } catch (error) {
    console.error('❌ Lỗi lấy thông tin user:', error);
    return null;
  }
}

/**
 * Gửi email reset password
 */
export async function resetPassword(email: string): Promise<void> {
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (error: any) {
    console.error('❌ Lỗi gửi email reset password:', error);
    throw new Error(getAuthErrorMessage(error.code));
  }
}

/**
 * Subscribe to auth state changes
 */
export function subscribeToAuthChanges(
  callback: (user: FirebaseUser | null) => void
) {
  return onAuthStateChanged(auth, callback);
}

/**
 * Kiểm tra user có phải admin không
 */
export async function isAdmin(uid: string): Promise<boolean> {
  const userData = await getUserData(uid);
  return userData?.role === 'admin';
}

/**
 * Chuyển đổi Firebase error codes sang tiếng Việt
 */
function getAuthErrorMessage(code: string): string {
  const errorMessages: Record<string, string> = {
    'auth/email-already-in-use': 'Email đã được sử dụng',
    'auth/invalid-email': 'Email không hợp lệ',
    'auth/operation-not-allowed': 'Thao tác không được phép',
    'auth/weak-password': 'Mật khẩu quá yếu. Vui lòng dùng mật khẩu mạnh hơn',
    'auth/user-disabled': 'Tài khoản đã bị vô hiệu hóa',
    'auth/user-not-found': 'Không tìm thấy tài khoản',
    'auth/wrong-password': 'Mật khẩu không đúng',
    'auth/too-many-requests': 'Quá nhiều lần thử. Vui lòng thử lại sau',
    'auth/network-request-failed': 'Lỗi kết nối mạng',
  };

  return errorMessages[code] || 'Đã có lỗi xảy ra. Vui lòng thử lại';
}
