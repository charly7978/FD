interface OpportunityScoreProps {
  score: number;
  size?: 'sm' | 'md' | 'lg';
}

export function OpportunityScore({ score, size = 'md' }: OpportunityScoreProps) {
  const rounded = Math.round(score);
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (rounded / 100) * circumference;

  const getColor = () => {
    if (rounded >= 70) return { stroke: '#059669', text: 'text-emerald-700', bg: 'bg-emerald-50' };
    if (rounded >= 55) return { stroke: '#2563eb', text: 'text-blue-700', bg: 'bg-blue-50' };
    if (rounded >= 35) return { stroke: '#d97706', text: 'text-amber-700', bg: 'bg-amber-50' };
    return { stroke: '#6b7280', text: 'text-gray-600', bg: 'bg-gray-50' };
  };

  const dims = {
    sm: { w: 'w-10 h-10', font: 'text-xs' },
    md: { w: 'w-14 h-14', font: 'text-sm' },
    lg: { w: 'w-20 h-20', font: 'text-xl' },
  };

  const color = getColor();

  return (
    <div className={`relative ${dims[size].w} flex items-center justify-center`}>
      <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 40 40">
        <circle
          cx="20" cy="20" r="18"
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="3"
        />
        <circle
          cx="20" cy="20" r="18"
          fill="none"
          stroke={color.stroke}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ transition: 'stroke-dashoffset 1s ease-out' }}
        />
      </svg>
      <span className={`font-bold ${dims[size].font} ${color.text}`}>
        {rounded}
      </span>
    </div>
  );
}
