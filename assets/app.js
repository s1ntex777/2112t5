// ===== THEME TOGGLE =====
const html = document.documentElement;
const themeBtn = document.getElementById('theme');
const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
    html.setAttribute('data-theme', savedTheme);
} else {
    html.setAttribute('data-theme', 'light');
}
if (themeBtn) {
  themeBtn.addEventListener('click', () => {
    const t = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', t);
    localStorage.setItem('theme', t);
  });
}

// ===== COUNTDOWN =====
const target = new Date('2112-12-21T21:12:00');
function updateCountdown() {
  const now = new Date();
  let diff = target - now;
  if (diff < 0) diff = 0;
  const years = target.getFullYear() - now.getFullYear();
  const days = Math.floor(diff / 86400000);
  const weeks = Math.floor(days / 7);
  let months = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
  if (target.getDate() < now.getDate()) months -= 1;
  const byId = (id) => document.getElementById(id);
  if (byId('c-years')) byId('c-years').textContent = Math.max(0, years).toLocaleString('pl-PL');
  if (byId('c-days')) byId('c-days').textContent = days.toLocaleString('pl-PL');
  if (byId('c-weeks')) byId('c-weeks').textContent = weeks.toLocaleString('pl-PL');
  if (byId('c-months')) byId('c-months').textContent = Math.max(0, months).toLocaleString('pl-PL');
}
if(document.getElementById('countdown')) {
    updateCountdown();
    setInterval(updateCountdown, 60000);
}

// ===== TABS & ENTRIES (AJAX) =====
const entries = document.getElementById('entries');
const tabs = document.querySelectorAll('.tab');
const sortButtons = document.querySelectorAll('.sort-btn');
let currentCategory = 'Wszystkie';
let currentSort = 'newest';
let votedPosts = JSON.parse(localStorage.getItem('voted_posts')) || [];

function fetchEntries() {
  if (!entries) return;
  entries.innerHTML = '<div class="entry">Ładowanie...</div>';
  tabs.forEach((t) => t.classList.toggle('active', t.dataset.cat === currentCategory));
  sortButtons.forEach(b => b.classList.toggle('active', b.dataset.sort === currentSort));

  fetch(`?ajax=entries&category=${encodeURIComponent(currentCategory)}&sort=${currentSort}`)
    .then((r) => r.json())
    .then((data) => {
      entries.innerHTML = data.map(it => buildEntryHtml(it)).join('') || '<div class="entry">Brak wpisów.</div>';
    })
    .catch(() => { entries.innerHTML = '<div class="entry">Błąd wczytywania wpisów.</div>'; });
}

function escapeHtml(s) {
  return s ? s.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])) : '';
}

function buildEntryHtml(it, isFeatured = false) {
    const isVoted = votedPosts.includes(it.id.toString());
    const voteIcon = isVoted
      ? `<svg class="voted-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`
      : `<svg class="plus-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4.5v15m7.5-7.5h-15" /></svg>`;
    
    const content = escapeHtml(it.content);
    const isLong = content.length > 350 || content.split('\n').length > 6;
    const contentHtml = isLong 
        ? `<div class="entry-content truncated">${content}</div><button class="show-more-btn" data-action="expand">Pokaż więcej...</button>` 
        : `<div class="entry-content">${content}</div>`;

    const entryClasses = isFeatured ? "entry featured" : "entry";
    const copyIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>`;

    return `<div class="${entryClasses}" data-id="${it.id}">
      <a href="?wpis=${it.id}" class="entry-link">${contentHtml}</a>
      <div class="entry-footer">
        <div class="entry-meta">
          ${it.author ? escapeHtml(it.author) + ' • ' : ''}${new Date(it.created_at).toLocaleString('pl-PL')}${it.category ? ' • ' + escapeHtml(it.category) : ''}
        </div>
        <div class="entry-actions">
          <button class="copy-link-btn" data-action="copy" aria-label="Kopiuj link">${copyIcon}</button>
          <div class="vote-area">
            <button class="vote-btn ${isVoted ? 'voted' : ''}" data-action="vote" aria-label="Zagłosuj" ${isVoted ? 'disabled' : ''}>${voteIcon}</button>
            <span class="vote-count" id="votes-${it.id}">${it.votes}</span>
          </div>
        </div>
      </div>
    </div>`;
}

const isSingleView = new URLSearchParams(window.location.search).has('wpis');

if (entries && !isSingleView) {
  fetchEntries();
  tabs.forEach(t => t.addEventListener('click', () => { currentCategory = t.dataset.cat; fetchEntries(); }));
  sortButtons.forEach(b => b.addEventListener('click', () => { currentSort = b.dataset.sort; fetchEntries(); }));
} else if (isSingleView) {
    const entryElem = document.querySelector('.entry');
    if (entryElem) {
        const entryId = entryElem.dataset.id;
        const voteBtn = entryElem.querySelector('.vote-btn');
        const copyBtn = entryElem.querySelector('.copy-link-btn');
        copyBtn.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M13.19 8.688a4.5 4.5 0 011.242 7.244l-4.5 4.5a4.5 4.5 0 01-6.364-6.364l1.757-1.757m13.35-.622l1.757-1.757a4.5 4.5 0 00-6.364-6.364l-4.5 4.5a4.5 4.5 0 001.242 7.244" /></svg>`;

        const isVoted = votedPosts.includes(entryId);
        if (isVoted) {
            voteBtn.classList.add('voted');
            voteBtn.disabled = true;
            voteBtn.innerHTML = `<svg class="voted-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`;
        }
    }
}

