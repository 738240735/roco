const TEMPLATE_SIZE = 32

const createTemplateFromString = (str) => {
  const data = new Uint8Array(TEMPLATE_SIZE * TEMPLATE_SIZE)
  const lines = str.split('\n').filter(line => line.trim())
  const patternHeight = lines.length
  const patternWidth = Math.max(...lines.map(line => line.length))
  
  const scaleX = TEMPLATE_SIZE / patternWidth
  const scaleY = TEMPLATE_SIZE / patternHeight
  
  for (let ty = 0; ty < TEMPLATE_SIZE; ty++) {
    for (let tx = 0; tx < TEMPLATE_SIZE; tx++) {
      const py = Math.floor(ty / scaleY)
      const px = Math.floor(tx / scaleX)
      const idx = ty * TEMPLATE_SIZE + tx
      if (py >= 0 && py < patternHeight && px >= 0 && px < lines[py].length) {
        data[idx] = lines[py][px] === '#' ? 1 : 0
      } else {
        data[idx] = 0
      }
    }
  }
  return data
}

const TEMPLATES = {
  A: {
    data: createTemplateFromString(`
      ........
      ..##....
      .####...
      .####...
      .##.##..
      .##.##..
      .####...
      ........
    `),
    type: 'single',
    letter: 'A'
  },
  B: {
    data: createTemplateFromString(`
      ........
      .#####..
      .##..##.
      .#####..
      .##..##.
      .##..##.
      .#####..
      ........
    `),
    type: 'single',
    letter: 'B'
  },
  C: {
    data: createTemplateFromString(`
      ........
      ..####..
      .##..##.
      .##.....
      .##.....
      .##..##.
      ..####..
      ........
    `),
    type: 'single',
    letter: 'C'
  },
  D: {
    data: createTemplateFromString(`
      ........
      .#####..
      .##..##.
      .##..##.
      .##..##.
      .##..##.
      .#####..
      ........
    `),
    type: 'single',
    letter: 'D'
  },
  E: {
    data: createTemplateFromString(`
      ........
      .######.
      .##.....
      .####...
      .##.....
      .##.....
      .######.
      ........
    `),
    type: 'single',
    letter: 'E'
  },
  F: {
    data: createTemplateFromString(`
      ........
      .######.
      .##.....
      .####...
      .##.....
      .##.....
      .##.....
      ........
    `),
    type: 'single',
    letter: 'F'
  },
  G: {
    data: createTemplateFromString(`
      ........
      ..####..
      .##..##.
      .##.....
      .##..##.
      .##..##.
      ..####..
      ........
    `),
    type: 'single',
    letter: 'G'
  },
  H: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .##..##.
      .######.
      .##..##.
      .##..##.
      .##..##.
      ........
    `),
    type: 'single',
    letter: 'H'
  },
  I: {
    data: createTemplateFromString(`
      ........
      ...##...
      ...##...
      ...##...
      ...##...
      ...##...
      ...##...
      ........
    `),
    type: 'single',
    letter: 'I'
  },
  J: {
    data: createTemplateFromString(`
      ........
      .....##.
      .....##.
      .....##.
      .##..##.
      ..####..
      ....##..
      ........
    `),
    type: 'single',
    letter: 'J'
  },
  K: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .##.##..
      .#####..
      .##.##..
      .##..##.
      .##...##
      ........
    `),
    type: 'single',
    letter: 'K'
  },
  L: {
    data: createTemplateFromString(`
      ........
      .##.....
      .##.....
      .##.....
      .##.....
      .##.....
      .######.
      ........
    `),
    type: 'single',
    letter: 'L'
  },
  M: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .#######
      .##..##.
      .##..##.
      .##..##.
      .##..##.
      ........
    `),
    type: 'single',
    letter: 'M'
  },
  N: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .###.##.
      .####.##
      .##.####
      .##..###
      .##..##.
      ........
    `),
    type: 'single',
    letter: 'N'
  },
  O: {
    data: createTemplateFromString(`
      ........
      ..####..
      .##..##.
      .##..##.
      .##..##.
      .##..##.
      ..####..
      ........
    `),
    type: 'single',
    letter: 'O'
  },
  P: {
    data: createTemplateFromString(`
      ........
      .######.
      .##..##.
      .######.
      .##.....
      .##.....
      .##.....
      ........
    `),
    type: 'single',
    letter: 'P'
  },
  Q: {
    data: createTemplateFromString(`
      ........
      ..####..
      .##..##.
      .##..##.
      .##..##.
      ..####..
      .....##.
      ........
    `),
    type: 'single',
    letter: 'Q'
  },
  R: {
    data: createTemplateFromString(`
      ........
      .######.
      .##..##.
      .######.
      .##..##.
      .##..##.
      .##..##.
      ........
    `),
    type: 'single',
    letter: 'R'
  },
  S: {
    data: createTemplateFromString(`
      ........
      ..####..
      .##.....
      ..####..
      .....##.
      ..####..
      .##.....
      ..####..
    `),
    type: 'single',
    letter: 'S'
  },
  T: {
    data: createTemplateFromString(`
      ........
      ########
      ...##...
      ...##...
      ...##...
      ...##...
      ...##...
      ........
    `),
    type: 'single',
    letter: 'T'
  },
  U: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .##..##.
      .##..##.
      .##..##.
      .##..##.
      ..####..
      ........
    `),
    type: 'single',
    letter: 'U'
  },
  V: {
    data: createTemplateFromString(`
      ........
      .##..##.
      ..##.##.
      ...####.
      ....##..
      ....##..
      ....##..
      ........
    `),
    type: 'single',
    letter: 'V'
  },
  W: {
    data: createTemplateFromString(`
      ........
      .##..##.
      .##..##.
      .#######
      .##..##.
      .##..##.
      .##..##.
      ........
    `),
    type: 'single',
    letter: 'W'
  },
  X: {
    data: createTemplateFromString(`
      ........
      .##..##.
      ..##.##.
      ...####.
      ..##.##.
      .##..##.
      ..##.##.
      ...####.
    `),
    type: 'single',
    letter: 'X'
  },
  Y: {
    data: createTemplateFromString(`
      ........
      ..##..##
      ...##.##
      ....####
      ....##..
      ....##..
      ....##..
      ........
    `),
    type: 'single',
    letter: 'Y'
  },
  Z: {
    data: createTemplateFromString(`
      ........
      .######.
      .....##.
      ....##..
      ...##...
      ..##....
      .######.
      ........
    `),
    type: 'single',
    letter: 'Z'
  },
  SPACE: {
    data: createTemplateFromString(`
      ........
      ........
      ........
      ........
      ........
      ........
      ........
      ........
    `),
    type: 'single',
    letter: ' '
  }
}

module.exports = {
  TEMPLATES,
  TEMPLATE_SIZE
}