'use strict';
// Hexo 会把主题的样式文件 css/_layout/post.styl 也登记成页面模板，和 post.pug 抢「post」这个名字，
// 谁先读完用谁，偶尔让构建失败（Failed to @extend ".anzhiyufont"）。样式文件一律不登记。
const { setView } = hexo.theme;
hexo.theme.setView = function (path, data) {
  if (!path.endsWith('.styl')) setView.call(this, path, data);
};
