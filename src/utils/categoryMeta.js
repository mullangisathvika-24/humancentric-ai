export const CATEGORY_META = {
  academics: {
    label: 'Academics',
    badgeTone: 'cobalt',
    dotClass: 'bg-cobalt',
    barColor: '#315CDB',
    pillClass: 'bg-cobalt-soft text-cobalt-deep border-cobalt/20',
  },
  assignments: {
    label: 'Assignments',
    badgeTone: 'coral',
    dotClass: 'bg-coral',
    barColor: '#F07855',
    pillClass: 'bg-coral-soft text-coral-deep border-coral/25',
  },
  projects: {
    label: 'Projects',
    badgeTone: 'lime',
    dotClass: 'bg-[#7A9A2B]',
    barColor: '#92B43E',
    pillClass: 'bg-lime-soft text-lime-ink border-lime/60',
  },
  exams: {
    label: 'Exams',
    badgeTone: 'coral',
    dotClass: 'bg-[#C4452B]',
    barColor: '#C4452B',
    pillClass: 'bg-[#FBE6E1] text-[#9A2F19] border-[#E8B3A7]',
  },
  learning: {
    label: 'Learning',
    badgeTone: 'botanical',
    dotClass: 'bg-botanical',
    barColor: '#34785B',
    pillClass: 'bg-botanical-soft text-botanical border-botanical/20',
  },
  achievements: {
    label: 'Achievements',
    badgeTone: 'botanical',
    dotClass: 'bg-[#2C6B4F]',
    barColor: '#2C6B4F',
    pillClass: 'bg-botanical-soft text-botanical border-botanical/20',
  },
  challenges: {
    label: 'Challenges',
    badgeTone: 'neutral',
    dotClass: 'bg-[#8D6E48]',
    barColor: '#9C7A54',
    pillClass: 'bg-[#F3ECE1] text-[#6F5333] border-[#DFD2BE]',
  },
};

export function getCategoryMeta(category) {
  return (
    CATEGORY_META[category] || {
      label: category ? category.charAt(0).toUpperCase() + category.slice(1) : 'Note',
      badgeTone: 'neutral',
      dotClass: 'bg-ink-subtle',
      barColor: '#68675F',
      pillClass: 'bg-surface-muted text-ink-muted border-stone',
    }
  );
}

export function getStatusLabel(status) {
  if (status === 'completed') return 'Completed';
  if (status === 'in_progress') return 'In progress';
  if (status === 'pending') return 'Pending';
  return status || 'Recorded';
}
