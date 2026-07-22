const { TEMPLATES, TEMPLATE_SIZE } = require('./cipher-template.js')
const { WORD_SET, HIGH_FREQUENCY_WORDS } = require('./cipher-wordlist.js')

const grayscale = (r, g, b) => {
  return 0.299 * r + 0.587 * g + 0.114 * b
}

const otsuThreshold = (grayData, width, height) => {
  let histogram = new Uint32Array(256).fill(0)
  for (let i = 0; i < grayData.length; i++) {
    histogram[grayData[i]]++
  }

  let total = width * height
  let sum = 0
  for (let i = 0; i < 256; i++) {
    sum += i * histogram[i]
  }

  let sumB = 0
  let weightB = 0
  let maxVariance = 0
  let threshold = 128

  for (let i = 0; i < 256; i++) {
    weightB += histogram[i]
    if (weightB === 0) continue

    let weightF = total - weightB
    if (weightF === 0) break

    sumB += i * histogram[i]
    let meanB = sumB / weightB
    let meanF = (sum - sumB) / weightF
    let variance = weightB * weightF * Math.pow(meanB - meanF, 2)

    if (variance > maxVariance) {
      maxVariance = variance
      threshold = i
    }
  }

  return threshold
}

const getBinaryData = (imageData) => {
  const { data, width, height } = imageData
  const grayData = []
  for (let i = 0; i < data.length; i += 4) {
    grayData.push(grayscale(data[i], data[i + 1], data[i + 2]))
  }

  const threshold = otsuThreshold(grayData, width, height)
  const binaryData = new Uint8Array(width * height)

  for (let i = 0; i < grayData.length; i++) {
    binaryData[i] = grayData[i] < threshold ? 1 : 0
  }

  return { binaryData, width, height }
}

const horizontalProjection = (binaryData, width, height) => {
  const projection = []
  for (let y = 0; y < height; y++) {
    let sum = 0
    for (let x = 0; x < width; x++) {
      sum += binaryData[y * width + x]
    }
    projection.push(sum)
  }
  return projection
}

const verticalProjection = (binaryData, width, height) => {
  const projection = []
  for (let x = 0; x < width; x++) {
    let sum = 0
    for (let y = 0; y < height; y++) {
      sum += binaryData[y * width + x]
    }
    projection.push(sum)
  }
  return projection
}

const segmentLines = (binaryData, width, height) => {
  const projection = horizontalProjection(binaryData, width, height)
  const lines = []
  let lineStart = -1

  for (let y = 0; y < height; y++) {
    if (projection[y] > 0 && lineStart === -1) {
      lineStart = y
    } else if (projection[y] === 0 && lineStart !== -1) {
      lines.push({ start: lineStart, end: y })
      lineStart = -1
    }
  }

  if (lineStart !== -1) {
    lines.push({ start: lineStart, end: height })
  }

  return lines
}

const segmentCharacters = (binaryData, width, height, line) => {
  const lineHeight = line.end - line.start
  const lineData = new Uint8Array(width * lineHeight)

  for (let y = 0; y < lineHeight; y++) {
    for (let x = 0; x < width; x++) {
      lineData[y * width + x] = binaryData[(line.start + y) * width + x]
    }
  }

  const projection = verticalProjection(lineData, width, lineHeight)
  const chars = []
  let charStart = -1
  let charWidthSum = 0
  let charCount = 0

  for (let x = 0; x < width; x++) {
    if (projection[x] > 0 && charStart === -1) {
      charStart = x
    } else if (projection[x] === 0 && charStart !== -1) {
      const charWidth = x - charStart
      charWidthSum += charWidth
      charCount++
      chars.push({ start: charStart, end: x })
      charStart = -1
    }
  }

  if (charStart !== -1) {
    const charWidth = width - charStart
    charWidthSum += charWidth
    charCount++
    chars.push({ start: charStart, end: width })
  }

  const avgCharWidth = charCount > 0 ? charWidthSum / charCount : 0
  const result = []
  let lastEnd = 0

  for (const char of chars) {
    const gap = char.start - lastEnd
    if (gap > avgCharWidth * 1.5) {
      result.push({ type: 'space' })
    }
    result.push({ type: 'char', rect: char })
    lastEnd = char.end
  }

  return result
}

