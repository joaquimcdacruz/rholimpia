export function computeCandidateJobMatch(
  candidate: {
    desiredRole?: string;
    city?: string;
    skills?: string[];
  } | null,
  job: {
    title: string;
    city: string;
    category: string;
    requirements: string[];
    description: string;
  }
): { score: number; matchedCriteria: string[] } {
  if (!candidate) return { score: 50, matchedCriteria: ['Perfil padrão'] };

  let score = 40;
  const matchedCriteria: string[] = [];

  const candRole = (candidate.desiredRole || '').trim().toLowerCase();
  const jobTitle = job.title.toLowerCase();
  const jobCat = job.category.toLowerCase();

  if (candRole && (jobTitle.includes(candRole) || candRole.includes(jobTitle) || jobCat.includes(candRole))) {
    score += 35;
    matchedCriteria.push('Cargo ou setor compatível');
  } else {
    score += 15;
  }

  const candCity = (candidate.city || 'olímpia').trim().toLowerCase();
  const jobCity = job.city.trim().toLowerCase();
  if (candCity && jobCity && (candCity.includes(jobCity) || jobCity.includes(candCity))) {
    score += 15;
    matchedCriteria.push(`Reside em ${job.city}`);
  }

  const candSkills = (candidate.skills || []).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (candSkills.length > 0) {
    const jobBlob = `${job.description} ${job.requirements.join(' ')}`.toLowerCase();
    const matchedSkills = candSkills.filter((sk) => jobBlob.includes(sk));
    if (matchedSkills.length > 0) {
      score += Math.min(10, matchedSkills.length * 3);
      matchedCriteria.push(`${matchedSkills.length} competências compatíveis`);
    }
  }

  return {
    score: Math.min(98, Math.max(35, score)),
    matchedCriteria: matchedCriteria.length > 0 ? matchedCriteria : ['Oportunidade aberta na região'],
  };
}
