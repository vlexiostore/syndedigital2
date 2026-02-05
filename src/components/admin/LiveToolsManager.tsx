import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Plus, Pencil, Trash2, GripVertical, Loader2, Upload, ImageIcon, X } from 'lucide-react';
import { useLiveTools, useCreateLiveTool, useUpdateLiveTool, useDeleteLiveTool, useUpdateLiveToolsOrder, LiveTool } from '@/hooks/use-live-tools';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent } from '@dnd-kit/core';
import { arrayMove, SortableContext, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ToolFormData {
  name: string;
  logo: string;
  discount: string;
  is_active: boolean;
}

const defaultFormData: ToolFormData = {
  name: '',
  logo: '🔧',
  discount: '-50%',
  is_active: true,
};

// Helper to check if logo is a URL (image) or emoji
const isImageUrl = (logo: string) => {
  return logo.startsWith('http://') || logo.startsWith('https://') || logo.startsWith('blob:');
};

const LogoDisplay = ({ logo, size = 'md' }: { logo: string; size?: 'sm' | 'md' | 'lg' }) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-16 h-16',
  };

  if (isImageUrl(logo)) {
    return (
      <img 
        src={logo} 
        alt="Tool logo" 
        className={`${sizeClasses[size]} object-contain rounded-lg`}
      />
    );
  }
  
  return <span className={size === 'lg' ? 'text-4xl' : 'text-2xl'}>{logo}</span>;
};

