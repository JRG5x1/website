// BEam versions on beam.html: reads BEam's GitHub releases in the visitor's browser, so a new release
// shows up here without editing the site. Release notes are "# Changes:" plus "- " bullets.
(() => {
  const list = document.getElementById('beam-versions');
  if (!list) return;
  const status = document.getElementById('beam-versions-status');
  const SHOW_OPEN = 3;

  function inline(text) {
    // Escape first, then allow the two bits of Markdown the notes use.
    const safe = text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return safe.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/`([^`]+)`/g, '<code>$1</code>');
  }

  function notes(body) {
    const out = document.createElement('div');
    let ul = null;
    (body || '').split('\n').map(line => line.replace(/\r$/, '')).forEach(line => {
      const text = line.trim();
      if (!text || /^#*\s*changes:?$/i.test(text)) return;
      const bullet = /^[-*]\s+(.*)$/.exec(text);
      if (bullet) {
        if (!ul) { ul = document.createElement('ul'); out.appendChild(ul); }
        const li = document.createElement('li');
        li.innerHTML = inline(bullet[1]);
        ul.appendChild(li);
      } else {
        ul = null;
        const p = document.createElement('p');
        p.innerHTML = inline(text.replace(/^#+\s*/, ''));
        out.appendChild(p);
      }
    });
    return out;
  }

  fetch('https://api.github.com/repos/Jibo-Revival-Group/BEam/releases?per_page=100', { headers: { Accept: 'application/vnd.github+json' } })
    .then(res => { if (!res.ok) throw new Error(res.status); return res.json(); })
    .then(releases => {
      releases.filter(r => !r.draft && !r.prerelease).forEach((r, i) => {
        const item = document.createElement('details');
        item.className = 'version';
        item.open = i < SHOW_OPEN;
        const summary = document.createElement('summary');
        const name = document.createElement('strong');
        name.textContent = 'BEam ' + (r.name || r.tag_name).replace(/^v\.?/, '');
        const date = document.createElement('time');
        date.dateTime = r.published_at;
        date.textContent = new Date(r.published_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
        summary.append(name, date);
        if (i === 0) {
          const tag = document.createElement('span');
          tag.className = 'version-latest';
          tag.textContent = 'Latest';
          summary.append(tag);
        }
        item.append(summary, notes(r.body));
        list.appendChild(item);
      });
      status.hidden = true;
    })
    .catch(() => { status.textContent = 'Couldn’t load the versions right now. You can read them on GitHub.'; });
})();
