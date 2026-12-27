
const frenchPositions: [number, number, number][] = [
  [-22, 0, -15],
  [-17, 0, -15],
  [-7, 0, -15],
  [-2, 0, -15],
  [-23, 0, -10],
  [-23, 0, -3],
  [-23, 0, 4],
  [-22, 0, 15],
  [-17, 0, 15],
  [-8, 0, 10],
];

const americanPositions: [number, number, number][] = [
  [2, 0, -15],
  [7, 0, -15],
  [17, 0, -15],
  [22, 0, -15],
  [23, 0, -10],
  [23, 0, -3],
  [23, 0, 4],
  [8, 0, 10],
  [17, 0, 15],
  [22, 0, 15],
];

const SCALE = 3;

export function exhibitPosition(
  index: number
): [number, number, number] {
  const i = index % 20;

  const position =
    i < 10
      ? frenchPositions[i]
      : americanPositions[i - 10];

  return [
    position[0] * SCALE,
    position[1] * SCALE,
    position[2] * SCALE,
  ];
}