document.body.addEventListener('click', function(e) {
  const button = e.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const entryElem = button.closest('.entry');
  if (!entryElem) return;
  const entryId = entryElem.dataset.id;

  if (action === 'vote' && !button.disabled) handleVote(button, entryId);
  else if (action === 'copy') handleCopy(button, entryId);
  else if (action === 'expand') { e.preventDefault(); handleExpand(button, entryElem); }
});

function handleVote(button, entryId) {
  button.classList.add('voted');
  button.disabled = true;
  fetch(`?ajax=vote&id=${entryId}`)
    .then(r => { if (!r.ok) throw new Error('Vote failed'); return r.json(); })
    .then(data => {
      if (data.success) {
        document.getElementById(`votes-${entryId}`).textContent = data.new_votes;
        votedPosts.push(entryId);
        localStorage.setItem('voted_posts', JSON.stringify(votedPosts));
        button.innerHTML = `<svg class="voted-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`;
      }
    }).catch(console.error);
}

function handleCopy(button, entryId) {
    const url = `${window.location.origin}${window.location.pathname}?wpis=${entryId}`;
    const originalIcon = button.innerHTML;
    const checkIcon = `<svg class="voted-icon" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>`;
    navigator.clipboard.writeText(url).then(() => {
        button.innerHTML = checkIcon;
        setTimeout(() => { button.innerHTML = originalIcon; }, 2000);
    });
}

function handleExpand(button, entryElem) {
  const content = entryElem.querySelector('.entry-content');
  content.classList.remove('truncated');
  button.remove();
}

const modal = document.getElementById('link-modal');
const actionButtons = document.querySelectorAll('.action-btn');
if (modal) {
  actionButtons.forEach(button => {
    button.addEventListener('click', e => {
      e.preventDefault();
      const bucket = button.dataset.bucket;
      openModal(`?ajax=get_link_details&go=${bucket}`);
    });
  });
  modal.addEventListener('click', e => {
    if (e.target.id === 'link-modal' || e.target.id === 'modal-cancel') closeModal();
  });
}

function openModal(apiUrl) {
  const titleElem = document.getElementById('modal-title');
  const urlLinkElem = document.getElementById('modal-url-link');
  const confirmBtn = document.getElementById('modal-confirm');
  titleElem.textContent = 'Szukam ciekawego linku...';
  urlLinkElem.textContent = '';
  urlLinkElem.href = '#';
  confirmBtn.href = '#';
  confirmBtn.style.pointerEvents = 'none'; confirmBtn.style.opacity = '0.5';
  modal.style.display = 'flex';
  setTimeout(() => modal.classList.add('visible'), 10);
  fetch(apiUrl).then(r => r.json()).then(data => {
      if (data.success) {
        titleElem.textContent = data.title;
        urlLinkElem.textContent = data.url;
        urlLinkElem.href = data.url;
        confirmBtn.href = data.url;
        confirmBtn.style.pointerEvents = 'auto'; confirmBtn.style.opacity = '1';
        confirmBtn.onclick = () => closeModal();
      } else { titleElem.textContent = data.message || 'Wystąpił błąd'; }
    }).catch(() => { titleElem.textContent = 'Nie udało się pobrać linku.'; });
}

function closeModal() {
  modal.classList.remove('visible');
  setTimeout(() => { modal.style.display = 'none'; }, 300);
}

