// 背景图配置
export const backgroundConfig = {
  // true：每次刷新从图片池随机选一张
  // false：使用下面按设备配置的默认图
  random: true,

  // 不随机时，按设备使用的默认背景图文件名
  defaultByDevice: {
    desktop: 'cover.avif', // 电脑默认
    mobile: 'm1.avif',     // 手机默认
  },
}
