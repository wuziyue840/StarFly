(function () {
  var script = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    return s[s.length - 1];
  })();
  var aff = script.getAttribute('data-aff') || '';

  var url = 'https://cloud.lecway.com/aff/' + encodeURIComponent(aff);
  if (!aff) url = 'https://cloud.lecway.com/aff/';

  var html =
    '<a href="' + url + '" target="_blank" rel="noopener" style="' +
      'display:flex;align-items:center;gap:16px;' +
      'background:#fff;border-radius:4px;' +
      'padding:clamp(14px,4vw,20px) clamp(16px,5vw,24px);' +
      'max-width:560px;width:100%;box-sizing:border-box;' +
      'box-shadow:0 2px 8px rgba(0,0,0,.06);' +
      'text-decoration:none;cursor:pointer;' +
      'font-family:system-ui,-apple-system,\'Segoe UI\',Roboto,sans-serif;' +
      'transition:box-shadow .2s;' +
    '">' +
      '<img src="https://www.lecway.com/img/logo.png" alt="联维云" style="' +
        'width:clamp(36px,10vw,48px);height:clamp(36px,10vw,48px);' +
        'object-fit:contain;flex-shrink:0;' +
      '">' +
      '<div style="min-width:0;flex:1;">' +
        '<div style="' +
          'font-size:clamp(1rem,4vw,1.2rem);font-weight:600;' +
          'color:#0b1c2f;line-height:1.4;word-break:break-word;' +
        '">本项目由联维云赞助</div>' +
        '<div style="' +
          'font-size:clamp(.78rem,3vw,.875rem);color:#5c6b7e;' +
          'line-height:1.5;margin-top:4px;word-break:break-word;' +
        '">为广大创业者及学生提供安全有保障的云服务！</div>' +
      '</div>' +
    '</a>';

  document.write(html);
})();