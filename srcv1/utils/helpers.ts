// CAMINHO: frontend/src/utils/helpers.ts
export const formatDate = (date: string) => {
  return new Date(date).toLocaleDateString('pt-MZ', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const truncate = (text: string, length: number = 100) => {
  if (text.length <= length) return text;
  return text.slice(0, length) + '…';
};