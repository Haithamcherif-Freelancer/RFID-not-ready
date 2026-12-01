import React from 'react';
import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function PageHeader({ title, description, breadcrumbs = [], actions = null, badge = null }) {
  return (
    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-6 pt-1 border-b border-white/[0.07]">
      <div>
        {breadcrumbs.length > 0 && (
          <nav className="flex items-center gap-1.5 text-xs text-[#8E8E98] mb-2 font-medium">
            <Link to="/" className="hover:text-[#D2F822] transition-colors">
              Home
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={crumb.label || idx}>
                <ChevronRight className="h-3 w-3 text-[#5A5A65]" />
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-[#D2F822] transition-colors">
                    {crumb.label}
                  </Link>
                ) : (
                  <span className="text-[#F4F4F6] font-semibold">{crumb.label}</span>
                )}
              </React.Fragment>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-3">
          <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-[#F4F4F6] font-sans">
            {title}
          </h1>
          {badge && <div>{badge}</div>}
        </div>

        {description && (
          <p className="mt-1 text-sm text-[#8E8E98] max-w-3xl">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          {actions}
        </div>
      )}
    </div>
  );
}
