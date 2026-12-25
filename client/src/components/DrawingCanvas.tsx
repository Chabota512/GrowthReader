import { useState, useRef, useEffect } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { queryClient, apiRequest } from '@/lib/queryClient';
import type { Drawing, InsertDrawing } from '@shared/schema';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Pencil, Square, Circle, ArrowRight, Trash2, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DrawingCanvasProps {
  chapterId: string;
  isVisible: boolean;
  onClose: () => void;
}

type DrawingTool = "freehand" | "rectangle" | "circle" | "arrow";

const COLORS = [
  { value: "#000000", label: "Black" },
  { value: "#FF0000", label: "Red" },
  { value: "#0000FF", label: "Blue" },
  { value: "#00FF00", label: "Green" },
  { value: "#FFFF00", label: "Yellow" },
  { value: "#FF00FF", label: "Magenta" },
];

const STROKE_WIDTHS = [
  { value: 2, label: "Thin" },
  { value: 4, label: "Medium" },
  { value: 6, label: "Thick" },
];

export function DrawingCanvas({ chapterId, isVisible, onClose }: DrawingCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<DrawingTool>("freehand");
  const [color, setColor] = useState("#FF0000");
  const [strokeWidth, setStrokeWidth] = useState(4);
  const [currentPoints, setCurrentPoints] = useState<{ x: number; y: number }[]>([]);
  const [startPoint, setStartPoint] = useState<{ x: number; y: number } | null>(null);
  const { toast } = useToast();

  const { data: drawings = [] } = useQuery<Drawing[]>({
    queryKey: ['/api/chapters', chapterId, 'drawings'],
    enabled: isVisible,
  });

  const createMutation = useMutation({
    mutationFn: async (data: InsertDrawing) => {
      const res = await apiRequest('/api/drawings', 'POST', data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterId, 'drawings'] });
      toast({
        title: 'Drawing saved',
        description: 'Your drawing has been saved.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(`/api/drawings/${id}`, 'DELETE');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/chapters', chapterId, 'drawings'] });
      toast({
        title: 'Drawing deleted',
        description: 'Your drawing has been removed.',
      });
    },
  });

  useEffect(() => {
    if (!isVisible) return;
    redrawCanvas();
  }, [drawings, isVisible]);

  const redrawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawings.forEach((drawing) => {
      ctx.strokeStyle = drawing.color;
      ctx.lineWidth = drawing.strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (drawing.type === 'freehand') {
        if (drawing.points.length < 2) return;
        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
        for (let i = 1; i < drawing.points.length; i++) {
          ctx.lineTo(drawing.points[i].x, drawing.points[i].y);
        }
        ctx.stroke();
      } else if (drawing.type === 'rectangle' && drawing.points.length === 2) {
        const width = drawing.points[1].x - drawing.points[0].x;
        const height = drawing.points[1].y - drawing.points[0].y;
        ctx.strokeRect(drawing.points[0].x, drawing.points[0].y, width, height);
      } else if (drawing.type === 'circle' && drawing.points.length === 2) {
        const dx = drawing.points[1].x - drawing.points[0].x;
        const dy = drawing.points[1].y - drawing.points[0].y;
        const radius = Math.sqrt(dx * dx + dy * dy);
        ctx.beginPath();
        ctx.arc(drawing.points[0].x, drawing.points[0].y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (drawing.type === 'arrow' && drawing.points.length === 2) {
        const headLength = 15;
        const dx = drawing.points[1].x - drawing.points[0].x;
        const dy = drawing.points[1].y - drawing.points[0].y;
        const angle = Math.atan2(dy, dx);

        ctx.beginPath();
        ctx.moveTo(drawing.points[0].x, drawing.points[0].y);
        ctx.lineTo(drawing.points[1].x, drawing.points[1].y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(drawing.points[1].x, drawing.points[1].y);
        ctx.lineTo(
          drawing.points[1].x - headLength * Math.cos(angle - Math.PI / 6),
          drawing.points[1].y - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(drawing.points[1].x, drawing.points[1].y);
        ctx.lineTo(
          drawing.points[1].x - headLength * Math.cos(angle + Math.PI / 6),
          drawing.points[1].y - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    });
  };

  const getCanvasPoint = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };

    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const point = getCanvasPoint(e);
    setIsDrawing(true);
    setStartPoint(point);
    setCurrentPoints([point]);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;

    const point = getCanvasPoint(e);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx || !canvas) return;

    if (tool === 'freehand') {
      setCurrentPoints((prev) => [...prev, point]);
      
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      const lastPoint = currentPoints[currentPoints.length - 1];
      ctx.beginPath();
      ctx.moveTo(lastPoint.x, lastPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    } else {
      redrawCanvas();
      
      ctx.strokeStyle = color;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      if (!startPoint) return;

      if (tool === 'rectangle') {
        const width = point.x - startPoint.x;
        const height = point.y - startPoint.y;
        ctx.strokeRect(startPoint.x, startPoint.y, width, height);
      } else if (tool === 'circle') {
        const dx = point.x - startPoint.x;
        const dy = point.y - startPoint.y;
        const radius = Math.sqrt(dx * dx + dy * dy);
        ctx.beginPath();
        ctx.arc(startPoint.x, startPoint.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
      } else if (tool === 'arrow') {
        const headLength = 15;
        const dx = point.x - startPoint.x;
        const dy = point.y - startPoint.y;
        const angle = Math.atan2(dy, dx);

        ctx.beginPath();
        ctx.moveTo(startPoint.x, startPoint.y);
        ctx.lineTo(point.x, point.y);
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(
          point.x - headLength * Math.cos(angle - Math.PI / 6),
          point.y - headLength * Math.sin(angle - Math.PI / 6)
        );
        ctx.moveTo(point.x, point.y);
        ctx.lineTo(
          point.x - headLength * Math.cos(angle + Math.PI / 6),
          point.y - headLength * Math.sin(angle + Math.PI / 6)
        );
        ctx.stroke();
      }
    }
  };

  const handleMouseUp = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !startPoint) return;

    const point = getCanvasPoint(e);
    let finalPoints: { x: number; y: number }[];

    if (tool === 'freehand') {
      finalPoints = [...currentPoints, point];
    } else {
      finalPoints = [startPoint, point];
    }

    createMutation.mutate({
      bookId: 'think-and-grow-rich',
      chapterId,
      type: tool,
      color,
      strokeWidth,
      points: finalPoints,
    });

    setIsDrawing(false);
    setStartPoint(null);
    setCurrentPoints([]);
  };

  const handleClear = () => {
    drawings.forEach((drawing) => {
      deleteMutation.mutate(drawing.id);
    });
  };

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-card border rounded-lg shadow-lg max-w-5xl w-full max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold" data-testid="text-drawing-title">Drawing Tools</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            data-testid="button-close-drawing"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex items-center gap-2 p-4 border-b flex-wrap">
          <div className="flex gap-1">
            <Button
              variant={tool === 'freehand' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTool('freehand')}
              data-testid="button-tool-freehand"
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              variant={tool === 'rectangle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTool('rectangle')}
              data-testid="button-tool-rectangle"
            >
              <Square className="w-4 h-4" />
            </Button>
            <Button
              variant={tool === 'circle' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTool('circle')}
              data-testid="button-tool-circle"
            >
              <Circle className="w-4 h-4" />
            </Button>
            <Button
              variant={tool === 'arrow' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setTool('arrow')}
              data-testid="button-tool-arrow"
            >
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>

          <Separator orientation="vertical" className="h-6" />

          <Select value={color} onValueChange={setColor}>
            <SelectTrigger className="w-32" data-testid="select-color">
              <SelectValue placeholder="Color" />
            </SelectTrigger>
            <SelectContent>
              {COLORS.map((c) => (
                <SelectItem key={c.value} value={c.value} data-testid={`select-color-${c.label.toLowerCase()}`}>
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 rounded" style={{ backgroundColor: c.value }} />
                    {c.label}
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={strokeWidth.toString()} onValueChange={(v) => setStrokeWidth(parseInt(v))}>
            <SelectTrigger className="w-32" data-testid="select-stroke-width">
              <SelectValue placeholder="Width" />
            </SelectTrigger>
            <SelectContent>
              {STROKE_WIDTHS.map((w) => (
                <SelectItem key={w.value} value={w.value.toString()} data-testid={`select-width-${w.label.toLowerCase()}`}>
                  {w.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Separator orientation="vertical" className="h-6" />

          <Button
            variant="outline"
            size="sm"
            onClick={handleClear}
            disabled={drawings.length === 0}
            data-testid="button-clear-drawing"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>

        <div className="flex-1 overflow-auto p-4">
          <canvas
            ref={canvasRef}
            width={800}
            height={600}
            className="border rounded bg-white cursor-crosshair w-full"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={() => {
              if (isDrawing) {
                setIsDrawing(false);
                setStartPoint(null);
                setCurrentPoints([]);
              }
            }}
            data-testid="canvas-drawing"
          />
        </div>
      </div>
    </div>
  );
}
