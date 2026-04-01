import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useAuth } from './useAuth';

export interface Detection {
  id: string;
  user_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  media_url: string;
  result: 'real' | 'fake';
  confidence: number;
  analysis_details: {
    faces_detected?: number;
    artifacts_found?: number;
    processing_time_ms?: number;
  } | null;
  created_at: string;
}

export interface CreateDetectionInput {
  file_name: string;
  file_type: string;
  file_size: number;
  media_url: string;
  result: 'real' | 'fake';
  confidence: number;
  analysis_details?: Record<string, any>;
}

// Helper to get local detections
const getLocalDetections = (userId: string): Detection[] => {
  const stored = localStorage.getItem(`mock_detections_${userId}`);
  return stored ? JSON.parse(stored) : [];
};

export function useDetections() {
  const { user } = useAuth();
  
  return useQuery({
    queryKey: ['detections', user?.id],
    queryFn: async () => {
      if (!user) return [];
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const userDetections = getLocalDetections(user.id);
      return userDetections.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    },
    enabled: !!user,
  });
}

export function useCreateDetection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (input: CreateDetectionInput) => {
      if (!user) throw new Error('User not authenticated');
      
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const newDetection: Detection = {
        ...input,
        id: `det-${Date.now()}`,
        user_id: user.id,
        created_at: new Date().toISOString(),
        analysis_details: (input.analysis_details as any) || null
      };
      
      const existing = getLocalDetections(user.id);
      const updated = [newDetection, ...existing];
      localStorage.setItem(`mock_detections_${user.id}`, JSON.stringify(updated));
      
      return newDetection;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['detections'] });
    },
  });
}

export function useDeleteDetection() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async (id: string) => {
      if (!user) throw new Error('User not authenticated');
      
      await new Promise(resolve => setTimeout(resolve, 300));
      
      const existing = getLocalDetections(user.id);
      const updated = existing.filter(d => d.id !== id);
      localStorage.setItem(`mock_detections_${user.id}`, JSON.stringify(updated));
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['detections'] });
    },
  });
}

