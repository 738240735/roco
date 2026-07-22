// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV })
const db = cloud.database()

// 处理内容中的图片URL，将cloud://格式的文件ID转换为临时URL
async function processContentImages(content) {
  if (!content) return content

  // 匹配HTML图片标签中的cloud://格式: <img src="cloud://xxx" /> 或 <img data-src="cloud://xxx" /> 或 <img data-cloud="cloud://xxx" />
  const htmlImageRegex = /<img[^>]*?(?:src|data-src|data-cloud)\s*=\s*["'](cloud:\/\/[^"\>]+)["'][^>]*?>/gi
  const cloudUrls = []
  let match

  while ((match = htmlImageRegex.exec(content)) !== null) {
    cloudUrls.push(match[1])
  }

  // 匹配Markdown图片格式中的cloud://格式: ![图片](cloud://xxx)
  const mdImageRegex = /!\[图片\]\((cloud:\/\/[^)]+)\)/g
  while ((match = mdImageRegex.exec(content)) !== null) {
    if (!cloudUrls.includes(match[1])) {
      cloudUrls.push(match[1])
    }
  }

  // 如果没有找到cloud://格式的文件ID，直接返回原内容
  if (cloudUrls.length === 0) {
    return content
  }

  console.log('找到cloud://格式的文件ID:', cloudUrls)

  try {
    // 调用云接口获取临时链接
    const tempFileURLResult = await cloud.getTempFileURL({
      fileList: cloudUrls
    })

    console.log('获取临时链接结果:', tempFileURLResult)

    if (tempFileURLResult.fileList) {
      // 创建文件ID到临时URL的映射
      const urlMap = {}
      tempFileURLResult.fileList.forEach(item => {
        if (item.tempFileURL) {
          urlMap[item.fileID] = item.tempFileURL
        }
      })

      console.log('文件ID到临时URL的映射:', urlMap)

      // 替换HTML图片标签中的cloud:// URL
      // 使用更灵活的替换方式，确保能匹配并替换src、data-src、data-cloud属性中的链接
      const replaceRegex = /(src|data-src|data-cloud)\s*=\s*["'](cloud:\/\/[^"\>]+)["']/gi
      content = content.replace(replaceRegex, (match, attr, url) => {
        if (urlMap[url]) {
          return `${attr}="${urlMap[url]}"`
        }
        return match
      })

      // 替换Markdown图片格式中的cloud:// URL
      content = content.replace(mdImageRegex, (match, url) => {
        if (urlMap[url]) {
          return match.replace(url, urlMap[url])
        }
        return match
      })
    }
  } catch (err) {
    console.error('获取临时链接失败:', err)
  }

  return content
}

// 云函数入口函数
exports.main = async (event, context) => {
  try {
    const { id } = event
    console.log('接收到的文章ID:', id)

    // 验证参数
    if (!id) {
      return {
        success: false,
        message: '缺少文章ID'
      }
    }

    // 获取文章详情
    const result = await db.collection('strategies').doc(id).get()
    console.log('获取文章详情成功:', result.data)

    const article = result.data

    // 处理内容中的图片URL
    if (article.content) {
      article.content = await processContentImages(article.content)
      console.log('处理后的文章内容:', article.content)
    }

    // 处理封面图URL
    if (article.coverImage && article.coverImage.startsWith('cloud://')) {
      try {
        const tempFileURLResult = await cloud.getTempFileURL({
          fileList: [article.coverImage]
        })
        if (tempFileURLResult.fileList && tempFileURLResult.fileList[0] && tempFileURLResult.fileList[0].tempFileURL) {
          article.coverImageUrl = tempFileURLResult.fileList[0].tempFileURL
          console.log('封面图临时URL:', article.coverImageUrl)
        }
      } catch (err) {
        console.error('获取封面图临时链接失败:', err)
      }
    }

    return {
      success: true,
      data: article
    }
  } catch (error) {
    console.error('获取资讯/攻略详情失败', error)
    // 如果集合不存在或文档不存在，返回文章不存在
    if (error.errCode === -502005 || error.errCode === -502003) {
      return {
        success: false,
        message: '文章不存在'
      }
    }
    return {
      success: false,
      message: '获取失败',
      error: error.errCode
    }
  }
}