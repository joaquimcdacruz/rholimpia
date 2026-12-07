import { useEffect, useMemo } from 'react';
import type { Job } from '../types';
import { PORTAL_BRAND } from '../data/iquegamiStores';

interface JobsJsonLdProps {
  focusedJob?: Job | null;
  careerCompany?: { companyName: string; description: string; logoUrl?: string; city: string } | null;
  activeJobs: Job[];
}

export function JobsJsonLd({ focusedJob, careerCompany, activeJobs }: JobsJsonLdProps) {
  useEffect(() => {
    let title = `${PORTAL_BRAND.name} — Portal de Empresas & Oportunidades`;
    let description =
      'Conectando empresas e talentos em Olímpia e região. Mural de vagas, currículo digital, triagem de RH e oportunidades em todo o interior paulista.';
    let imageUrl = '/pwa-512x512.png';

    let canonicalUrl = `${PORTAL_BRAND.website}/`;

    if (focusedJob) {
      title = `${focusedJob.title} em ${focusedJob.company} (${focusedJob.city}, SP) — ${PORTAL_BRAND.name}`;
      description = `Candidate-se a ${focusedJob.title} em ${focusedJob.company} (${focusedJob.city}, SP). Salário: ${focusedJob.salaryDisplay}. ${focusedJob.description.slice(0, 160)}...`;
      if (focusedJob.companyLogoUrl) imageUrl = focusedJob.companyLogoUrl;
      canonicalUrl = `${PORTAL_BRAND.website}/?vaga=${encodeURIComponent(focusedJob.id)}`;
    } else if (careerCompany) {
      title = `Vagas em ${careerCompany.companyName} (${careerCompany.city}, SP) — ${PORTAL_BRAND.name}`;
      description = careerCompany.description;
      if (careerCompany.logoUrl) imageUrl = careerCompany.logoUrl;
    }

    document.title = title;

    const setMetaTag = (attrName: 'name' | 'property', key: string, content: string) => {
      let el = document.querySelector(`meta[${attrName}="${key}"]`);
      if (!el) {
        el = document.createElement('meta');
        el.setAttribute(attrName, key);
        document.head.appendChild(el);
      }
      el.setAttribute('content', content);
    };

    const resolvedImage = imageUrl.startsWith('/')
      ? `${PORTAL_BRAND.website}${imageUrl}`
      : imageUrl;

    setMetaTag('name', 'description', description);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    setMetaTag('property', 'og:image', resolvedImage);
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    setMetaTag('name', 'twitter:image', resolvedImage);
  }, [focusedJob, careerCompany, activeJobs]);

  const jsonLdData = useMemo(() => {
    if (focusedJob) {
      return {
        '@context': 'https://schema.org',
        '@type': 'JobPosting',
        title: focusedJob.title,
        description: focusedJob.description,
        datePosted: focusedJob.createdAt,
        validThrough: focusedJob.expiresAt,
        employmentType: focusedJob.contractType === 'CLT' ? 'FULL_TIME' : 'OTHER',
        url: `${PORTAL_BRAND.website}/?vaga=${encodeURIComponent(focusedJob.id)}`,
        hiringOrganization: {
          '@type': 'Organization',
          name: focusedJob.company,
          sameAs: PORTAL_BRAND.website,
          logo: focusedJob.companyLogoUrl,
        },
        jobLocation: {
          '@type': 'Place',
          address: {
            '@type': 'PostalAddress',
            addressLocality: focusedJob.city,
            addressRegion: 'SP',
            addressCountry: 'BR',
            streetAddress: focusedJob.neighborhood,
          },
        },
        baseSalary:
          focusedJob.salaryMin || focusedJob.salaryMax
            ? {
                '@type': 'MonetaryAmount',
                currency: 'BRL',
                value: {
                  '@type': 'QuantitativeValue',
                  minValue: focusedJob.salaryMin ?? undefined,
                  maxValue: focusedJob.salaryMax ?? undefined,
                  unitText: 'MONTH',
                },
              }
            : undefined,
      };
    }

    return {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      itemListElement: activeJobs.slice(0, 20).map((job, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        item: {
          '@type': 'JobPosting',
          title: job.title,
          description: job.description.slice(0, 200),
          datePosted: job.createdAt,
          hiringOrganization: {
            '@type': 'Organization',
            name: job.company,
          },
          jobLocation: {
            '@type': 'Place',
            address: {
              '@type': 'PostalAddress',
              addressLocality: job.city,
              addressRegion: 'SP',
            },
          },
        },
      })),
    };
  }, [focusedJob, activeJobs]);

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdData) }}
    />
  );
}