const SortableRow = ({ tool, onEdit, onDelete }: { tool: LiveTool; onEdit: (tool: LiveTool) => void; onDelete: (id: string) => void }) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: tool.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <TableRow ref={setNodeRef} style={style}>
      <TableCell>
        <button {...attributes} {...listeners} className="cursor-grab active:cursor-grabbing p-1">
          <GripVertical className="h-4 w-4 text-muted-foreground" />
        </button>
      </TableCell>
      <TableCell>
        <LogoDisplay logo={tool.logo} />
      </TableCell>
      <TableCell className="font-medium">{tool.name}</TableCell>
      <TableCell>
        <span className="font-bold text-primary bg-primary/10 px-2 py-1 rounded-lg">
          {tool.discount}
        </span>
      </TableCell>
      <TableCell>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${tool.is_active ? 'bg-green-500/20 text-green-500' : 'bg-muted text-muted-foreground'}`}>
          {tool.is_active ? 'Active' : 'Inactive'}
        </span>
      </TableCell>
      <TableCell className="text-right">
        <div className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={() => onEdit(tool)}>
            <Pencil className="h-4 w-4" />
          </Button>
          <Button variant="destructive" size="sm" onClick={() => onDelete(tool.id)}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
};

const LiveToolsManager = () => {
  const { data: tools, isLoading } = useLiveTools();
  const createTool = useCreateLiveTool();
  const updateTool = useUpdateLiveTool();
  const deleteTool = useDeleteLiveTool();
  const updateOrder = useUpdateLiveToolsOrder();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingTool, setEditingTool] = useState<LiveTool | null>(null);
  const [formData, setFormData] = useState<ToolFormData>(defaultFormData);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const handleOpenDialog = (tool?: LiveTool) => {
    if (tool) {
      setEditingTool(tool);
      setFormData({
        name: tool.name,
        logo: tool.logo,
        discount: tool.discount,
        is_active: tool.is_active,
      });
    } else {
      setEditingTool(null);
      setFormData(defaultFormData);
    }
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingTool(null);
    setFormData(defaultFormData);
  };

  const handleImageUpload = async (file: File) => {
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `tool-logo-${Date.now()}.${fileExt}`;
      const filePath = `tool-logos/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('site-assets')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('site-assets')
        .getPublicUrl(filePath);

      setFormData({ ...formData, logo: publicUrl });
      toast.success('Logo uploaded successfully');
    } catch (error) {
      console.error('Upload error:', error);
      toast.error('Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setFormData({ ...formData, logo: '🔧' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (editingTool) {
      await updateTool.mutateAsync({
        id: editingTool.id,
        ...formData,
      });
    } else {
      const maxOrder = tools?.reduce((max, t) => Math.max(max, t.sort_order), -1) ?? -1;
      await createTool.mutateAsync({
        ...formData,
        sort_order: maxOrder + 1,
      });
    }

    handleCloseDialog();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this tool?')) {
      await deleteTool.mutateAsync(id);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id && tools) {
      const oldIndex = tools.findIndex((t) => t.id === active.id);
      const newIndex = tools.findIndex((t) => t.id === over.id);

      const newTools = arrayMove(tools, oldIndex, newIndex);
      const updates = newTools.map((tool, index) => ({
        id: tool.id,
        sort_order: index,
      }));

      updateOrder.mutate(updates);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Live Tool Strip</CardTitle>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => handleOpenDialog()}>
              <Plus className="h-4 w-4 mr-2" />
              Add Tool
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editingTool ? 'Edit Tool' : 'Add New Tool'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Tool Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., ChatGPT Plus"
                  required
                />
              </div>

              {/* Logo Upload Section */}
              <div className="space-y-3">
                <Label>Tool Logo</Label>
                <div className="flex items-start gap-4">
                  {/* Logo Preview */}
                  <div className="w-20 h-20 rounded-lg border border-dashed border-border flex items-center justify-center bg-muted/50 overflow-hidden relative">
                    {formData.logo ? (
                      <>
                        <LogoDisplay logo={formData.logo} size="lg" />
                        {isImageUrl(formData.logo) && (
                          <button
                            type="button"
                            onClick={handleRemoveLogo}
                            className="absolute -top-2 -right-2 w-5 h-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </>
                    ) : (
                      <ImageIcon className="w-8 h-8 text-muted-foreground" />
                    )}
                  </div>

                  <div className="flex-1 space-y-3">
                    {/* Upload Button */}
                    <div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp,image/svg+xml"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageUpload(file);
                        }}
                      />
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                        className="w-full"
                      >
                        {uploading ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          <Upload className="w-4 h-4 mr-2" />
                        )}
                        Upload PNG/Image
                      </Button>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG, WebP, SVG</p>
                    </div>

                    {/* Or use Emoji */}
                    <div className="pt-2 border-t border-border">
                      <Label htmlFor="emoji" className="text-xs text-muted-foreground">Or use Emoji/URL</Label>
                      <Input
                        id="emoji"
                        value={formData.logo}
                        onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
                        placeholder="🤖 or https://..."
                        className="mt-1"
                      />
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Discount Percentage</Label>
                <Input
                  id="discount"
                  value={formData.discount}
                  onChange={(e) => setFormData({ ...formData, discount: e.target.value })}
                  placeholder="-70%"
                  required
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="is_active">Active</Label>
                <Switch
                  id="is_active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => setFormData({ ...formData, is_active: checked })}
                />
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                  Cancel
                </Button>
                <Button type="submit" disabled={createTool.isPending || updateTool.isPending}>
                  {(createTool.isPending || updateTool.isPending) && (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  )}
                  {editingTool ? 'Update' : 'Add'} Tool
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        {tools && tools.length > 0 ? (
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-10"></TableHead>
                  <TableHead className="w-16">Logo</TableHead>
                  <TableHead>Name</TableHead>
                  <TableHead>Discount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <SortableContext items={tools.map((t) => t.id)} strategy={verticalListSortingStrategy}>
                  {tools.map((tool) => (
                    <SortableRow
                      key={tool.id}
                      tool={tool}
                      onEdit={handleOpenDialog}
                      onDelete={handleDelete}
                    />
                  ))}
                </SortableContext>
              </TableBody>
            </Table>
          </DndContext>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No tools added yet. Click "Add Tool" to get started.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default LiveToolsManager;
