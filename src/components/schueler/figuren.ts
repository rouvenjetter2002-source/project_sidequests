/** Höhe jeder Säule einer Figur: die erste ist die Startgrösse, alle weiteren haben so viele Teile, wie jedes Mal dazukommen */
export function saeulenVon(zahlen: number[], figur: number): number[] {
  const dazu = zahlen.length > 1 ? zahlen[1] - zahlen[0] : 0
  return Array.from({ length: figur + 1 }, (_, k) => (k === 0 ? zahlen[0] : dazu))
}
