// 全屏审核遮罩：文案、颜色、淡出时长只在这里改。

export const loadingConfig = {
  /** 总开关，false 则不显示 */
  enabled: true,

  /** 遮罩文案 */
  text: '星空在审核你的身份，请稍候...',

  /** 文案颜色（直接填色值） */
  color: '#7c3aed',

  /** 遮罩底色 */
  background: '#ffffff',

  /** 页面加载完成后的淡出时长（毫秒），和 tgbug 一样是 500 */
  fadeDuration: 500,
}