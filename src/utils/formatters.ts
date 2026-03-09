export const toBitStream = (text: string): string => {
  return text
    .split('')
    .map((char) => char.charCodeAt(0).toString(2).padStart(8, '0'))
    .join(' ');
};

export const formatMac = (mac: string) => mac.toUpperCase();
export const formatIp = (ip: string) => ip;

export const getLayerColor = (layer: string) => {
  switch (layer) {
    case 'Application': return 'text-purple-600 bg-purple-50 border-purple-200';
    case 'Transport': return 'text-blue-600 bg-blue-50 border-blue-200';
    case 'Network': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
    case 'Link': return 'text-amber-600 bg-amber-50 border-amber-200';
    case 'Physical': return 'text-zinc-600 bg-zinc-50 border-zinc-200';
    default: return 'text-zinc-600 bg-zinc-50 border-zinc-200';
  }
};