(function showSubmissionToastIfNeeded(){
  const qp = new URLSearchParams(window.location.search);
  if (qp.get('posted') === '1') {
    try { history.replaceState(null, '', window.location.pathname); } catch (_) {}
    const style = document.createElement('style');
    style.textContent = `@keyframes toastIn{from{opacity:0;transform:translate(-50%,-56%)}to{opacity:1;transform:translate(-50%,-50%)}}@keyframes toastOut{to{opacity:0;transform:translate(-50%,-44%)}}.toast2112{position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);max-width:min(92vw,560px);padding:16px 18px;border-radius:16px;background:rgba(0,0,0,.82);color:#fff;font-family:-apple-system,BlinkMacSystemFont,"SF Pro Display",Inter,Segoe UI,Roboto,Ubuntu,system-ui,Arial,sans-serif;font-size:15px;line-height:1.4;box-shadow:0 18px 40px rgba(0,0,0,.35),inset 0 1px 0 rgba(255,255,255,.06);backdrop-filter:blur(10px);letter-spacing:.2px;text-align:center;white-space:pre-line;padding-inline:22px;animation:toastIn .28s ease both;z-index:9999}[data-theme=dark] .toast2112{background:rgba(15,15,15,.9);box-shadow:0 18px 50px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)}.toast2112.hide{animation:toastOut .3s ease forwards}`;
    document.head.appendChild(style);
    const toast = document.createElement('div');
    toast.className = 'toast2112';
    toast.textContent = 'Twoja wiadomość wyruszyła w drogę do roku 2112.\nTeraz przechodzi weryfikację w Komisji.';
    document.body.appendChild(toast);
    setTimeout(() => toast.classList.add('hide'), 2000);
    setTimeout(() => toast.remove(), 2300);
  }
})();

function typingEffect(element, phrases) {
    if (!element) return;
    let phraseIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let currentTimeout;
    function type() {
        const currentPhrase = phrases[phraseIndex];
        let displayText = '';
        let typingSpeed;
        if (isDeleting) {
            displayText = currentPhrase.substring(0, charIndex - 1);
            charIndex--;
            typingSpeed = 25;
        } else {
            displayText = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            typingSpeed = 60;
        }
        element.setAttribute('placeholder', displayText + '|');
        if (!isDeleting && charIndex === currentPhrase.length) {
            isDeleting = true;
            currentTimeout = setTimeout(type, 2000);
        } else if (isDeleting && charIndex === 0) {
            isDeleting = false;
            phraseIndex = (phraseIndex + 1) % phrases.length;
            currentTimeout = setTimeout(type, 500);
        } else {
            currentTimeout = setTimeout(type, typingSpeed);
        }
    }
    element.addEventListener('focus', () => {
        clearTimeout(currentTimeout);
        element.setAttribute('placeholder', 'Twoja wiadomość (wymagane)');
    });
    element.addEventListener('blur', () => {
        if(element.value === '') { type(); }
    });
    type();
}

const messageTextarea = document.getElementById('message-content');
if (messageTextarea) {
    const typingPhrases = [
        "Opisz smak, który powinien przetrwać do 2112 roku...",
        "Jaką radę dałbyś/dałabyś swojemu praprawnukowi?",
        "Jaki dźwięk z naszych czasów powinien usłyszeć świat?",
        "Podziel się przepisem kulinarnym, który nie może zaginąć.",
        "Jaka technologia najbardziej zdziwi ludzi za 100 lat?",
        "Opowiedz o najpiękniejszym miejscu, jakie widziałeś/aś."
    ];
    typingEffect(messageTextarea, typingPhrases);
}

function initFeaturedRotator() {
    const container = document.querySelector('.featured-section');
    if (!container || !container.dataset.entries) return;
    const entriesData = JSON.parse(container.dataset.entries);
    if (entriesData.length === 0) return;
    const entryContainer = document.getElementById('featured-entry-container');
    let currentIndex = 0;

    function showEntry(index) {
        entryContainer.innerHTML = buildEntryHtml(entriesData[index], true);
    }

    function rotateEntry() {
        const currentEntryElement = entryContainer.querySelector('.entry');
        if(currentEntryElement) {
            currentEntryElement.classList.add('fade-out');
        }
        setTimeout(() => {
            currentIndex = (currentIndex + 1) % entriesData.length;
            showEntry(currentIndex);
        }, 500);
    }

    showEntry(currentIndex);

    if (entriesData.length > 1) {
        setInterval(rotateEntry, 10000);
    }
}

initFeaturedRotator();