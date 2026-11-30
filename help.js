(function () {
  if (document.getElementById('help-btn')) return;

  var btn = document.createElement('button');
  btn.id = 'help-btn';
  btn.textContent = '使用说明';
  btn.style.cssText = 'position:fixed;left:14px;bottom:14px;z-index:9999;background:#6b7280;color:#fff;border:none;border-radius:24px;padding:12px 18px;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';
  document.body.appendChild(btn);

  var mask = document.createElement('div');
  mask.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center';
  mask.innerHTML =
    '<div style="background:#fff;color:#222;width:min(92vw,380px);max-height:86vh;overflow:auto;border-radius:14px;padding:20px 18px;font-size:14px;line-height:1.8;box-shadow:0 10px 40px rgba(0,0,0,.3)">' +
    '<div style="font-size:17px;font-weight:700;margin-bottom:8px">使用说明</div>' +
    '<b>这个站是干嘛的</b><br>给孩子背英语单词的：小学五、六年级教材词库和课本句子，能拼写练习、听写、今日复习（按遗忘曲线安排）。<br>' +
    '<b>不花钱能用多少</b><br>可以免费试背 3 个词，完整版要开通。<br>' +
    '<b>怎么开通完整版（¥5）</b><br>1. 点右下角绿色的「开通完整版」<br>2. 填一个能收邮件的邮箱（开通凭据，别填错）<br>3. 打开付款页，微信扫码付 5 元，<b>备注里填上你的订单标识号</b><br>4. 站长在邮箱里确认收款后，这台设备上自动解锁，一般几分钟。一次性购买，不自动续费。<br>' +
    '<b>登录是干嘛的</b><br>登录后学习进度会同步到云端，换设备接着背。和数学站是同一个账号，注册一次两个站通用。<br>' +
    '<b>付了钱没解锁？</b><br>先等几分钟，回到开通框点「刷新状态」；还不行，把订单标识号发给站长：QQ 邮箱 64920093@qq.com。<br>' +
    '<b>换了手机/清了浏览器怎么办</b><br>完整版解锁记在当前浏览器里，清缓存或换设备会掉。联系站长、报上订单标识号，可以恢复。<br>' +
    '<b>凌晨付不了款？</b><br>收款系统每天凌晨 1 点到早上 8 点休息，那段时间建不了单，白天再来就行。<br>' +
    '<button id="help-close" style="width:100%;background:#07c160;color:#fff;border:none;border-radius:10px;padding:12px;font-size:15px;cursor:pointer;margin-top:12px">知道了</button>' +
    '</div>';
  document.body.appendChild(mask);

  btn.onclick = function () { mask.style.display = 'flex'; };
  mask.addEventListener('click', function (e) { if (e.target === mask) mask.style.display = 'none'; });
  mask.querySelector('#help-close').onclick = function () { mask.style.display = 'none'; };
})();
