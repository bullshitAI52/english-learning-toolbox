(function () {
  if (document.getElementById('xpay-demo-toggle')) return;
  var LS_MEMBER = 'xpayMemberV1', LS_MODE = 'xpayDemoMode';

  function loadMember() { try { return JSON.parse(localStorage.getItem(LS_MEMBER) || 'null'); } catch (e) { return null; } }
  function saveMember(m) { try { localStorage.setItem(LS_MEMBER, JSON.stringify(m)); } catch (e) {} }
  function clearMember() { try { localStorage.removeItem(LS_MEMBER); } catch (e) {} }
  function getMode() { try { return localStorage.getItem(LS_MODE) || 'free'; } catch (e) { return 'free'; } }
  function setMode(m) { try { localStorage.setItem(LS_MODE, m); } catch (e) {} }
  function setCookie(k, v) { document.cookie = k + '=' + encodeURIComponent(v) + '; path=/; max-age=1800'; }
  function checkState(id, cb) {
    fetch('/xpay-api/pay/state/' + id).then(function (r) { return r.json(); })
      .then(function (s) { cb(!!(s && s.success && (s.result === 1 || s.result === '1'))); })
      .catch(function () { cb(false); });
  }
  function isMember() { var m = loadMember(); return !!(m && m.state === 1); }

  /* ---------- UI shells ---------- */
  var toggle = document.createElement('div');
  toggle.id = 'xpay-demo-toggle';
  toggle.style.cssText = 'position:fixed;top:10px;right:10px;z-index:10003;display:flex;background:rgba(255,255,255,.94);border-radius:16px;box-shadow:0 2px 10px rgba(0,0,0,.18);overflow:hidden;font-size:12px';
  toggle.innerHTML =
    '<button data-m="free" style="border:none;background:none;padding:7px 12px;cursor:pointer;color:#333">先试后付</button>' +
    '<button data-m="wall" style="border:none;background:none;padding:7px 12px;cursor:pointer;color:#333">付费墙</button>';

  var btn = document.createElement('button');
  btn.id = 'xpay-test-btn';
  btn.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:9999;background:#07c160;color:#fff;border:none;border-radius:24px;padding:12px 18px;font-size:15px;box-shadow:0 4px 14px rgba(0,0,0,.25);cursor:pointer';

  var mask = document.createElement('div');
  mask.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.45);display:none;align-items:center;justify-content:center';
  var card = document.createElement('div');
  card.style.cssText = 'background:#fff;color:#222;width:min(92vw,360px);max-height:86vh;overflow:auto;border-radius:14px;padding:20px 18px;font-size:14px;line-height:1.65;box-shadow:0 10px 40px rgba(0,0,0,.3)';
  mask.appendChild(card);

  var wall = document.createElement('div');
  wall.id = 'xpay-wall';
  wall.style.cssText = 'position:fixed;inset:0;z-index:10001;background:rgba(240,242,245,.96);display:none;align-items:center;justify-content:center;overflow:auto;padding:18px 0';
  var wallCard = document.createElement('div');
  wallCard.style.cssText = 'background:#fff;color:#222;width:min(92vw,380px);border-radius:14px;padding:22px 18px;font-size:14px;line-height:1.65;box-shadow:0 10px 40px rgba(0,0,0,.18)';
  wall.appendChild(wallCard);

  document.body.appendChild(toggle);
  document.body.appendChild(btn);
  document.body.appendChild(mask);
  document.body.appendChild(wall);

  /* ---------- views ---------- */
  function planHtml(emailVal, isWall) {
    return '' +
      (isWall ? '<div style="text-align:center;font-size:19px;font-weight:700">背单词完整版</div><div style="text-align:center;color:#888;font-size:13px;margin:4px 0 6px">全部教材词库 · 课本句子 · 今日复习 · 打印词单</div>' : '<div style="font-size:17px;font-weight:700;margin-bottom:6px">开通完整版</div>') +
      '<table style="width:100%;border-collapse:collapse;font-size:13px;margin:8px 0">' +
      '<tr style="background:#f5f5f5"><th style="text-align:left;padding:6px 8px">权益</th><th style="padding:6px 8px">免费版</th><th style="padding:6px 8px">完整版</th></tr>' +
      '<tr><td style="padding:6px 8px">背单词</td><td style="text-align:center">试背 3 个</td><td style="text-align:center">全部词库</td></tr>' +
      '<tr style="background:#fafafa"><td style="padding:6px 8px">课本句子 / 今日复习</td><td style="text-align:center">—</td><td style="text-align:center">✓</td></tr>' +
      '<tr><td style="padding:6px 8px">打印词单 / 听写纸</td><td style="text-align:center">—</td><td style="text-align:center">✓</td></tr>' +
      '</table>' +
      '<div style="margin:8px 0">价格：<b style="color:#d44d44;font-size:16px">¥5</b> <span style="color:#888">（测试价）</span></div>' +
      '<div style="color:#888;font-size:12px;margin-bottom:10px">一次性购买，不自动续费。付款后站长在邮件里人工确认收款，确认后自动开通，一般几分钟。</div>' +
      '<label style="display:block;margin-bottom:6px">通知邮箱（开通结果发到这里，也是找回订单的凭据）</label>' +
      '<input class="xp-email" type="email" value="' + emailVal + '" style="width:100%;box-sizing:border-box;padding:9px 10px;border:1px solid #ccc;border-radius:8px;font-size:14px">' +
      '<div class="xp-msg" style="color:#d44d44;min-height:20px;font-size:13px;margin-top:6px"></div>' +
      '<button class="xp-go" style="width:100%;background:#07c160;color:#fff;border:none;border-radius:10px;padding:12px;font-size:15px;cursor:pointer;margin-top:4px">去支付 ¥5</button>' +
      (isWall ? '<div style="text-align:center;color:#bbb;font-size:12px;margin-top:10px">演示付费墙 · 右上角可切换回「先试后付」</div>' : '<button class="xp-cancel" style="width:100%;background:none;border:none;color:#888;padding:10px;font-size:13px;cursor:pointer">取消</button>');
  }
  function waitingHtml(m) {
    return '' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:6px">等待确认</div>' +
      '<div>订单标识号：<b style="color:#d44d44">' + m.payNum + '</b></div>' +
      '<div style="margin-top:6px">已打开支付页：扫码付款时，请在<b>备注里填这个标识号</b>，金额 ¥5。</div>' +
      '<div style="color:#888;font-size:12px;margin-top:8px">站长收到审核邮件、确认到账后会自动开通。着急可以点下面手动刷新。</div>' +
      '<div class="xp-state" style="margin-top:10px">状态：待支付 / 待确认…</div>' +
      '<button class="xp-refresh" style="width:100%;background:#07c160;color:#fff;border:none;border-radius:10px;padding:11px;font-size:14px;cursor:pointer;margin-top:10px">刷新状态</button>' +
      '<button class="xp-close" style="width:100%;background:none;border:none;color:#888;padding:10px;font-size:13px;cursor:pointer">先关掉，稍后再看</button>';
  }
  function memberHtml(m) {
    return '' +
      '<div style="font-size:17px;font-weight:700;margin-bottom:6px">🎉 完整版已开通</div>' +
      '<div>订单标识号：<b>' + m.payNum + '</b></div>' +
      '<div style="color:#888;font-size:12px;margin-top:6px">开通记录已保存在本机。换设备时凭通知邮箱里的支付成功邮件找回。</div>' +
      '<button class="xp-ok" style="width:100%;background:#07c160;color:#fff;border:none;border-radius:10px;padding:11px;font-size:14px;cursor:pointer;margin-top:12px">好的</button>' +
      '<button class="xp-reset" style="width:100%;background:none;border:none;color:#bbb;padding:8px;font-size:12px;cursor:pointer">清除本机开通记录（测试用）</button>';
  }

  /* ---------- flow control ---------- */
  var pollTimer = null;
  function stopPoll() { if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } }
  function closeModal() { mask.style.display = 'none'; stopPoll(); }

  function startPoll(m, container) {
    stopPoll();
    var tries = 0;
    pollTimer = setInterval(function () {
      tries++;
      if (tries > 120) { stopPoll(); return; }
      checkState(m.orderId, function (paid) {
        if (paid) {
          stopPoll();
          m.state = 1; saveMember(m); refreshBtn(); applyMode();
          renderMember(container, m);
        }
      });
    }, 5000);
  }

  function renderPlan(container, isWall) {
    container.innerHTML = planHtml('64920093@qq.com', isWall);
    var cancel = container.querySelector('.xp-cancel');
    if (cancel) cancel.onclick = closeModal;
    container.querySelector('.xp-go').onclick = function () {
      var email = container.querySelector('.xp-email').value.trim();
      var msg = container.querySelector('.xp-msg');
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) { msg.textContent = '先填一个正确的邮箱，开通结果要发到这里。'; return; }
      var goBtn = container.querySelector('.xp-go');
      goBtn.disabled = true; goBtn.textContent = '正在创建订单…';
      var body = new URLSearchParams({
        nickName: '背单词会员', money: '5.00', email: email, payType: 'Wechat',
        custom: 'true', info: '背单词完整版(测试)', mobile: 'false', device: navigator.userAgent
      });
      fetch('/xpay-api/pay/add', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() })
        .then(function (r) { return r.json(); })
        .then(function (d) {
          if (!d.success) { msg.textContent = '建单失败：' + (d.message || '未知错误') + '（同一网络两分钟内只能建一单，稍等再试）'; goBtn.disabled = false; goBtn.textContent = '去支付 ¥5'; return; }
          var nm = { orderId: d.result.id, payNum: d.result.payNum, email: email, state: 0 };
          saveMember(nm);
          setCookie('payId', nm.orderId); setCookie('payNum', nm.payNum);
          setCookie('picName', 'custom'); setCookie('money', '5.00'); setCookie('time', Date.now());
          window.open('http://107.172.32.153:8888/wechat', '_blank');
          renderWaiting(container, nm);
        })
        .catch(function (e) { msg.textContent = '建单出错：' + e.message; goBtn.disabled = false; goBtn.textContent = '去支付 ¥5'; });
    };
  }

  function renderWaiting(container, m) {
    container.innerHTML = waitingHtml(m);
    container.querySelector('.xp-close').onclick = function () { closeModal(); };
    container.querySelector('.xp-refresh').onclick = function () {
      var el = container.querySelector('.xp-state');
      if (el) el.textContent = '状态：查询中…';
      checkState(m.orderId, function (paid) {
        if (paid) {
          stopPoll(); m.state = 1; saveMember(m); refreshBtn(); applyMode();
          renderMember(container, m);
        } else if (el) { el.textContent = '状态：还没确认到，稍等再刷'; }
      });
    };
    startPoll(m, container);
  }

  function renderMember(container, m) {
    container.innerHTML = memberHtml(m);
    container.querySelector('.xp-ok').onclick = function () { closeModal(); applyMode(); };
    container.querySelector('.xp-reset').onclick = function () { clearMember(); refreshBtn(); closeModal(); applyMode(); };
  }

  function refreshBtn() { btn.textContent = isMember() ? '完整版已开通 ✓' : '开通完整版'; }
  refreshBtn();

  function applyMode() {
    var mode = getMode();
    var bs = toggle.querySelectorAll('button');
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute('data-m') === mode;
      bs[i].style.background = on ? '#07c160' : 'transparent';
      bs[i].style.color = on ? '#fff' : '#333';
    }
    if (mode === 'wall' && !isMember()) {
      wall.style.display = 'flex';
      var m = loadMember();
      if (m && m.orderId && m.state !== 1) renderWaiting(wallCard, m);
      else renderPlan(wallCard, true);
    } else {
      wall.style.display = 'none';
      if (getMode() !== 'wall') stopPoll();
    }
  }

  var tBtns = toggle.querySelectorAll('button');
  for (var i = 0; i < tBtns.length; i++) {
    tBtns[i].onclick = function () { setMode(this.getAttribute('data-m')); applyMode(); };
  }

  mask.addEventListener('click', function (e) { if (e.target === mask) closeModal(); });

  btn.onclick = function () {
    var m = loadMember();
    if (m && m.state === 1) { renderMember(card, m); mask.style.display = 'flex'; return; }
    if (m && m.orderId) {
      checkState(m.orderId, function (paid) {
        if (paid) { m.state = 1; saveMember(m); refreshBtn(); renderMember(card, m); }
        else renderWaiting(card, m);
        mask.style.display = 'flex';
      });
      return;
    }
    renderPlan(card, false);
    mask.style.display = 'flex';
  };

  var existing = loadMember();
  if (existing && existing.orderId && existing.state !== 1) {
    checkState(existing.orderId, function (paid) { if (paid) { existing.state = 1; saveMember(existing); refreshBtn(); applyMode(); } });
  }
  applyMode();
})();
