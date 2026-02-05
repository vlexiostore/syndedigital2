import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

export interface LiveTool {
  id: string;
  name: string;
  logo: string;
  discount: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export const useLiveTools = () => {
  return useQuery({
    queryKey: ['live-tools'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('live_tools')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as LiveTool[];
    },
  });
};

export const useActiveLiveTools = () => {
  return useQuery({
    queryKey: ['live-tools', 'active'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('live_tools')
        .select('*')
        .eq('is_active', true)
        .order('sort_order', { ascending: true });

      if (error) throw error;
      return data as LiveTool[];
    },
  });
};

export const useCreateLiveTool = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tool: Omit<LiveTool, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('live_tools')
        .insert(tool)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-tools'] });
      toast.success('Tool added successfully');
    },
    onError: (error) => {
      toast.error('Failed to add tool: ' + error.message);
    },
  });
};

export const useUpdateLiveTool = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LiveTool> & { id: string }) => {
      const { data, error } = await supabase
        .from('live_tools')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-tools'] });
      toast.success('Tool updated successfully');
    },
    onError: (error) => {
      toast.error('Failed to update tool: ' + error.message);
    },
  });
};

export const useDeleteLiveTool = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from('live_tools')
        .delete()
        .eq('id', id);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-tools'] });
      toast.success('Tool deleted successfully');
    },
    onError: (error) => {
      toast.error('Failed to delete tool: ' + error.message);
    },
  });
};

export const useUpdateLiveToolsOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (tools: { id: string; sort_order: number }[]) => {
      const promises = tools.map(({ id, sort_order }) =>
        supabase
          .from('live_tools')
          .update({ sort_order })
          .eq('id', id)
      );

      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['live-tools'] });
    },
    onError: (error) => {
      toast.error('Failed to update order: ' + error.message);
    },
  });
};
