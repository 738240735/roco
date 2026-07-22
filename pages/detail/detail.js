Page({
  data: {
    article: {},
    contentParts: [],
    loading: true,
    error: false
  },

  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const id = options.id
    if (id) {
      this.fetchArticleDetail(id)
    } else {
      this.setData({ loading: false, error: true })
    }
  },

  onShareAppMessage() {
    const { article } = this.data
    const id = article._id || article.id
    return { 
      title: article.title || '洛克精灵通', 
      path: `/pages/detail/detail?id=${id}`,
      imageUrl: article.coverImage || ''
    }
  },

  onShareTimeline() {
    const { article } = this.data
    const id = article._id || article.id
    return { 
      title: article.title || '洛克精灵通', 
      query: `id=${id}`,
      imageUrl: article.coverImage || ''
    }
  },

  formatDate(dateStr) {
    const date = new Date(dateStr)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  },

  parseContent(content) {
    console.log('原始内容:', content)
    if (!content) return []

    const parts = []
    let cleanContent = content
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
    console.log('清理后的内容:', cleanContent)

    const htmlImageRegex = /<img[^>]*?src\s*=\s*["']([^"']+)["'][^>]*?>/gi
    let match
    let lastIndex = 0

    while ((match = htmlImageRegex.exec(cleanContent)) !== null) {
      console.log('找到HTML图片标签:', match[0])
      let imageUrl = match[1]
      const dataCloudMatch = match[0].match(/data-cloud\s*=\s*["']([^"']+)["']/i)
      if (dataCloudMatch) {
        imageUrl = dataCloudMatch[1]
      }
      imageUrl = imageUrl.replace(/[`\s]/g, '')
      console.log('图片URL:', imageUrl)
      
      if (match.index > lastIndex) {
        const text = cleanContent.substring(lastIndex, match.index)
        this.parseTextWithParagraphs(text, parts)
      }

      if (imageUrl) {
        parts.push({ type: 'image', content: imageUrl })
      }
      lastIndex = match.index + match[0].length
    }

    if (lastIndex < cleanContent.length) {
      const text = cleanContent.substring(lastIndex)
      this.parseTextWithParagraphs(text, parts)
    }

    console.log('解析结果:', parts)
    return parts
  },

  parseTextWithParagraphs(text, parts) {
    if (!text || !text.trim()) return

    const textWithoutTags = text.replace(/<img[^>]*>/gi, '')
    
    const pMatches = textWithoutTags.match(/<p[^>]*>(.*?)<\/p>/gi)
    if (pMatches) {
      pMatches.forEach(pTag => {
        const plainText = pTag.replace(/<[^>]+>/g, '').trim()
        if (plainText) {
          parts.push({ type: 'text', content: plainText })
        }
      })
    } else {
      const plainText = textWithoutTags.replace(/<[^>]+>/g, '').trim()
      if (plainText) {
        const lines = plainText.split(/[\n\r]+/).filter(line => line.trim())
        lines.forEach(line => {
          const trimmedLine = line.trim()
          if (trimmedLine) {
            parts.push({ type: 'text', content: trimmedLine })
          }
        })
      }
    }
  },

  loadImageTempUrls(parts) {
    console.log('需要处理的图片parts:', parts)
    return Promise.resolve(parts)
  },

  fetchArticleDetail(articleId) {
    wx.showLoading({ title: '加载中...' })
    this.setData({ loading: true, error: false })

    wx.cloud.callFunction({
      name: 'getArticleDetail',
      data: { id: articleId },
      success: (res) => {
        wx.hideLoading()
        this.setData({ loading: false })
        if (res.result.success) {
          const article = res.result.data
          article.author = '管理员'
          if (article.date) {
            article.date = this.formatDate(article.date)
          }

          const contentParts = this.parseContent(article.content)

          this.loadImageTempUrls(contentParts).then(updatedParts => {
            console.log('loadImageTempUrls返回的updatedParts:', JSON.stringify(updatedParts))
            const cleanParts = updatedParts.map(part => {
              if (part.type === 'image' && part.content) {
                console.log('原始图片content:', part.content)
                const cleanContent = part.content
                  .replace(/[`]/g, '')
                  .replace(/^'+|'+$/g, '')
                  .replace(/^"+|"+$/g, '')
                  .trim()
                console.log('清理后图片content:', cleanContent)
                return { ...part, content: cleanContent }
              }
              return part
            })
            console.log('cleanParts:', JSON.stringify(cleanParts))
            article.contentParts = cleanParts
            this.setData({ article }, () => {
              console.log('setData完成后的article.contentParts:', JSON.stringify(this.data.article.contentParts))
            })
          })
        } else {
          this.setData({ error: true })
          wx.showToast({ title: res.result.message || '获取文章失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        this.setData({ loading: false, error: true })
        console.error('获取文章详情失败', err)
        wx.showToast({ title: '获取文章失败', icon: 'none' })
      }
    })
  },

  onImageError(e) {
    console.error('图片加载失败', e.detail);
    console.log('失败的src', e.target.dataset.src || '无');
  },

  onImageLoad(e) {
    console.log('图片加载成功', e.detail);
  },

  previewImage(e) {
    const currentUrl = e.target.dataset.src;
    const imageUrls = this.data.article.contentParts
      .filter(part => part.type === 'image')
      .map(part => part.content);
    
    wx.previewImage({
      current: currentUrl,
      urls: imageUrls,
      success: () => {
        console.log('预览图片成功');
      },
      fail: (err) => {
        console.error('预览图片失败', err);
      }
    });
  },

  reload() {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = currentPage.options
    const id = options.id
    if (id) {
      this.fetchArticleDetail(id)
    }
  }
})