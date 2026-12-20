import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHeader = ({ title, subtitle, children }: PageHeaderProps) => {
  return (
    <header className="flex shrink-0 items-end justify-between px-6 pt-10 pb-4">
      <div>
        <h1 className="font-titulo text-3xl leading-none font-bold text-white uppercase">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs text-texto-suave">{subtitle}</p>
        )}
      </div>
      <div className="flex gap-2">{children}</div>
    </header>
  );
};

export default PageHeader;
