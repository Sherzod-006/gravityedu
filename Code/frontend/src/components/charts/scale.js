/** Son o‘qi: 0 dan boshlanadi, 1, 2 yoki 5 ga karrali butun qadam, ko‘pi bilan 5 ta chiziq. */
export function ticks(max) {
  const rough = Math.max(max, 1) / 4
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = Math.max(1, [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough))
  return Array.from({ length: Math.ceil(Math.max(max, 1) / step) + 1 }, (_, i) => i * step)
}
