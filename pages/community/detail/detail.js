Page({
  data: {
    post: {
      id: 1,
      username: '洛克大师',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=洛克王国游戏角色头像，男性，年轻，微笑，高清&image_size=square',
      content: '今天捉到了一只稀有精灵，太开心了！分享给大家看看～',
      images: ['https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=洛克王国稀有精灵，炫彩特效，高清，官方风格&image_size=square'],
      likes: 45,
      comments: 12,
      createTime: '2026-03-30 14:00'
    },
    comments: [
      {
        id: 1,
        username: '战斗专家',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=洛克王国游戏角色头像，男性，成熟，严肃，高清&image_size=square',
        content: '哇，好厉害！这只精灵很稀有啊。',
        createTime: '2026-03-30 14:30'
      },
      {
        id: 2,
        username: '精灵爱好者',
        avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=洛克王国游戏角色头像，女性，可爱，微笑，高清&image_size=square',
        content: '恭喜！请问是在哪里捉到的？',
        createTime: '2026-03-30 15:00'
      }
    ],
    commentContent: ''
  },
  
  onLoad(options) {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const id = options.id
    // 这里可以根据id从云数据库获取帖子详情
    console.log('加载帖子详情:', id)
  },

  onShareAppMessage() {
    const { post } = this.data
    const id = post.id
    return { 
      title: post.content.substring(0, 20) + '... - 洛克精灵通', 
      path: `/pages/community/detail/detail?id=${id}`,
      imageUrl: post.images && post.images.length > 0 ? post.images[0] : ''
    }
  },

  onShareTimeline() {
    const { post } = this.data
    const id = post.id
    return { 
      title: post.content.substring(0, 20) + '... - 洛克精灵通', 
      query: `id=${id}`,
      imageUrl: post.images && post.images.length > 0 ? post.images[0] : ''
    }
  },
  
  // 预览图片
  previewImage(e) {
    const index = e.currentTarget.dataset.index
    wx.previewImage({
      urls: this.data.post.images,
      current: this.data.post.images[index]
    })
  },
  
  // 点赞功能
  like() {
    let post = this.data.post
    post.likes += 1
    this.setData({
      post: post
    })
    wx.showToast({
      title: '点赞成功',
      icon: 'success'
    })
  },
  
  // 评论功能
  comment() {
    // 聚焦到评论输入框
    wx.showToast({
      title: '请在下方输入评论',
      icon: 'none'
    })
  },
  
  // 分享功能
  share() {
    wx.showShareMenu({
      withShareTicket: true
    })
  },
  
  // 评论输入
  onCommentChange(e) {
    this.setData({
      commentContent: e.detail.value
    })
  },
  
  // 提交评论
  submitComment() {
    if (!this.data.commentContent) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none'
      })
      return
    }
    
    // 这里可以调用云函数提交评论
    const newComment = {
      id: this.data.comments.length + 1,
      username: '当前用户',
      avatar: 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=洛克王国游戏角色头像，默认，高清&image_size=square',
      content: this.data.commentContent,
      createTime: new Date().toLocaleString()
    }
    
    const comments = [...this.data.comments, newComment]
    let post = this.data.post
    post.comments += 1
    
    this.setData({
      comments: comments,
      post: post,
      commentContent: ''
    })
    
    wx.showToast({
      title: '评论成功',
      icon: 'success'
    })
  }
})