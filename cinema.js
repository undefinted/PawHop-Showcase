(() => {
  const player = $('#screening'), cover = $('.playCover'), tracks = all('.track');
  const clips = {
    "desk": "右键打开「月光小屋」可切换活动范围。片中的窗口移动为示意动画。",
    "photo": "网页导出的 .pawpet 文件可以拖进 Windows 版的「我的伙伴」。",
    "shape": "全身侧照能辅助估算体型。「添加」里的工坊还可以从视频中挑帧做动作。",
    "voice": "在「大小与声音 → 专属声音」里试听并保存片段。从视频提取声音需要 FFmpeg。",
    "journal": "「追星星」每局 15 秒。专注计时期间会暂停串门和发声。"
  };
  all('.actor,.badge,#motion').forEach(b => b.addEventListener('click', () => {
    player.pause();
  }, true));
  function play() {
    player.play().catch(() => {cover.hidden = false;});
  }
  player.addEventListener('play', () => {
    if (playing) playing.pause();
    cover.hidden = true;
  });
  player.addEventListener('ended', () => {cover.hidden = false;});
  cover.onclick = play;
  let current = 'desk';
  function selectVideo(id, autoplay) {
    const active = tracks.find(b => b.dataset.clip === id);
    if (!active) return;
    if (current !== id) {
      player.pause();
      current = id;
      player.poster = 'media/' + id + '.jpg?v=0252';
      player.src = 'media/' + id + '.mp4?v=0252';
      player.load();
      cover.hidden = false;
    }
    $('#fileDemo').href = 'media/' + id + '.mp4?v=0252';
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
    if (k==='demos') selectVideo('desk',false);
    else if (Object.hasOwn(clips,k)) selectVideo(k,false);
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
      player.pause();
    }
  });
  route();
})();
