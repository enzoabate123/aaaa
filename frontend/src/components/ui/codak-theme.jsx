import React from 'react';
import { cn } from '../../lib/utils';

// Componentes de UI com estilo Codak (estilo Call of Duty)
export const CodakCard = ({ children, className, ...props }) => {
  return (
    <div 
      className={cn(
        "relative bg-black/80 border border-orange-500/30 rounded-md overflow-hidden",
        "before:absolute before:inset-0 before:bg-gradient-to-b before:from-gray-800/20 before:to-transparent before:pointer-events-none",
        "after:absolute after:inset-0 after:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iMiIgaGVpZ2h0PSIyIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIiBwYXR0ZXJuVHJhbnNmb3JtPSJyb3RhdGUoOTApIj48cmVjdCB3aWR0aD0iMSIgaGVpZ2h0PSIxIiBmaWxsPSIjMDAwIiBmaWxsLW9wYWNpdHk9IjAuMDUiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjcGF0dGVybikiLz48L3N2Zz4=')] after:opacity-30 after:pointer-events-none",
        "shadow-lg shadow-orange-500/5",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CodakButton = ({ children, variant = "default", className, ...props }) => {
  const variants = {
    default: "bg-orange-500 hover:bg-orange-600 text-white",
    outline: "bg-transparent border border-orange-500/50 text-orange-500 hover:bg-orange-500/10",
    secondary: "bg-gray-700 hover:bg-gray-600 text-white",
    ghost: "bg-transparent hover:bg-orange-500/10 text-orange-500",
    destructive: "bg-red-600 hover:bg-red-700 text-white",
  };

  return (
    <button
      className={cn(
        "relative px-4 py-2 rounded font-medium text-sm uppercase tracking-wider transition-all",
        "before:absolute before:inset-0 before:bg-gradient-to-b before:from-white/10 before:to-transparent before:pointer-events-none",
        "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[1px] after:bg-gradient-to-r after:from-transparent after:via-orange-500/50 after:to-transparent after:opacity-0 hover:after:opacity-100 after:transition-opacity",
        "shadow-sm shadow-orange-500/10",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
};

export const CodakHeading = ({ children, level = 1, className, ...props }) => {
  const Tag = `h${level}`;
  
  return (
    <Tag
      className={cn(
        "font-bold uppercase tracking-wider text-white",
        "relative inline-block",
        "after:absolute after:bottom-0 after:left-0 after:right-0 after:h-[2px] after:bg-gradient-to-r after:from-transparent after:via-orange-500 after:to-transparent",
        level === 1 && "text-3xl mb-4",
        level === 2 && "text-2xl mb-3",
        level === 3 && "text-xl mb-2",
        className
      )}
      {...props}
    >
      {children}
    </Tag>
  );
};

export const CodakInput = ({ className, ...props }) => {
  return (
    <input
      className={cn(
        "bg-gray-900/80 border border-gray-700 text-white rounded-sm px-3 py-2",
        "focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50",
        "placeholder:text-gray-500",
        "transition-all duration-200",
        className
      )}
      {...props}
    />
  );
};

export const CodakBadge = ({ children, variant = "default", className, ...props }) => {
  const variants = {
    default: "bg-orange-500/20 text-orange-400",
    secondary: "bg-gray-700 text-gray-300",
    outline: "bg-transparent border border-orange-500/50 text-orange-500",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 rounded-sm text-xs font-medium uppercase tracking-wider",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};

export const CodakContainer = ({ children, className, ...props }) => {
  return (
    <div 
      className={cn(
        "relative p-6 bg-gray-900/80 rounded-md",
        "before:absolute before:inset-0 before:bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiPjxkZWZzPjxwYXR0ZXJuIGlkPSJwYXR0ZXJuIiB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHBhdHRlcm5Vbml0cz0idXNlclNwYWNlT25Vc2UiIHBhdHRlcm5UcmFuc2Zvcm09InJvdGF0ZSg0NSkiPjxyZWN0IHdpZHRoPSIxIiBoZWlnaHQ9IjEiIGZpbGw9IiNmZmYiIGZpbGwtb3BhY2l0eT0iMC4wMiIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNwYXR0ZXJuKSIvPjwvc3ZnPg==')] before:opacity-20 before:pointer-events-none",
        "border border-gray-800",
        "shadow-lg shadow-black/30",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CodakSection = ({ children, title, className, ...props }) => {
  return (
    <section className={cn("space-y-4", className)} {...props}>
      {title && (
        <div className="flex items-center space-x-2">
          <div className="w-1 h-5 bg-orange-500"></div>
          <h2 className="text-xl font-bold uppercase tracking-wider text-white">{title}</h2>
        </div>
      )}
      {children}
    </section>
  );
};

// Efeitos visuais
export const Scanlines = () => (
  <div className="scanlines pointer-events-none fixed inset-0 z-50 opacity-10"></div>
);

export const HolographicGlobe = ({ className }) => (
  <div className={cn("holographic-globe pointer-events-none", className)}></div>
);

// Estilos para tabelas
export const CodakTable = ({ children, className, ...props }) => {
  return (
    <div className="relative overflow-x-auto">
      <table 
        className={cn(
          "w-full text-sm text-left text-gray-300",
          "border-collapse",
          className
        )}
        {...props}
      >
        {children}
      </table>
    </div>
  );
};

export const CodakTableHeader = ({ children, className, ...props }) => {
  return (
    <thead 
      className={cn(
        "text-xs uppercase bg-gray-800 text-gray-400 border-b border-gray-700",
        className
      )}
      {...props}
    >
      {children}
    </thead>
  );
};

export const CodakTableBody = ({ children, className, ...props }) => {
  return (
    <tbody className={className} {...props}>
      {children}
    </tbody>
  );
};

export const CodakTableRow = ({ children, className, isHeader, ...props }) => {
  return (
    <tr 
      className={cn(
        "border-b border-gray-800 hover:bg-gray-800/50",
        className
      )}
      {...props}
    >
      {children}
    </tr>
  );
};

export const CodakTableCell = ({ children, className, isHeader, ...props }) => {
  return isHeader ? (
    <th 
      className={cn(
        "px-4 py-3 font-medium",
        className
      )}
      {...props}
    >
      {children}
    </th>
  ) : (
    <td 
      className={cn(
        "px-4 py-3",
        className
      )}
      {...props}
    >
      {children}
    </td>
  );
};