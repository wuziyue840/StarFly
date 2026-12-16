// 背景图配置
export const backgroundConfig = {
  // true：每次刷新从图片池随机选一张
  // false：使用下面按屏幕方向配置的默认图
  random: true,

  // 不随机时，按屏幕方向使用的默认背景图文件名
  defaultByOrientation: {
    portrait: 'm1.avif',     // 竖屏默认（手机竖屏竖构图）
    landscape: 'cover.avif', // 横屏默认（电脑/横屏场景）
  },
}
