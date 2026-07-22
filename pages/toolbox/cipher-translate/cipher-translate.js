Page({
  data: {
    imagePath: '',
    decodedText: '',
    showHistory: false,
    showReference: true,
    historyList: [],
    imageScale: 1,
    imageOffsetX: 0,
    imageOffsetY: 0,
    referenceTable: [
      { char: 'A', img: '/images/A.jpg' },
      { char: 'B', img: '/images/B.png' },
      { char: 'C/K', img: '/images/CK.png' },
      { char: 'D', img: '/images/D.png' },
      { char: 'E', img: '/images/E.png' },
      { char: 'F', img: '/images/F.png' },
      { char: 'G', img: '/images/G.png' },
      { char: 'H', img: '/images/H.png' },
      { char: 'I', img: '/images/I.png' },
      { char: 'J', img: '/images/J.png' },
      { char: 'K', img: '/images/CK.png' },
      { char: 'L', img: '/images/L.png' },
      { char: 'M', img: '/images/M.png' },
      { char: 'N', img: '/images/N.png' },
      { char: 'O', img: '/images/O.png' },
      { char: 'P', img: '/images/P.png' },
      { char: 'Q', img: '/images/Q.png' },
      { char: 'R', img: '/images/R.png' },
      { char: 'S', img: '/images/S.png' },
      { char: 'T', img: '/images/T.png' },
      { char: 'U', img: '/images/U.png' },
      { char: 'V/W', img: '/images/VW.png' },
      { char: 'X', img: '/images/X.png' },
      { char: 'Y', img: '/images/Y.png' },
      { char: 'Z', img: '/images/Z.png' }
    ],
    keyboardRows: [
      [
        { id: 'A', img: '/images/A.jpg', label: 'A', value: 'A' },
        { id: 'B', img: '/images/B.png', label: 'B', value: 'B' },
        { id: 'CK', img: '/images/CK.png', label: 'C/K', value: ['C', 'K'] },
        { id: 'D', img: '/images/D.png', label: 'D', value: 'D' },
        { id: 'E', img: '/images/E.png', label: 'E', value: 'E' },
        { id: 'F', img: '/images/F.png', label: 'F', value: 'F' },
        { id: 'G', img: '/images/G.png', label: 'G', value: 'G' }
      ],
      [
        { id: 'H', img: '/images/H.png', label: 'H', value: 'H' },
        { id: 'I', img: '/images/I.png', label: 'I', value: 'I' },
        { id: 'J', img: '/images/J.png', label: 'J', value: 'J' },
        { id: 'K', img: '/images/CK.png', label: 'K', value: 'K' },
        { id: 'L', img: '/images/L.png', label: 'L', value: 'L' },
        { id: 'M', img: '/images/M.png', label: 'M', value: 'M' },
        { id: 'N', img: '/images/N.png', label: 'N', value: 'N' }
      ],
      [
        { id: 'O', img: '/images/O.png', label: 'O', value: 'O' },
        { id: 'P', img: '/images/P.png', label: 'P', value: 'P' },
        { id: 'Q', img: '/images/Q.png', label: 'Q', value: 'Q' },
        { id: 'R', img: '/images/R.png', label: 'R', value: 'R' },
        { id: 'S', img: '/images/S.png', label: 'S', value: 'S' },
        { id: 'T', img: '/images/T.png', label: 'T', value: 'T' },
        { id: 'U', img: '/images/U.png', label: 'U', value: 'U' }
      ],
      [
        { id: 'VW', img: '/images/VW.png', label: 'V/W', value: ['V', 'W'] },
        { id: 'X', img: '/images/X.png', label: 'X', value: 'X' },
        { id: 'Y', img: '/images/Y.png', label: 'Y', value: 'Y' },
        { id: 'Z', img: '/images/Z.png', label: 'Z', value: 'Z' },
        { id: 'BACK', img: '', label: '←', value: 'BACK' },
        { id: 'EMPTY1', img: '', label: '', value: null },
        { id: 'EMPTY2', img: '', label: '', value: null }
      ]
    ]
  },

  onLoad() {
    wx.showShareMenu({
      menus: ['shareAppMessage', 'shareTimeline']
    })
    this.loadHistory()
  },

  loadHistory() {
    try {
      const history = wx.getStorageSync('cipher_history') || []
      this.setData({ historyList: history.slice(0, 5) })
    } catch (e) {
      console.error('读取历史记录失败:', e)
    }
  },

  saveHistory(text) {
    if (!text.trim()) return
    try {
      let history = wx.getStorageSync('cipher_history') || []
      history = history.filter(h => h !== text)
      history.unshift(text)
      history = history.slice(0, 5)
      wx.setStorageSync('cipher_history', history)
      this.setData({ historyList: history })
    } catch (e) {
      console.error('保存历史记录失败:', e)
    }
  },

  chooseImage() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      success: (res) => {
        const tempFilePath = res.tempFiles[0].tempFilePath
        this.setData({ imagePath: tempFilePath })
      },
      fail: (err) => {
        console.error('选择图片失败:', err)
        wx.showToast({ title: '选择失败', icon: 'none' })
      }
    })
  },

  toggleReference() {
    this.setData({ showReference: !this.data.showReference })
  },

  onKeyPress(e) {
    const { keyid } = e.currentTarget.dataset
    const item = this.findKeyById(keyid)
    if (!item || !item.value) return

    if (Array.isArray(item.value)) {
      wx.showActionSheet({
        itemList: item.value,
        success: (res) => {
          const selectedChar = item.value[res.tapIndex]
          this.appendToResult(selectedChar)
        }
      })
    } else if (item.value === 'BACK') {
      this.backspace()
    } else {
      this.appendToResult(item.value)
    }
  },

  findKeyById(keyId) {
    for (const row of this.data.keyboardRows) {
      for (const key of row) {
        if (key.id === keyId) return key
      }
    }
    return null
  },

  appendToResult(char) {
    const newText = this.data.decodedText + char
    this.setData({ decodedText: newText })
  },

  backspace() {
    const text = this.data.decodedText
    if (text.length > 0) {
      this.setData({ decodedText: text.slice(0, -1) })
    }
  },

  appendSpace() {
    this.appendToResult(' ')
  },

  clearResult() {
    if (this.data.decodedText) {
      this.saveHistory(this.data.decodedText)
    }
    this.setData({ decodedText: '' })
  },

  copyResult() {
    const text = this.data.decodedText
    if (!text) {
      wx.showToast({ title: '无内容可复制', icon: 'none' })
      return
    }
    wx.setClipboardData({
      data: text,
      success: () => {
        this.saveHistory(text)
        wx.showToast({ title: '已复制', icon: 'success' })
      }
    })
  },

  toggleHistory() {
    this.setData({ showHistory: !this.data.showHistory })
  },

  selectHistory(e) {
    const { text } = e.currentTarget.dataset
    this.setData({ decodedText: text, showHistory: false })
  },

  deleteHistory(e) {
    const { text } = e.currentTarget.dataset
    try {
      let history = wx.getStorageSync('cipher_history') || []
      history = history.filter(h => h !== text)
      wx.setStorageSync('cipher_history', history)
      this.setData({ historyList: history })
    } catch (e) {
      console.error('删除历史记录失败:', e)
    }
  },

  onShareAppMessage() {
    return { title: '洛克密文翻译', path: '/pages/toolbox/cipher-translate/cipher-translate' }
  },

  onShareTimeline() {
    return { title: '洛克密文翻译' }
  },

  touchStart(e) {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      this.startDistance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY)
      this.startScale = this.data.imageScale
    } else if (e.touches.length === 1 && this.data.imageScale > 1) {
      this.startX = e.touches[0].clientX - this.data.imageOffsetX
      this.startY = e.touches[0].clientY - this.data.imageOffsetY
    }
  },

  touchMove(e) {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0]
      const touch2 = e.touches[1]
      const distance = Math.hypot(touch2.clientX - touch1.clientX, touch2.clientY - touch1.clientY)
      const scale = (distance / this.startDistance) * this.startScale
      const clampedScale = Math.max(1, Math.min(scale, 4))
      this.setData({ imageScale: clampedScale })
    } else if (e.touches.length === 1 && this.data.imageScale > 1) {
      let offsetX = e.touches[0].clientX - this.startX
      let offsetY = e.touches[0].clientY - this.startY
      this.setData({ imageOffsetX: offsetX, imageOffsetY: offsetY })
    }
  },

  touchEnd(e) {
    if (this.data.imageScale < 1) {
      this.setData({ imageScale: 1, imageOffsetX: 0, imageOffsetY: 0 })
    }
  }
})