const extractCharData = (binaryData, width, height, line, charRect) => {
  const charWidth = charRect.end - charRect.start
  const charHeight = line.end - line.start
  const charData = new Uint8Array(TEMPLATE_SIZE * TEMPLATE_SIZE)

  const scaleX = TEMPLATE_SIZE / charWidth
  const scaleY = TEMPLATE_SIZE / charHeight

  for (let ty = 0; ty < TEMPLATE_SIZE; ty++) {
    for (let tx = 0; tx < TEMPLATE_SIZE; tx++) {
      const sx = Math.floor(tx / scaleX)
      const sy = Math.floor(ty / scaleY)
      const srcX = charRect.start + sx
      const srcY = line.start + sy

      if (srcX >= 0 && srcX < width && srcY >= 0 && srcY < height) {
        charData[ty * TEMPLATE_SIZE + tx] = binaryData[srcY * width + srcX]
      } else {
        charData[ty * TEMPLATE_SIZE + tx] = 0
      }
    }
  }

  return charData
}

const calculateHammingDistance = (data1, data2) => {
  let distance = 0
  for (let i = 0; i < data1.length; i++) {
    if (data1[i] !== data2[i]) {
      distance++
    }
  }
  return distance
}

const calculateSimilarity = (charData, templateData) => {
  let match = 0
  let total = 0
  for (let i = 0; i < charData.length; i++) {
    if (charData[i] === 1 || templateData[i] === 1) {
      total++
      if (charData[i] === templateData[i]) {
        match++
      }
    }
  }
  return total > 0 ? match / total : 0
}

const matchTemplate = (charData) => {
  let bestMatch = null
  let maxSimilarity = 0

  for (const [key, template] of Object.entries(TEMPLATES)) {
    const similarity = calculateSimilarity(charData, template.data)
    if (similarity > maxSimilarity) {
      maxSimilarity = similarity
      bestMatch = key
    }
  }

  if (maxSimilarity < 0.6) {
    return null
  }

  return bestMatch
}

const resolveAmbiguity = (rawResult) => {
  const result = []
  const multiIndices = []

  for (let i = 0; i < rawResult.length; i++) {
    const item = rawResult[i]
    if (item === 'CK' || item === 'VW') {
      result.push({ type: 'multi', key: item, index: i })
      multiIndices.push(i)
    } else {
      result.push({ type: 'single', letter: item === 'SPACE' ? ' ' : TEMPLATES[item].letter })
    }
  }

  if (multiIndices.length === 0) {
    return result.map(r => r.letter).join('')
  }

  for (const idx of multiIndices) {
    const item = result[idx]
    const options = TEMPLATES[item.key].options
    let bestOption = options[0]

    for (const option of options) {
      const testResult = [...result]
      testResult[idx] = { type: 'single', letter: option }

      let wordStart = idx
      while (wordStart > 0 && testResult[wordStart - 1].letter !== ' ') {
        wordStart--
      }

      let wordEnd = idx
      while (wordEnd < testResult.length && testResult[wordEnd].letter !== ' ') {
        wordEnd++
      }

      const word = testResult.slice(wordStart, wordEnd).map(r => r.letter).join('')

      if (WORD_SET.has(word)) {
        bestOption = option
        break
      }

      if (HIGH_FREQUENCY_WORDS.has(word)) {
        bestOption = option
        break
      }
    }

    result[idx] = { type: 'single', letter: bestOption }
  }

  return result.map(r => r.letter).join('')
}

