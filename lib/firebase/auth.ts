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
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
  serverTimestamp,
  Timestamp,
} from 'firebase/firestore';
import { auth, db } from './config';
import { User, UserRole, UserProfileUpdate } from '@/types/models';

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
      phone: null,
      defaultAddress: null,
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

/**
 * Cập nhật profile người dùng
 */
export async function updateUserProfile(
  uid: string,
  data: UserProfileUpdate
): Promise<User> {
  try {
    const userRef = doc(db, 'users', uid);

    // Cập nhật Firestore
    await updateDoc(userRef, {
      ...data,
      updatedAt: serverTimestamp(),
    });

    // Nếu có thay đổi displayName hoặc photoURL, cập nhật Firebase Auth profile
    const currentUser = auth.currentUser;
    if (currentUser && (data.displayName || data.photoURL)) {
      await updateProfile(currentUser, {
        displayName: data.displayName || currentUser.displayName,
        photoURL: data.photoURL || currentUser.photoURL,
      });
    }

    // Lấy dữ liệu mới
    const updatedDoc = await getDoc(userRef);
    if (!updatedDoc.exists()) {
      throw new Error('Không tìm thấy thông tin người dùng');
    }

    return {
      id: uid,
      ...updatedDoc.data(),
    } as User;
  } catch (error: unknown) {
    console.error('❌ Lỗi cập nhật profile:', error);
    throw new Error('Không thể cập nhật profile. Vui lòng thử lại');
  }
}

/**
 * Đổi mật khẩu
 */
export async function changePassword(
  currentPassword: string,
  newPassword: string
): Promise<void> {
  try {
    const currentUser = auth.currentUser;
    if (!currentUser || !currentUser.email) {
      throw new Error('Bạn cần đăng nhập lại để đổi mật khẩu');
    }

    // Re-authenticate user trước khi đổi mật khẩu
    const credential = EmailAuthProvider.credential(
      currentUser.email,
      currentPassword
    );
    await reauthenticateWithCredential(currentUser, credential);

    // Đổi mật khẩu
    await updatePassword(currentUser, newPassword);
  } catch (error: unknown) {
    console.error('❌ Lỗi đổi mật khẩu:', error);
    const firebaseError = error as { code?: string };
    if (firebaseError.code === 'auth/wrong-password') {
      throw new Error('Mật khẩu hiện tại không đúng');
    }
    if (firebaseError.code === 'auth/weak-password') {
      throw new Error('Mật khẩu mới quá yếu. Vui lòng dùng mật khẩu mạnh hơn');
    }
    throw new Error('Không thể đổi mật khẩu. Vui lòng thử lại');
  }
}
