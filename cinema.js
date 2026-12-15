// The desktop frog's first 5.4 s, clocked by the same local WAV.
(() => {
  const frog = $('.milky'), sprite = $('.milky .sprite'), note = $('.bubble');
  const player = $('#screening'), cover = $('.playCover'), tracks = all('.track');
  const clips = {
    milky: '在上方草地连点奶蛙的肚子三下试试。Windows 版在「我的伙伴 → 奶蛙」里。',
    desk: '右键打开月光小屋，切换「原地陪伴」「跟随切换」或「自由串门」。片中为窗口移动示意。',
    photo: '用手机或电脑打开照片工坊，把导出的 .pawpet 文件拖进 Windows 版。一张照片做的是圆形相框。'
  };
  const audio = new Audio('media/Laugh.wav');
  audio.preload = 'auto';
  audio.volume = .76;
  const sheets = {};
  for (const name of ['touch', 'laugh']) {
    const sheet = sheets[name] = new Image();
    sheet.src = 'media/milky-' + name + '.webp?v=3';
  }
  let tick = 0, reactTimer = 0, resetTimer = 0, count = 0, previous = -Infinity;
  const normal = '试试戳奶蛙的肚子 × 3';
  function resetPose() {
    cancelAnimationFrame(tick);
    clearTimeout(reactTimer);
    frog.classList.remove('active');
    sprite.removeAttribute('style');
  }
  function stopFrog() {
    resetPose();
    audio.pause();
    count = 0;
    clearTimeout(resetTimer);
    note.textContent = normal;
  }
  function cell(name, i) {
    if (still || !sheets[name].naturalWidth) return;
    const rows = name === 'laugh' ? 9 : 6;
    i = Math.max(0, Math.min(Math.floor(i), 9 * rows - 1));
    sprite.style.backgroundImage = 'url("' + sheets[name].src + '")';
    sprite.style.backgroundSize = '900% ' + rows * 100 + '%';
    sprite.style.backgroundPosition = (i % 9) * 100 / 8 + '% ' + Math.floor(i / 9) * 100 / (rows - 1) + '%';
  }
  function touch(first, len) {
    resetPose();
    const start = performance.now();
    frog.classList.add('active');
    function frame(now) {
      const progress = Math.floor((now - start) * .015);
      if (progress < len) {
        cell('touch',first + progress);
        tick = requestAnimationFrame(frame);
      } else resetPose();
    }
    frame(start);
  }
  function laugh() {
    stopFrog();
    note.textContent = '哈哈哈哈哈！';
    frog.classList.add('active');
    audio.currentTime = 0;
    function frame() {
      cell('laugh',audio.currentTime * 15);
      if (!audio.ended) tick = requestAnimationFrame(frame);
    }
    frame();
    audio.play().catch(error => {
      if (error.name === 'AbortError') return;
      stopFrog();
      note.textContent = '到下方视频听笑声 ↓';
    });
  }
  audio.onended = stopFrog;
  frog.addEventListener('click', e => {
    if (playing) playing.pause();
    player.pause();
    if (!audio.paused) { stopFrog(); return; }
    const rect = frog.getBoundingClientRect();
    const x = e.detail ? (e.clientX - rect.left)/rect.width : .5;
    const y = e.detail ? (e.clientY - rect.top)/rect.height : .55;
    const now = performance.now();
    if (y < .34 || x < .22 || x > .78) {
      stopFrog();
      const head = y < .34;
      note.textContent = head ? '眯眼，再摸一下～' : '碰个手！';
      touch(head ? 0 : 24, head ? 24 : 27);
      resetTimer = setTimeout(() => {note.textContent = normal}, 1950);
      return;
    }
    clearTimeout(resetTimer);
    count = now - previous < 2150 ? count + 1 : 1;
    previous = now;
    if (count === 3) { laugh(); return; }
    note.textContent = count === 1 ? '再戳两下！  1 / 3' : '最后一下！  2 / 3';
    if (!still) frog.animate([{transform:'scale(1)'},{transform:'scale(1.1,.92)'},{transform:'scale(1)'}],{duration:250});
    resetTimer = setTimeout(stopFrog,2170);
  });
  all('.actor,.badge,#motion').forEach(b => b.addEventListener('click', () => {
    stopFrog();
    player.pause();
  }, true));
  function play() {
    player.play().catch(() => {cover.hidden = false;});
  }
  player.addEventListener('play', () => {
    if (playing) playing.pause();
    stopFrog();
    cover.hidden = true;
  });
  player.addEventListener('ended', () => {cover.hidden = false;});
  cover.onclick = play;
  let current = 'milky';
  function selectVideo(id, autoplay) {
    const active = tracks.find(b => b.dataset.clip === id);
    if (!active) return;
    if (current !== id) {
      player.pause();
      current = id;
      player.poster = 'media/' + id + '.jpg';
      player.src = 'media/' + id + '.mp4';
      player.load();
      cover.hidden = false;
    }
    $('#fileDemo').href = 'media/' + id + '.mp4';
    $('#summary').textContent = clips[id];
    const name = active.querySelector('b').textContent;
    cover.setAttribute('aria-label','播放' + name);
    player.setAttribute('aria-label',name);
    tracks.forEach(b => b.setAttribute('aria-current', String(b === active)));
    if (autoplay) {
      if (player.ended) player.currentTime = 0;
      play();
    }
  }
  function route() {
    const k = location.hash.slice(1);
    if (Object.hasOwn(clips,k)) selectVideo(k,false);
    else if (k) player.pause();
  }
  tracks.forEach(b => b.addEventListener('click', () => {
    history.replaceState(null,'','#' + b.dataset.clip);
    selectVideo(b.dataset.clip,true);
  }));
  window.addEventListener('hashchange',route);
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) {
      if (playing) playing.pause();
      player.pause(); stopFrog();
    }
  });
  route();
})();
