export type UrgencyLevel = 'expired' | 'soon' | 'ok';

export const URGENCY_COLORS: Record<UrgencyLevel, { bg: string; text: string; border: string }> = {
  expired: { bg: '#FFEBEE', text: '#C62828', border: '#EF9A9A' },
  soon:    { bg: '#FFF8E1', text: '#E65100', border: '#FFE082' },
  ok:      { bg: '#E8F5E9', text: '#2E7D32', border: '#A5D6A7' },
};

export const COLORS = {
  primary:    '#4CAF50',
  background: '#F5F5F5',
  card:       '#FFFFFF',
  text:       '#212121',
  textMuted:  '#757575',
  border:     '#E0E0E0',
  danger:     '#F44336',
};
