import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getDomainConceptCount, getPublishedDomains } from '../lib/content/repository';
import { SeoHead } from '../components/layout/SeoHead';
import { Breadcrumbs } from '../components/layout/Breadcrumbs';
import { DomainIcon } from '../components/ui/DomainIcon';

export const DomainsPage: React.FC = () => {
  const domains = getPublishedDomains();

  return (
    <div className="container" style={{ paddingBlock: 'var(--space-8)' }}>
      <SeoHead
        title="Knowledge Domains"
        description="Browse all ten Knowverse domains including Technology, Mathematics, Science, Philosophy, Psychology, History, Geography, Economics, Art & Culture, and Nature."
        canonicalPath="/domains"
      />
      <Breadcrumbs items={[{ label: 'Domains' }]} />

      <div className="page-header" style={{ paddingTop: 0 }}>
        <h1>Knowledge domains</h1>
        <p>
          Explore human knowledge organized across ten disciplines. Knowverse prioritizes verified
          depth over empty placeholders—Technology is our complete initial vertical slice with
          cross-disciplinary bridges into Mathematics, Science, Philosophy, Psychology, and History.
        </p>
      </div>

      <div className="two-col-grid">
        {domains.map((domain) => {
          const count = getDomainConceptCount(domain.id);
          return (
            <Link
              key={domain.id}
              to={`/domains/${domain.slug}`}
              className="surface-card stack-3"
            >
              <div className="row-between">
                <div className="row-wrap" style={{ gap: '0.75rem' }}>
                  <div className="domain-icon-wrap">
                    <DomainIcon icon={domain.icon} size={20} color={domain.color} />
                  </div>
                  <div>
                    <h2 style={{ fontSize: '1.25rem' }}>{domain.name}</h2>
                    <span className="domain-count">
                      {count > 0
                        ? `${count} published ${count === 1 ? 'concept' : 'concepts'}`
                        : 'Expansion planned'}
                    </span>
                  </div>
                </div>
                <ArrowRight size={17} color="var(--muted)" aria-hidden="true" />
              </div>

              <p style={{ fontSize: '0.9375rem' }}>{domain.description}</p>

              <div className="row-wrap">
                {domain.subdomains.map((sd) => (
                  <span key={sd.id} className="badge">
                    {sd.name}
                  </span>
                ))}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};
