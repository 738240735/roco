const TYPE_RELATIONS = {
  '翼': { effective: ['草', '虫', '武'], resistant: ['龙', '电', '地', '机械'] },
  '幽': { effective: ['光', '幽', '幻'], resistant: ['普通', '恶'] },
  '草': { effective: ['地', '水'], resistant: ['龙', '机械', '翼', '毒', '火', '虫', '冰'] },
  '冰': { effective: ['龙', '地', '翼', '草'], resistant: ['火', '冰', '机械'] },
  '虫': { effective: ['草', '恶', '幻'], resistant: ['火', '机械', '幽', '毒', '武', '翼'] },
  '地': { effective: ['火', '电', '毒', '冰'], resistant: ['草', '武'] },
  '电': { effective: ['水', '翼'], resistant: ['草', '龙', '电', '地'] },
  '毒': { effective: ['草', '萌'], resistant: ['机械', '幽', '地', '毒'] },
  '恶': { effective: ['毒', '幽', '萌'], resistant: ['光', '恶', '武'] },
  '光': { effective: ['幽', '恶'], resistant: ['草', '冰'] },
  '幻': { effective: ['毒', '武'], resistant: ['光', '机械'] },
  '火': { effective: ['草', '冰', '虫', '机械'], resistant: ['水', '地', '龙'] },
  '机械': { effective: ['冰', '萌', '地'], resistant: ['水', '火', '机械', '电'] },
  '龙': { effective: ['龙'], resistant: ['机械'] },
  '萌': { effective: ['龙', '武', '恶'], resistant: ['火', '毒', '机械'] },
  '武': { effective: ['普通', '冰', '恶', '机械'], resistant: ['毒', '虫', '翼', '萌', '幽', '幻'] },
  '水': { effective: ['火', '机械', '地'], resistant: ['草', '龙', '冰'] },
  '普通': { effective: [], resistant: ['地', '幽', '机械'] }
}

Page({
  data: {
    backgroundUrl: '',
    properties: [
      { name: '普通', icon: '' },
      { name: '草', icon: '' },
      { name: '火', icon: '' },
      { name: '水', icon: '' },
      { name: '光', icon: '' },
      { name: '地', icon: '' },
      { name: '冰', icon: '' },
      { name: '龙', icon: '' },
      { name: '电', icon: '' },
      { name: '毒', icon: '' },
      { name: '虫', icon: '' },
      { name: '武', icon: '' },
      { name: '翼', icon: '' },
      { name: '萌', icon: '' },
      { name: '幽', icon: '' },
      { name: '恶', icon: '' },
      { name: '机械', icon: '' },
      { name: '幻', icon: '' }
    ],
    attackType: '',
    defenseType: '',
    damageMultiplier: 1,
    relationText: '请选择攻击方和防御方属性',
    typeMatchup: {},
    showPicker: false,
    pickerValue: [0],
    currentPicker: ''
  },
  
  onLoad() {
    wx.showShareMenu({ menus: ['shareAppMessage', 'shareTimeline'] })
    const app = getApp()
    this.setData({
      backgroundUrl: app.globalData.backgroundUrl || '/images/bg.png'
    })
    this.initTypeMatchup()
    this.loadPropertyIcons()
  },

  onShareAppMessage() {
    return { title: '洛克精灵通', path: '/pages/toolbox/calculator/calculator', imageUrl: '' }
  },

  onShareTimeline() {
    return { title: '洛克精灵通', query: '', imageUrl: '' }
  },
  
  loadPropertyIcons() {
    wx.cloud.callFunction({
      name: 'getPropertyIcons',
      success: (res) => {
        if (res.result.success) {
          const propertyIcons = res.result.data
          const properties = [...this.data.properties]
          propertyIcons.forEach(iconInfo => {
            const index = properties.findIndex(p => p.name === iconInfo.name)
            if (index !== -1) {
              properties[index].icon = iconInfo.icon
            }
          })
          this.setData({ properties })
        }
      },
      fail: (err) => {
        console.error('加载属性图标失败', err)
      }
    })
  },
  
  initTypeMatchup() {
    const matchup = {}
    
    this.data.properties.forEach(property => {
      const attackType = property.name
      matchup[attackType] = {}
      
      this.data.properties.forEach(defenseProperty => {
        const defenseType = defenseProperty.name
        let multiplier = 1
        
        const attackData = TYPE_RELATIONS[attackType]
        if (attackData) {
          if (attackData.effective.includes(defenseType)) {
            multiplier = 2
          } else if (attackData.resistant.includes(defenseType)) {
            multiplier = 0.5
          }
        }
        
        matchup[attackType][defenseType] = multiplier
      })
    })
    
    this.setData({ typeMatchup: matchup })
  },
  
  showAttackTypePicker() {
    this.setData({ showPicker: true, currentPicker: 'attack' })
  },
  
  showDefenseTypePicker() {
    this.setData({ showPicker: true, currentPicker: 'defense' })
  },
  
  hidePicker() {
    this.setData({ showPicker: false })
  },
  
  pickerChange(e) {
    const value = e.detail.value[0]
    const selectedProperty = this.data.properties[value]
    
    if (this.data.currentPicker === 'attack') {
      this.setData({ attackType: selectedProperty.name })
    } else if (this.data.currentPicker === 'defense') {
      this.setData({ defenseType: selectedProperty.name })
    }
    
    this.calculateDamage()
    this.hidePicker()
  },
  
  selectPropertyFromPicker(e) {
    const index = e.currentTarget.dataset.index
    const selectedProperty = this.data.properties[index]
    
    if (this.data.currentPicker === 'attack') {
      this.setData({ attackType: selectedProperty.name })
    } else if (this.data.currentPicker === 'defense') {
      this.setData({ defenseType: selectedProperty.name })
    }
    
    this.calculateDamage()
    this.hidePicker()
  },
  
  calculateDamage() {
    if (!this.data.attackType || !this.data.defenseType) {
      this.setData({ damageMultiplier: 1, relationText: '请选择攻击方和防御方属性' })
      return
    }
    
    const matchup = this.data.typeMatchup[this.data.attackType]
    const multiplier = matchup ? matchup[this.data.defenseType] : 1
    
    let relation = ''
    if (multiplier === 2) {
      relation = `${this.data.attackType}克制${this.data.defenseType}，伤害翻倍`
    } else if (multiplier === 0.5) {
      relation = `${this.data.defenseType}抵抗${this.data.attackType}，伤害减半`
    } else if (multiplier === 0) {
      relation = `${this.data.attackType}对${this.data.defenseType}无效`
    } else {
      relation = '无克制关系，伤害正常'
    }
    
    this.setData({ damageMultiplier: multiplier, relationText: relation })
  }
})