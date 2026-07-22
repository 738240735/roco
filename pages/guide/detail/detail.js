Page({
  data: {
    guide: {},
    relatedGuides: [],
    loading: true,
    error: false
  },

  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const id = options.id
    if (id) {
      this.loadArticleDetail(id)
    } else {
      this.setData({ loading: false, error: true })
    }
  },

  onShareAppMessage() {
    const { guide } = this.data
    const id = guide._id || guide.id
    return { 
      title: guide.title || '洛克精灵通', 
      path: `/pages/guide/detail/detail?id=${id}`,
      imageUrl: guide.coverImage || ''
    }
  },

  onShareTimeline() {
    const { guide } = this.data
    const id = guide._id || guide.id
    return { 
      title: guide.title || '洛克精灵通', 
      query: `id=${id}`,
      imageUrl: guide.coverImage || ''
    }
  },

  // 格式化时间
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

  // 加载文章详情
  loadArticleDetail(id) {
    console.log('加载文章详情，ID:', id)
    this.setData({ loading: true, error: false })
    wx.cloud.callFunction({
      name: 'getArticleDetail',
      data: { id },
      success: (res) => {
        console.log('云函数返回结果:', res)
        this.setData({ loading: false })
        if (res.result.success) {
          const guide = res.result.data
          console.log('原始文章数据:', guide)
          // 处理发布者显示
          guide.author = '管理员'
          // 处理时间显示
          if (guide.date) {
            guide.date = this.formatDate(guide.date)
          }
          // 解析内容，处理图片
          const contentParts = this.parseContent(guide.content)
          console.log('解析后的内容部分:', contentParts)

          // 处理内容中的图片
          this.loadImageTempUrls(contentParts).then(updatedParts => {
            console.log('更新后的内容部分:', updatedParts)
            console.log('更新后的内容部分长度:', updatedParts.length)
            console.log('更新后的内容部分第一个元素:', updatedParts[0])
            if (updatedParts.length > 1) {
              console.log('更新后的内容部分第二个元素:', updatedParts[1])
            }
            
            const cleanParts = updatedParts.map(part => {
              if (part.type === 'image' && part.content) {
                const cleanContent = part.content
                  .replace(/[`]/g, '')
                  .replace(/^'+|'+$/g, '')
                  .replace(/^"+|"+$/g, '')
                  .trim()
                return { ...part, content: cleanContent }
              }
              return part
            })
            
            guide.contentParts = cleanParts
            console.log('设置contentParts后 - contentParts长度:', guide.contentParts.length)
            console.log('设置contentParts后 - contentParts内容:', JSON.stringify(guide.contentParts))
            console.log('设置contentParts后 - 完整guide对象:', JSON.stringify(guide))

            // 处理相关推荐的图片链接
            if (guide.relatedGuides && guide.relatedGuides.length > 0) {
              const relatedFileList = guide.relatedGuides
                .map(item => item.coverImage)
                .filter(url => url && url.startsWith('cloud://'))
              
              if (relatedFileList.length > 0) {
                wx.cloud.getTempFileURL({
                  fileList: relatedFileList,
                  success: (res) => {
                    if (res.fileList) {
                      const tempUrlMap = {}
                      res.fileList.forEach(item => {
                        if (item.tempFileURL) {
                          tempUrlMap[item.fileID] = item.tempFileURL
                        }
                      })
                      
                      // 更新相关推荐的图片链接
                      const updatedRelatedGuides = guide.relatedGuides.map(item => {
                        if (item.coverImage && item.coverImage.startsWith('cloud://') && tempUrlMap[item.coverImage]) {
                          return { ...item, coverImage: tempUrlMap[item.coverImage] }
                        }
                        return item
                      })
                      
                      this.setData({
                        guide: guide,
                        relatedGuides: updatedRelatedGuides
                      })
                    } else {
                      this.setData({
                        guide: guide,
                        relatedGuides: guide.relatedGuides || []
                      })
                    }
                  },
                  fail: (err) => {
                    console.error('获取相关推荐图片临时链接失败:', err)
                    this.setData({
                      guide: guide,
                      relatedGuides: guide.relatedGuides || []
                    })
                  }
                })
              } else {
                this.setData({
                  guide: guide,
                  relatedGuides: guide.relatedGuides || []
                })
              }
            } else {
              this.setData({
                guide: guide,
                relatedGuides: []
              })
            }
            console.log('设置数据完成 - guide.contentParts长度:', this.data.guide.contentParts.length)
            console.log('设置数据完成 - guide.contentParts内容:', JSON.stringify(this.data.guide.contentParts))
            console.log('设置的relatedGuides:', guide.relatedGuides || [])
          })
        } else {
          this.setData({ error: true })
          console.log('云函数返回错误:', res.result.message)
          wx.showToast({ title: res.result.message || '加载失败', icon: 'none' })
        }
      },
      fail: (err) => {
        console.error('加载文章详情失败', err)
        this.setData({ loading: false, error: true })
        wx.showToast({ title: '网络错误，请重试', icon: 'none' })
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
    const imageUrls = this.data.guide.contentParts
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

  // 重新加载
  reload() {
    const pages = getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const options = currentPage.options
    const id = options.id
    if (id) {
      this.loadArticleDetail(id)
    }
  },

  // 导航到相关文章
  navigateToRelated(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: './detail?id=' + id
    })
  }
})