const { checkAuth } = require('../../utils/auth.js')

Page({
  data: {
    posts: [
      {
        id: 1,
        username: '洛克大师',
        avatar: '',
        content: '今天捉到了一只稀有精灵，太开心了！分享给大家看看～',
        images: [],
        likes: 45,
        comments: 12,
        createTime: '2026-03-30 14:00'
      },
      {
        id: 2,
        username: '战斗专家',
        avatar: '',
        content: '分享一个PVP对战的小技巧，希望对大家有所帮助。',
        images: [],
        likes: 32,
        comments: 8,
        createTime: '2026-03-29 16:30'
      },
      {
        id: 3,
        username: '精灵爱好者',
        avatar: '',
        content: '我的精灵收藏展示，大家觉得怎么样？',
        images: [],
        likes: 56,
        comments: 15,
        createTime: '2026-03-28 10:15'
      }
    ],
    filteredPosts: []
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    this.setData({
      filteredPosts: this.data.posts
    })
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/community/community', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  onSearch(e) {
    const keyword = e.detail.value
    if (!keyword) {
      this.setData({
        filteredPosts: this.data.posts
      })
      return
    }
    
    const filtered = this.data.posts.filter(post => {
      return post.content.includes(keyword) || post.username.includes(keyword)
    })
    
    this.setData({
      filteredPosts: filtered
    })
  },
  
  navigateToPublish() {
    if (!checkAuth()) return
    wx.navigateTo({
      url: './publish/publish'
    })
  },
  
  navigateToDetail(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: './detail/detail?id=' + id
    })
  },
  
  like(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    const posts = this.data.posts
    const postIndex = posts.findIndex(post => post.id === id)
    if (postIndex !== -1) {
      posts[postIndex].likes += 1
      this.setData({
        posts: posts,
        filteredPosts: [...posts]
      })
      wx.showToast({
        title: '点赞成功',
        icon: 'success'
      })
    }
  },
  
  comment(e) {
    if (!checkAuth()) return
    const id = e.currentTarget.dataset.id
    wx.showModal({
      title: '评论',
      content: '请输入你的评论',
      editable: true,
      success: (res) => {
        if (res.confirm) {
          const posts = this.data.posts
          const postIndex = posts.findIndex(post => post.id === id)
          if (postIndex !== -1) {
            posts[postIndex].comments += 1
            this.setData({
              posts: posts,
              filteredPosts: [...posts]
            })
            wx.showToast({
              title: '评论成功',
              icon: 'success'
            })
          }
        }
      }
    })
  },
  
  share(e) {
    wx.showShareMenu({
      withShareTicket: true
    })
  },
  
  loadMore() {
    console.log('加载更多帖子')
  }
})