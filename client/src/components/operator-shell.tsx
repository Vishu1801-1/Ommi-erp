import { useIsMobile } from "@/hooks/use-mobile";

interface OperatorShellProps {
  children: React.ReactNode;
  className?: string;
}

export function OperatorShell({ children, className = "" }: OperatorShellProps) {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div
        className={`operator-shell min-h-screen ${className}`}
        style={{
          background: "#0f0f0d",
          color: "#e8e5de",
        }}
      >
        {children}
      </div>
    );
  }

  return <div className={className}>{children}</div>;
}
