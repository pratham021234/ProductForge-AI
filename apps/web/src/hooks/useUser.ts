import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api';
import { useAuthStore } from '../stores/auth';

export const useProfile = () => {
  return useQuery({
    queryKey: ['profile'],
    queryFn: async () => {
      const { data } = await api.get('/users/me');
      return data;
    },
  });
};

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const setUser = useAuthStore(state => state.setUser);
  
  return useMutation({
    mutationFn: async (profileData: any) => {
      const { data } = await api.put('/users/me', profileData);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['profile'] });
      setUser(data);
    },
  });
};

export const useUpdateAvatar = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      const { data } = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] })
  });
};

export const useUpdateNotifications = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (prefs: any) => {
      const { data } = await api.put('/users/notifications', prefs);
      return data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['profile'] })
  });
};

export const useChangePassword = () => {
  return useMutation({
    mutationFn: async (pwdData: any) => {
      const { data } = await api.put('/users/change-password', pwdData);
      return data;
    }
  });
};

export const useDeleteAccount = () => {
  return useMutation({
    mutationFn: async () => {
      await api.delete('/users/account');
    }
  });
};
