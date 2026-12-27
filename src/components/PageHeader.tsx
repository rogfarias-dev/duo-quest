import type { ReactNode } from "react";

interface PageHeaderProps {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

const PageHeader = ({ title, subtitle, children }: PageHeaderProps) => {
  return (
    <header className="flex shrink-0 items-end justify-between gap-3 px-4 pt-6 pb-4">
      <div>
        <h1 className="font-titulo text-[2rem] leading-none font-bold tracking-tight text-white uppercase">
          {title}
        </h1>
        {subtitle && (
          <p className="mt-1.5 text-[13px] font-medium text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.9)]">{subtitle}</p>
        )}
      </div>
      <div className="flex gap-1.5">{children}</div>
    </header>
  );
};

export default PageHeader;
