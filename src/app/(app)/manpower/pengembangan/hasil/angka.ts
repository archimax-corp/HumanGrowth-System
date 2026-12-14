export const persen = (a: number, b: number) => (b ? `${(Math.round((a / b) * 1000) / 10).toLocaleString('id-ID')}%` : 'Belum dinilai');
