export interface Toast {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
  action?: ToastAction;
}

export interface ToastAction {
  label: string;
  callback: () => void;
}

export interface LoadingState {
  [key: string]: boolean;
}

export type ThemeMode = 'dark' | 'light';

export interface AppState {
  theme: ThemeMode;
  sidebarCollapsed: boolean;
  isGlobalLoading: boolean;
}
