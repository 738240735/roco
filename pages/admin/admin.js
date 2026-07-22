Page({
  data: {
    currentTab: 'user', // user, content, banner, feedback
    stats: {
      totalUsers: 0,
      todayNewUsers: 0
    },
    // 用户管理
    userList: [],
    // 内容管理
    contentList: [],
    // 幻灯片管理
    bannerList: [],
    // 编辑文章模态框
    showEditModal: false,
    // 编辑的文章ID
    editArticleId: '',
    // 文章相关状态
    articleTitle: '',
    articleSummary: '',
    coverImage: '',  // 封面图fileID
    coverImageUrl: '',  // 封面图临时链接
    status: 'published',  // 默认立即发布
    type: 'guide',  // 默认是攻略
    loading: false,
    editorCtx: null  // 编辑器上下文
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

  onLoad() {
    console.log('页面加载');
    this.loadStats()
    this.loadUserList()
  },
  
  // 切换标签
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab
    this.setData({ currentTab: tab })

    // 根据标签加载对应数据
    switch(tab) {
      case 'user':
        this.loadUserList()
        break
      case 'content':
        this.loadContentList()
        break
      case 'banner':
        this.loadBannerList()
        break
      case 'report':
        this.loadReportList()
        break
    }
  },

  // 加载统计数据
  loadStats() {
    wx.showLoading({
      title: '加载中...'
    })
    
    // 调用云函数获取统计数据
    wx.cloud.callFunction({
      name: 'getAdminStats',
      success: (res) => {
        wx.hideLoading()
        if (res.result.success) {
          this.setData({
            stats: res.result.data
          })
        } else {
          wx.showToast({
            title: '加载失败：' + res.result.error,
            icon: 'none'
          })
        }
      },
      fail: (error) => {
        wx.hideLoading()
        wx.showToast({
          title: '加载失败：' + error.message,
          icon: 'none'
        })
      }
    })
  },

  // 加载用户列表
  loadUserList() {
    return new Promise((resolve, reject) => {
      wx.showLoading({
        title: '加载中...'
      })
      
      // 调用云函数获取用户列表
      wx.cloud.callFunction({
        name: 'getAdminUserList',
        success: (res) => {
          wx.hideLoading()
          if (res.result.success) {
            this.setData({
              userList: res.result.data
            })
            resolve(res)
          } else {
            wx.showToast({
              title: '加载失败：' + res.result.error,
              icon: 'none'
            })
            reject(res)
          }
        },
        fail: (error) => {
          wx.hideLoading()
          wx.showToast({
            title: '加载失败：' + error.message,
            icon: 'none'
          })
          reject(error)
        }
      })
    })
  },

  // 加载内容列表
  loadContentList() {
    return new Promise((resolve, reject) => {
      wx.showLoading({ title: '加载中...' })
      
      // 调用云函数获取内容列表
      wx.cloud.callFunction({
        name: 'getArticles',
        success: (res) => {
          wx.hideLoading()
          if (res.result.success) {
            const contentList = (res.result.data.list || []).map(item => {
              // 处理时间显示
              if (item.date) {
                item.date = this.formatDate(item.date)
              }
              return item
            })
            this.setData({
              contentList: contentList
            })
            resolve(res)
          } else {
            wx.showToast({ title: '加载失败', icon: 'none' })
            reject(res)
          }
        },
        fail: (err) => {
          console.error('加载内容列表失败', err)
          wx.hideLoading()
          wx.showToast({ title: '加载失败', icon: 'none' })
          reject(err)
        }
      })
    })
  },

  // 导航到编辑内容页面
  navigateToEditContent(e) {
    const id = e.currentTarget.dataset.id
    this.setData({
      editArticleId: id,
      showEditModal: true
    })
  },

  // 隐藏编辑资讯二级页面
  hideEditModal() {
    this.setData({ 
      showEditModal: false,
      editArticleId: ''
    })
  },

  // 导航到高级编辑器页面
  navigateToEditor() {
    console.log('点击了高级编辑器按钮');
    this.setData({
      editArticleId: '',
      showEditModal: true
    })
  },

  

  // 管理用户
  manageUser(e) {
    const { id, action } = e.currentTarget.dataset
    const actions = {
      ban: '封禁',
      unban: '解封',
      setAdmin: '设为管理员',
      removeAdmin: '取消管理员'
    }

    wx.showModal({
      title: '确认操作',
      content: `确定${actions[action]}该用户？`,
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({
            title: '处理中...'
          })
          
          // 调用云函数管理用户
          wx.cloud.callFunction({
            name: 'manageUser',
            data: {
              userId: id,
              action: action
            },
            success: (res) => {
              wx.hideLoading()
              if (res.result.success) {
                // 更新用户状态
                const userList = this.data.userList.map(item => {
                  if (item._id === id) {
                    let updates = {}
                    switch(action) {
                      case 'ban':
                        updates.status = 'banned'
                        break
                      case 'unban':
                        updates.status = 'active'
                        break
                      case 'setAdmin':
                        updates.isAdmin = true
                        break
                      case 'removeAdmin':
                        updates.isAdmin = false
                        break
                    }
                    return { ...item, ...updates }
                  }
                  return item
                })
                this.setData({ userList })
                wx.showToast({
                  title: '操作成功',
                  icon: 'success'
                })
              } else {
                wx.showToast({
                  title: '操作失败：' + res.result.error,
                  icon: 'none'
                })
              }
            },
            fail: (error) => {
              wx.hideLoading()
              wx.showToast({
                title: '操作失败：' + error.message,
                icon: 'none'
              })
            }
          })
        }
      }
    })
  },

  

  // 删除内容
  deleteContent(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定删除该内容？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          
          // 调用云函数删除内容
          wx.cloud.callFunction({
            name: 'deleteArticle',
            data: { id },
            success: (res) => {
              wx.hideLoading()
              if (res.result.success) {
                // 更新列表
                const contentList = this.data.contentList.filter(item => item._id !== id)
                this.setData({ contentList })
                wx.showToast({ title: '删除成功', icon: 'success' })
              } else {
                wx.showToast({ title: '删除失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('删除内容失败', err)
              wx.hideLoading()
              wx.showToast({ title: '删除失败', icon: 'none' })
            }
          })
        }
      }
    })
  },

  // 加载幻灯片列表
  loadBannerList() {
    return new Promise((resolve, reject) => {
      wx.showLoading({ title: '加载中...' })
      
      // 调用云函数获取幻灯片列表
      wx.cloud.callFunction({
        name: 'getBanners',
        success: (res) => {
          wx.hideLoading()
          if (res.result.success) {
            this.setData({
              bannerList: res.result.data
            })
            resolve(res)
          } else {
            wx.showToast({ title: '加载失败', icon: 'none' })
            reject(res)
          }
        },
        fail: (err) => {
          console.error('加载幻灯片列表失败', err)
          wx.hideLoading()
          wx.showToast({ title: '加载失败', icon: 'none' })
          reject(err)
        }
      })
    })
  },

  // 导航到添加幻灯片页面
  navigateToAddBanner() {
    wx.navigateTo({ url: './add-banner/add-banner' })
  },

  // 导航到编辑关于我们页面
  navigateToEditAbout() {
    wx.navigateTo({ url: './edit-about/edit-about' })
  },
  
  // 导航到精灵管理页面
  navigateToPokemonManagement() {
    wx.navigateTo({ url: '/pages/admin/pokemon-management/pokemon-management' })
  },
  
  // 导航到阵容管理
  navigateToTeamManagement() {
    wx.navigateTo({
      url: '/pages/admin/team-management/team-management'
    })
  },
  
  // 导航到属性图标管理
  navigateToPropertyIconManagement() {
    wx.navigateTo({
      url: '/pages/admin/property-icon-management/property-icon-management'
    })
  },
  
  // 导航到晒精灵管理
  navigateToPokemonShowManagement() {
    wx.navigateTo({
      url: '/pages/admin/pokemon-show-management/pokemon-show-management'
    })
  },
  
  // 导航到蛋组管理
  navigateToEggGroupManagement() {
    wx.navigateTo({
      url: '/pages/admin/egg-group-management/egg-group-management'
    })
  },
  
  // 导航到蛋数据管理
  navigateToEggDataManagement() {
    wx.navigateTo({
      url: '/pages/admin/egg-data-management/egg-data-management'
    })
  },
  
  // 导航到反馈管理页面
  navigateToFeedbackManagement() {
    wx.navigateTo({
      url: '/pages/admin/feedback-management/feedback-management'
    })
  },
  


  // 删除幻灯片
  deleteBanner(e) {
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '确认删除',
      content: '确定删除该幻灯片？此操作不可恢复。',
      success: (res) => {
        if (res.confirm) {
          wx.showLoading({ title: '删除中...' })
          
          // 调用云函数删除幻灯片
          wx.cloud.callFunction({
            name: 'deleteBanner',
            data: { id },
            success: (res) => {
              wx.hideLoading()
              if (res.result.success) {
                // 更新列表
                const bannerList = this.data.bannerList.filter(item => item._id !== id)
                this.setData({ bannerList })
                wx.showToast({ title: '删除成功', icon: 'success' })
              } else {
                wx.showToast({ title: '删除失败', icon: 'none' })
              }
            },
            fail: (err) => {
              console.error('删除幻灯片失败', err)
              wx.hideLoading()
              wx.showToast({ title: '删除失败', icon: 'none' })
            }
          })
        }
      }
    })
  },
  
  // 下拉刷新
  onPullDownRefresh() {
    // 重新加载数据
    const currentTab = this.data.currentTab
    
    // 根据标签加载对应数据
    const loadData = () => {
      switch(currentTab) {
        case 'user':
          return this.loadUserList()
        case 'content':
          return this.loadContentList()
        case 'banner':
          return this.loadBannerList()
        case 'report':
          return this.loadReportList()
        default:
          return Promise.resolve()
      }
    }
    
    // 数据加载完成后停止下拉刷新
    loadData().finally(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 编辑器初始化
  onEditorReady() {
    this.createSelectorQuery()
      .select('#editor')
      .context((res) => {
        this.setData({ editorCtx: res.context })
        // 如果是编辑模式，加载文章内容
        if (this.data.editArticleId) {
          this.loadArticleDetail(this.data.editArticleId)
        }
      })
      .exec()
  },

  // 监听标题输入
  onTitleInput(e) {
    this.setData({ articleTitle: e.detail.value })
  },

  // 监听摘要输入
  onSummaryInput(e) {
    this.setData({ articleSummary: e.detail.value })
  },

  // 监听发布状态变化
  onStatusChange(e) {
    this.setData({ status: e.detail.value })
  },

  // 选择发布类型
  selectType(e) {
    const type = e.currentTarget.dataset.type
    this.setData({ type: type })
  },

  // 上传封面图
  uploadCover() {
    wx.chooseImage({
      count: 1,
      success: (res) => {
        wx.showLoading({ title: '上传中...', mask: true })
        const tempFilePath = res.tempFilePaths[0]
        const fileExt = tempFilePath.split('.').pop()
        const cloudPath = `covers/${Date.now()}_${Math.random().toString(36).slice(-6)}.${fileExt}`

        wx.cloud.uploadFile({
          cloudPath,
          filePath: tempFilePath,
          success: (uploadRes) => {
            console.log('封面上传成功:', uploadRes.fileID)
            this.setData({ coverImage: uploadRes.fileID })

            // 获取临时链接用于预览
            wx.cloud.getTempFileURL({
              fileList: [uploadRes.fileID],
              success: (tempRes) => {
                if (tempRes.fileList && tempRes.fileList[0]) {
                  this.setData({ coverImageUrl: tempRes.fileList[0].tempFileURL })
                }
                wx.hideLoading()
              },
              fail: (err) => {
                console.error('获取封面临时链接失败:', err)
                wx.hideLoading()
              }
            })
          },
          fail: (err) => {
            console.error('封面上传失败:', err)
            wx.hideLoading()
            wx.showToast({ title: '封面上传失败', icon: 'none' })
          }
        })
      }
    })
  },

  // 插入图片到编辑器
  insertImage() {
    wx.chooseImage({
      count: 1,
      success: (res) => {
        wx.showLoading({ title: '上传中...', mask: true })
        const tempFilePath = res.tempFilePaths[0]
        const fileExt = tempFilePath.split('.').pop()
        const cloudPath = `articles/${Date.now()}_${Math.random().toString(36).slice(-6)}.${fileExt}`

        wx.cloud.uploadFile({
          cloudPath,
          filePath: tempFilePath,
          success: (uploadRes) => {
            // 将云文件ID插入编辑器
            this.data.editorCtx.insertImage({
              src: uploadRes.fileID,
              width: '100%',
              success: () => {
                console.log('图片插入成功')
              },
              fail: (err) => {
                console.error('图片插入失败', err)
              }
            })
            wx.hideLoading()
          },
          fail: (err) => {
            console.error('上传失败', err)
            wx.hideLoading()
            wx.showToast({ title: '图片上传失败', icon: 'none' })
          }
        })
      }
    })
  },

  // 清空编辑器
  clearEditor() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空编辑器内容吗？',
      success: (res) => {
        if (res.confirm) {
          this.data.editorCtx.clear()
          wx.showToast({ title: '已清空', icon: 'success' })
        }
      }
    })
  },

  // 编辑器内容变化
  onEditorInput(e) {
    console.log('编辑器内容变化', e.detail)
  },

  // 保存文章（根据状态保存草稿或发布）
  saveArticle() {
    this.doSave(this.data.status)
  },

  // 直接发布
  publishArticle() {
    this.doSave('published')
  },

  // 保存文章到数据库
  doSave(status) {
    const that = this
    
    if (!this.data.articleTitle) {
      wx.showToast({ title: '请输入标题', icon: 'none' })
      return
    }

    wx.showLoading({ title: '保存中...' })
    this.setData({ loading: true })

    // 获取编辑器内容
    this.data.editorCtx.getContents({
      success: async (res) => {
        const articleContent = res.html
        console.log('编辑器原始内容:', articleContent)

        // 保存文章
        try {
          const data = {
            title: that.data.articleTitle,
            summary: that.data.articleSummary,
            content: articleContent,
            coverImage: that.data.coverImage,
            type: that.data.type,
            status: status
          }

          const result = await wx.cloud.callFunction({
            name: that.data.editArticleId ? 'updateArticle' : 'publishArticle',
            data: that.data.editArticleId ? { ...data, id: that.data.editArticleId } : data
          })

          console.log('保存结果:', result)
          wx.hideLoading()
          that.setData({ loading: false })

          if (result.result.success) {
            wx.showToast({ 
              title: status === 'draft' ? '保存草稿成功' : '发布成功', 
              icon: 'success' 
            })
            setTimeout(() => {
              that.hideEditModal()
              // 重新加载内容列表
              if (that.data.currentTab === 'content') {
                that.loadContentList()
              }
            }, 1500)
          } else {
            wx.showToast({ title: result.result.message || '保存失败', icon: 'none' })
          }
        } catch (error) {
          console.error('保存失败:', error)
          wx.hideLoading()
          that.setData({ loading: false })
          wx.showToast({ title: '保存失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        that.setData({ loading: false })
        console.error('获取编辑器内容失败', err)
        wx.showToast({ title: '获取内容失败', icon: 'none' })
      }
    })
  },

  // 加载文章详情
  loadArticleDetail(id) {
    wx.showLoading({ title: '加载中...' })
    wx.cloud.callFunction({
      name: 'getArticleDetail',
      data: { id },
      success: (res) => {
        console.log('加载成功', res)
        if (res.result.success) {
          const article = res.result.data
          console.log('文章数据:', article)
          this.setData({
            articleTitle: article.title,
            articleSummary: article.summary || '',
            coverImage: article.coverImage || '',
            type: article.type || 'guide',
            status: article.status || 'published'
          })
          
          // 如果有封面图，获取临时链接
          if (article.coverImage) {
            wx.cloud.getTempFileURL({
              fileList: [article.coverImage],
              success: (tempRes) => {
                console.log('封面图临时链接:', tempRes)
                if (tempRes.fileList && tempRes.fileList[0]) {
                  this.setData({ coverImageUrl: tempRes.fileList[0].tempFileURL })
                }
              },
              fail: (err) => {
                console.error('获取封面临时链接失败:', err)
              }
            })
          }
          
          // 延迟设置编辑器内容，确保编辑器已初始化
          setTimeout(() => {
            if (this.data.editorCtx) {
              console.log('设置编辑器内容:', article.content)
              this.data.editorCtx.setContents({
                html: article.content
              })
              console.log('编辑器内容设置完成')
            }
          }, 500)
        } else {
          wx.showToast({ title: '加载失败', icon: 'none' })
        }
        wx.hideLoading()
      },
      fail: (err) => {
        console.error('加载失败', err)
        wx.hideLoading()
        wx.showToast({ title: '加载失败', icon: 'none' })
      }
    })
  }
})