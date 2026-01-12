/**
 * Zustand Store for Upload State
 */

import { create } from 'zustand';
import { ModelGeometry } from '@/types/models';

interface UploadState {
  file: File | null;
  fileName: string;
  uploadProgress: number;
  isUploading: boolean;
  geometry: ModelGeometry | null;
  error: string | null;
}

interface UploadStore extends UploadState {
  setFile: (file: File) => void;
  setFileName: (name: string) => void;
  setUploadProgress: (progress: number) => void;
  setIsUploading: (isUploading: boolean) => void;
  setGeometry: (geometry: ModelGeometry) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initialState: UploadState = {
  file: null,
  fileName: '',
  uploadProgress: 0,
  isUploading: false,
  geometry: null,
  error: null,
};

export const useUploadStore = create<UploadStore>()((set) => ({
  ...initialState,

  setFile: (file) => set({ file, fileName: file.name, error: null }),

  setFileName: (fileName) => set({ fileName }),

  setUploadProgress: (uploadProgress) => set({ uploadProgress }),

  setIsUploading: (isUploading) => set({ isUploading }),

  setGeometry: (geometry) => set({ geometry }),

  setError: (error) => set({ error }),

  reset: () => set(initialState),
}));
