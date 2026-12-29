(() => {
  'use strict';
  const API = 'https://api.github.com';
  const API_VERSION = '2022-11-28';
  const $ = id => document.getElementById(id);
  const list = $('video-list');
  const ownerInput = $('repo-owner');
  const repoInput = $('repo-name');
  const branchInput = $('repo-branch');
  const tokenInput = $('github-token');
  const status = $('status-message');
  let loadedSha = '';
  let loadedVideos = [];
  let loadedHome = { featuredId: '', secondaryId: '' };
  let connected = false;

  try {
    ownerInput.value = localStorage.getItem('raman_video_repo_owner') || '';
    repoInput.value = localStorage.getItem('raman_video_repo_name') || '3dportraman';
    branchInput.value = localStorage.getItem('raman_video_repo_branch') || 'main';
  } catch (_) { /* Storage is optional; nothing secret is stored here. */ }

  function setStatus(message, kind = '') {
    status.textContent = message;
    status.className = `status-message ${kind}`.trim();
  }

  function slugify(value) {
    return String(value || '').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 48) || 'video';
  }

  function parseDriveId(value) {
    try {
      const url = new URL(value);
      if (url.protocol !== 'https:' || !['drive.google.com', 'www.drive.google.com'].includes(url.hostname)) return '';
      const match = url.pathname.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
      const id = match?.[1] || url.searchParams.get('id') || '';
      return /^[a-zA-Z0-9_-]{10,}$/.test(id) ? id : '';
    } catch (_) { return ''; }
  }

  function apiHeaders(token) {
    return {
      'Accept': 'application/vnd.github+json',
      'Authorization': `Bearer ${token}`,
      'X-GitHub-Api-Version': API_VERSION
    };
  }

  function repoPath() {
    const owner = ownerInput.value.trim();
    const repo = repoInput.value.trim();
    const branch = branchInput.value.trim() || 'main';
    if (!owner || !repo) throw new Error('Enter your GitHub owner and repository name first.');
    return { owner, repo, branch, url: `${API}/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}/contents/videos.json?ref=${encodeURIComponent(branch)}` };
  }

  async function getRemote(token) {
    const config = repoPath();
    const response = await fetch(config.url, { headers: apiHeaders(token), cache: 'no-store' });
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) {
      if (response.status === 401) throw new Error('GitHub rejected this token. Check that it is valid and has not expired.');
      if (response.status === 404) throw new Error('Could not find videos.json or the repository. Confirm owner, repository, branch and token access.');
      if (response.status === 403) throw new Error('GitHub denied access. The fine-grained token needs Contents: Read and write on this repository.');
      throw new Error(payload.message || `GitHub returned ${response.status}.`);
    }
    const binary = atob((payload.content || '').replace(/\s/g, ''));
    const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
    const content = new TextDecoder('utf-8').decode(bytes);
    let data;
    try { data = JSON.parse(content); } catch (_) { throw new Error('videos.json is not valid JSON. Fix the file before using the manager.'); }
    return { data, sha: payload.sha, config };
  }

  function categoryOptions(selected) {
    return [
      ['motion', 'Motion Design'],
      ['walkthrough', 'Walkthrough'],
      ['ai-ad', 'AI Ad']
    ].map(([value, label]) => `<option value="${value}"${value === selected ? ' selected' : ''}>${label}</option>`).join('');
  }

  function createEntry(video = {}) {
    const entry = document.createElement('article');
    entry.className = 'video-entry';
    entry.dataset.entryId = video.id || '';
    entry.innerHTML = `
      <div class="entry-top">
        <div class="entry-name"><span class="entry-number"></span><strong class="entry-title">New video</strong></div>
        <div class="entry-actions">
          <button class="icon-button move-up" type="button" aria-label="Move video up" title="Move up">↑</button>
          <button class="icon-button move-down" type="button" aria-label="Move video down" title="Move down">↓</button>
          <button class="icon-button delete" type="button" aria-label="Remove video" title="Remove">×</button>
        </div>
      </div>
      <div class="fields">
        <label>VIDEO TITLE<input class="field-title" type="text" maxlength="100" placeholder="e.g. Product launch film" value=""></label>
        <label>VIDEO CATEGORY<select class="field-category">${categoryOptions(video.category || 'motion')}</select></label>
        <label class="full">GOOGLE DRIVE SHARE LINK<input class="field-drive" type="url" placeholder="https://drive.google.com/file/d/…/view?usp=sharing" value=""></label>
        <label class="full">SHORT DESCRIPTION<textarea class="field-description" maxlength="220" placeholder="A short line that tells visitors what this video is about."></textarea></label>
        <label class="full">OPTIONAL THUMBNAIL IMAGE URL<input class="field-poster" type="url" placeholder="Leave blank to use the Google Drive video thumbnail." value=""></label>
      </div>
      <p class="entry-footnote">ID: <code class="field-id"></code> · Leave the Drive link empty to keep this item as a private draft. Drafts do not appear on your public portfolio.</p>`;
    entry.querySelector('.field-title').value = video.title || '';
    entry.querySelector('.field-drive').value = video.driveUrl || '';
    entry.querySelector('.field-description').value = video.description || '';
    entry.querySelector('.field-poster').value = video.poster || '';
    entry.querySelector('.move-up').addEventListener('click', () => {
      const previous = entry.previousElementSibling;
      if (previous) list.insertBefore(entry, previous);
      refreshEntries();
    });
    entry.querySelector('.move-down').addEventListener('click', () => {
      const next = entry.nextElementSibling;
      if (next) list.insertBefore(next, entry);
      refreshEntries();
    });
    entry.querySelector('.delete').addEventListener('click', () => {
      entry.remove();
      refreshEntries();
    });
    entry.querySelector('.field-title').addEventListener('input', refreshEntries);
    refreshEntries();
    return entry;
  }

  function readEntries() {
    const result = [];
    const used = new Set();
    for (const entry of list.querySelectorAll('.video-entry')) {
      const title = entry.querySelector('.field-title').value.trim();
      const driveUrl = entry.querySelector('.field-drive').value.trim();
      if (!title && !driveUrl) continue;
      if (!title) throw new Error('Every video with a Drive link needs a title.');
      if (driveUrl && !parseDriveId(driveUrl)) throw new Error(`The Google Drive link for “${title}” is not recognised. Paste a Drive file share link.`);
      const base = entry.dataset.entryId || slugify(title);
      let id = base;
      let suffix = 2;
      while (used.has(id)) id = `${base}-${suffix++}`;
      used.add(id);
      entry.dataset.entryId = id;
      const category = entry.querySelector('.field-category').value;
      const description = entry.querySelector('.field-description').value.trim();
      const poster = entry.querySelector('.field-poster').value.trim();
      if (poster) {
        let parsed;
        try { parsed = new URL(poster); } catch (_) { throw new Error(`The thumbnail for “${title}” must be a valid https image URL.`); }
        if (parsed.protocol !== 'https:') throw new Error(`The thumbnail for “${title}” must use https.`);
      }
      result.push({ id, title, description, category, driveUrl, poster });
    }
    return result;
  }

  function refreshEntries() {
    const entries = [...list.querySelectorAll('.video-entry')];
    const usedIds = new Set();
    entries.forEach((entry, index) => {
      entry.querySelector('.entry-number').textContent = String(index + 1).padStart(2, '0');
      const title = entry.querySelector('.field-title').value.trim();
      entry.querySelector('.entry-title').textContent = title || 'New video';
      if (title) {
        const base = entry.dataset.entryId || slugify(title);
        let uniqueId = base;
        let suffix = 2;
        while (usedIds.has(uniqueId)) uniqueId = `${base}-${suffix++}`;
        entry.dataset.entryId = uniqueId;
        usedIds.add(uniqueId);
      }
      entry.querySelector('.field-id').textContent = entry.dataset.entryId || '—';
      entry.querySelector('.move-up').disabled = index === 0;
      entry.querySelector('.move-down').disabled = index === entries.length - 1;
    });
    $('video-count').textContent = `${entries.length} ${entries.length === 1 ? 'ENTRY' : 'ENTRIES'}`;
    updateHomeSelectors();
    $('save-button').disabled = !connected;
  }

  function updateHomeSelectors() {
    const featured = $('home-featured');
    const secondary = $('home-secondary');
    const oldFeatured = featured.value;
    const oldSecondary = secondary.value;
    const rows = [...list.querySelectorAll('.video-entry')];
    const options = rows.map(entry => {
      const title = entry.querySelector('.field-title').value.trim();
      const url = entry.querySelector('.field-drive').value.trim();
      const id = entry.dataset.entryId || (title ? slugify(title) : '');
      return { id, title: title || 'Untitled video', draft: !parseDriveId(url) };
    }).filter(item => item.title !== 'Untitled video');
    const fill = (select, placeholder, previous) => {
      select.replaceChildren(new Option(placeholder, ''));
      options.forEach(item => select.add(new Option(`${item.title}${item.draft ? ' · draft' : ''}`, item.id)));
      if (options.some(item => item.id === previous)) select.value = previous;
    };
    fill(featured, 'Select the large featured card', oldFeatured || loadedHome.featuredId);
    fill(secondary, 'Select the second card', oldSecondary || loadedHome.secondaryId);
  }

  function renderData(data) {
    loadedVideos = Array.isArray(data.videos) ? data.videos : [];
    loadedHome = { featuredId: data.home?.featuredId || '', secondaryId: data.home?.secondaryId || '' };
    list.replaceChildren();
    if (loadedVideos.length) loadedVideos.forEach(video => list.appendChild(createEntry(video)));
    else list.appendChild(createEntry());
    refreshEntries();
    $('home-featured').value = loadedHome.featuredId;
    $('home-secondary').value = loadedHome.secondaryId;
  }

  async function connectAndLoad() {
    try {
      const token = tokenInput.value.trim();
      if (!token) throw new Error('Paste your fine-grained GitHub token first.');
      setStatus('Connecting to GitHub and loading videos.json…');
      $('load-button').disabled = true;
      const result = await getRemote(token);
      loadedSha = result.sha;
      renderData(result.data);
      connected = true;
      refreshEntries();
      try {
        localStorage.setItem('raman_video_repo_owner', result.config.owner);
        localStorage.setItem('raman_video_repo_name', result.config.repo);
        localStorage.setItem('raman_video_repo_branch', result.config.branch);
      } catch (_) { /* Optional. */ }
      setStatus(`Connected. Loaded ${loadedVideos.length} entries from ${result.config.owner}/${result.config.repo}.`, 'success');
    } catch (error) {
      connected = false;
      refreshEntries();
      setStatus(error.message, 'error');
    } finally {
      $('load-button').disabled = false;
    }
  }

  function toBase64Utf8(value) {
    const bytes = new TextEncoder().encode(value);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  async function saveToGitHub() {
    try {
      if (!connected || !loadedSha) throw new Error('Connect to GitHub and load your current videos first.');
      const token = tokenInput.value.trim();
      if (!token) throw new Error('Enter your GitHub token again before saving. It is not stored by this page.');
      const videos = readEntries();
      const featuredId = $('home-featured').value;
      const secondaryId = $('home-secondary').value;
      if (featuredId && featuredId === secondaryId) throw new Error('Choose two different videos for the homepage featured and second cards.');
      const data = { home: { featuredId, secondaryId }, videos };
      const config = repoPath();
      setStatus('Checking the latest GitHub version before saving…');
      $('save-button').disabled = true;
      const latest = await getRemote(token);
      if (latest.sha !== loadedSha) throw new Error('videos.json changed on GitHub after you loaded it. Reload from GitHub before saving, so another edit is not overwritten.');
      const content = JSON.stringify(data, null, 2) + '\n';
      const response = await fetch(`${API}/repos/${encodeURIComponent(config.owner)}/${encodeURIComponent(config.repo)}/contents/videos.json`, {
        method: 'PUT',
        headers: { ...apiHeaders(token), 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: 'Update portfolio video library', content: toBase64Utf8(content), sha: loadedSha, branch: config.branch })
      });
      const payload = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(payload.message || `GitHub could not save the file (${response.status}).`);
      loadedSha = payload.content?.sha || loadedSha;
      loadedVideos = videos;
      loadedHome = data.home;
      setStatus('Saved successfully. GitHub now has your updated videos.json. Your connected Vercel deployment should rebuild from this commit.', 'success');
    } catch (error) {
      setStatus(error.message, 'error');
    } finally {
      $('save-button').disabled = !connected;
    }
  }

  $('load-button').addEventListener('click', connectAndLoad);
  $('save-button').addEventListener('click', saveToGitHub);
  $('add-video').addEventListener('click', () => {
    const blank = list.querySelector('.empty-editor');
    if (blank) blank.remove();
    list.appendChild(createEntry({ category: 'motion' }));
    refreshEntries();
    list.lastElementChild?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  [ownerInput, repoInput, branchInput].forEach(input => input.addEventListener('change', () => { connected = false; refreshEntries(); }));
  $('token-help').addEventListener('click', event => {
    // Link is the official GitHub fine-grained token creation screen.
  });
})();
