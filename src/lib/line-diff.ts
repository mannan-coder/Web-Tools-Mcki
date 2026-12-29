export const lcsDiff = (left: string, right: string) => {
    const a = left === '' ? [] : left.replace(/\r\n?/g, '\n').split('\n');
    const b = right === '' ? [] : right.replace(/\r\n?/g, '\n').split('\n');
    if ((a.length + 1) * (b.length + 1) > 160000) throw new Error('Inputs are too large for a line diff.');
    const matrix = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
    for (let row = a.length - 1; row >= 0; row--) for (let column = b.length - 1; column >= 0; column--) matrix[row][column] = a[row] === b[column] ? matrix[row + 1][column + 1] + 1 : Math.max(matrix[row + 1][column], matrix[row][column + 1]);
    const lines: string[] = [];
    let row = 0, column = 0;
    while (row < a.length && column < b.length) {
      if (a[row] === b[column]) { lines.push(`  ${a[row++]}`); column++; }
      else if (matrix[row + 1][column] >= matrix[row][column + 1]) lines.push(`- ${a[row++]}`);
      else lines.push(`+ ${b[column++]}`);
    }
    while (row < a.length) lines.push(`- ${a[row++]}`);
    while (column < b.length) lines.push(`+ ${b[column++]}`);
    return lines.join('\n');
  };
