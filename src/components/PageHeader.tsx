import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHeader = ({ title, subtitle, children }: PageHeaderProps) => {
  return (
    <header className="flex shrink-0 items-end justify-between px-5 pt-7 pb-3">
      <div>
        <h1 className="font-titulo text-2xl leading-none font-bold text-white uppercase">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1 text-xs text-texto-suave">{subtitle}</p>
        )}
      </div>
      <div className="flex gap-1.5">{children}</div>
    </header>
  );
};

export default PageHeader;