const decodeImage = (imageData) => {
  const { binaryData, width, height } = getBinaryData(imageData)
  const lines = segmentLines(binaryData, width, height)

  const rawResult = []

  for (const line of lines) {
    const chars = segmentCharacters(binaryData, width, height, line)

    for (const char of chars) {
      if (char.type === 'space') {
        rawResult.push('SPACE')
      } else {
        const charData = extractCharData(binaryData, width, height, line, char.rect)
        const match = matchTemplate(charData)
        if (match) {
          rawResult.push(match)
        }
      }
    }
    rawResult.push('SPACE')
  }

  return rawResult
}

const countPixels = (binaryData, width, height, line, charRect) => {
  let count = 0
  for (let y = line.start; y < line.end; y++) {
    for (let x = charRect.start; x < charRect.end; x++) {
      if (binaryData[y * width + x] === 1) {
        count++
      }
    }
  }
  return count
}

const extractTemplatesFromReference = (imageData) => {
  const { binaryData, width, height } = getBinaryData(imageData)
  const lines = segmentLines(binaryData, width, height)
  
  const LETTER_MAPPING = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ '
  const extractedTemplates = {}
  let letterIndex = 0
  
  for (const line of lines) {
    const chars = segmentCharacters(binaryData, width, height, line)
    
    let i = 0
    while (i < chars.length && letterIndex < LETTER_MAPPING.length) {
      const char = chars[i]
      
      if (char.type === 'char') {
        const charWidth = char.rect.end - char.rect.start
        const charHeight = line.end - line.start
        const pixelCount = countPixels(binaryData, width, height, line, char.rect)
        
        if (charWidth < width * 0.08 && pixelCount < 50 && i + 1 < chars.length) {
          const nextChar = chars[i + 1]
          if (nextChar.type === 'char') {
            const nextWidth = nextChar.rect.end - nextChar.rect.start
            const nextPixelCount = countPixels(binaryData, width, height, line, nextChar.rect)
            
            if (nextWidth > charWidth || nextPixelCount > pixelCount * 1.5) {
              const letter = LETTER_MAPPING[letterIndex]
              const charData = extractCharData(binaryData, width, height, line, nextChar.rect)
              extractedTemplates[letter] = {
                data: charData,
                type: 'single',
                letter: letter === ' ' ? 'SPACE' : letter
              }
              letterIndex++
              i += 2
              continue
            }
          }
        }
        
        const letter = LETTER_MAPPING[letterIndex]
        const charData = extractCharData(binaryData, width, height, line, char.rect)
        extractedTemplates[letter] = {
          data: charData,
          type: 'single',
          letter: letter === ' ' ? 'SPACE' : letter
        }
        letterIndex++
      }
      
      i++
    }
  }
  
  return extractedTemplates
}

const decodeWithTemplates = (imageData, customTemplates) => {
  const { binaryData, width, height } = getBinaryData(imageData)
  const lines = segmentLines(binaryData, width, height)
  
  const rawResult = []
  
  for (const line of lines) {
    const chars = segmentCharacters(binaryData, width, height, line)
    
    for (const char of chars) {
      if (char.type === 'space') {
        rawResult.push(' ')
      } else {
        const charData = extractCharData(binaryData, width, height, line, char.rect)
        let bestMatch = null
        let maxSimilarity = 0
        
        for (const [letter, template] of Object.entries(customTemplates)) {
          const similarity = calculateSimilarity(charData, template.data)
          if (similarity > maxSimilarity) {
            maxSimilarity = similarity
            bestMatch = template.letter === 'SPACE' ? ' ' : letter
          }
        }
        
        if (maxSimilarity >= 0.55 && bestMatch) {
        rawResult.push(bestMatch)
      }
      }
    }
    rawResult.push('\n')
  }
  
  return rawResult.join('').trim()
}

module.exports = {
  decodeImage,
  getBinaryData,
  segmentLines,
  segmentCharacters,
  matchTemplate,
  resolveAmbiguity,
  TEMPLATES,
  extractTemplatesFromReference,
  decodeWithTemplates
}
