import { cn } from '@/lib/utils';
import { useActiveLiveTools } from '@/hooks/use-live-tools';

interface Tool {
  name: string;
  logo: string;
  discount: string;
}

const ToolCard = ({ tool }: { tool: Tool }) => {
  const isImageUrl = tool.logo.startsWith('http://') || tool.logo.startsWith('https://') || tool.logo.startsWith('blob:');
  
  return (
    <div className={cn(
      "relative flex items-center gap-3 px-4 py-2 rounded-full",
      "bg-card border border-border/50",
      "hover:border-primary/30 transition-all duration-300",
      "min-w-[180px] flex-shrink-0"
    )}>
      {/* Discount Badge - Floating Top Right */}
      <div className="absolute -top-2 -right-1 bg-primary text-primary-foreground text-[10px] font-bold px-2 py-0.5 rounded-full shadow-sm">
        {tool.discount}
      </div>
      
      {/* Logo - Circular */}
      <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center overflow-hidden flex-shrink-0">
        {isImageUrl ? (
          <img src={tool.logo} alt={tool.name} className="w-full h-full object-cover" />
        ) : (
          <span className="text-xl">{tool.logo}</span>
        )}
      </div>
      
      {/* Content */}
      <div className="flex flex-col gap-0.5">
        <span className="text-sm font-semibold text-foreground whitespace-nowrap">{tool.name}</span>
        {/* Active Badge */}
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-[hsl(var(--green))] animate-pulse" />
          <span className="text-xs text-[hsl(var(--green))] font-medium">Active</span>
        </span>
      </div>
    </div>
  );
};

const LiveToolStrip = () => {
  const { data: dbTools, isLoading } = useActiveLiveTools();
  
  // Fallback tools if database is empty or loading
  const fallbackTools: Tool[] = [
    { name: 'ChatGPT Plus', logo: '🤖', discount: '-70%' },
    { name: 'Canva Pro', logo: '🎨', discount: '-75%' },
    { name: 'Adobe CC', logo: '🅰️', discount: '-80%' },
    { name: 'Cursor', logo: '⚡', discount: '-65%' },
    { name: 'Envato', logo: '🌿', discount: '-70%' },
  ];

  const tools = dbTools && dbTools.length > 0 ? dbTools : fallbackTools;
  
  // Duplicate tools for seamless infinite scroll (4x for smoother loop)
  const duplicatedTools = [...tools, ...tools, ...tools, ...tools];

  return (
    <div className="relative py-3 overflow-hidden w-screen left-1/2 right-1/2 -ml-[50vw] -mr-[50vw]">
      {/* Scrolling Container - infinite seamless */}
      <div className="flex gap-4 animate-scroll-left" style={{ width: 'max-content' }}>
        {duplicatedTools.map((tool, index) => (
          <ToolCard key={`${tool.name}-${index}`} tool={tool} />
        ))}
      </div>
    </div>
  );
};

export default LiveToolStrip;
