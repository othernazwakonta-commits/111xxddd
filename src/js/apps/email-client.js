import WindowManager from '../window-manager.js';
import StoryEngine from '../story/story-engine.js';

let _desktop = null;
export function setDesktop(d) { _desktop = d; }

// Runtime emails injected by story engine
window._runtimeEmails = window._runtimeEmails || [];

let _emailData = null;

async function loadEmails() {
  if (_emailData) return _emailData;
  const res = await fetch('../data/emails.json');
  _emailData = await res.json();
  return _emailData;
}

function getVisibleEmails(folder) {
  const data = _emailData || { inbox: [] };
  const all = [
    ...data.inbox,
    ...(data.chapter2 || []),
    ...(data.chapter3 || []),
    ...window._runtimeEmails
  ];

  return all.filter(e => {
    const inFolder = e.folder === folder;
    const chapterOk = !e.chapter || e.chapter <= currentChapter();
    const flagOk = !e.flag || StoryEngine.hasFlag(e.flag);
    return inFolder && chapterOk && flagOk;
  });
}

function currentChapter() {
  if (StoryEngine.hasFlag('chapter3_start')) return 3;
  if (StoryEngine.hasFlag('chapter2_start')) return 2;
  return 1;
}

const FOLDERS = ['odebrane', 'wysłane', 'robocze'];

const EmailClient = {
  async open() {
    await loadEmails();
    _desktop?.showEmailNotif(false);

    const existing = WindowManager.getByApp('email');
    if (existing) { WindowManager.restore(existing.id); return; }

    const { id, body } = WindowManager.open('email', {
      title: 'Poczta',
      width: 680,
      height: 440
    });

    body.innerHTML = `
      <div class="email-client">
        <div class="email-folders">
          ${FOLDERS.map(f => `
            <div class="email-folder-item" data-folder="${f}">
              ${folderLabel(f)}
              <span class="email-folder-count" data-folder-count="${f}"></span>
            </div>
          `).join('')}
        </div>
        <div class="email-list"></div>
        <div class="email-content">
          <div class="email-empty">[wybierz wiadomość]</div>
        </div>
      </div>
    `;

    let activeFolder = 'odebrane';
    let selectedEmail = null;

    const renderFolderList = () => {
      FOLDERS.forEach(f => {
        const unread = getVisibleEmails(f).filter(e => e.unread).length;
        const countEl = body.querySelector(`[data-folder-count="${f}"]`);
        if (countEl) countEl.textContent = unread > 0 ? unread : '';
      });
    };

    const renderEmails = (folder) => {
      activeFolder = folder;
      body.querySelectorAll('.email-folder-item').forEach(el => {
        el.classList.toggle('active', el.dataset.folder === folder);
      });
      const listEl = body.querySelector('.email-list');
      const emails = getVisibleEmails(folder);
      if (emails.length === 0) {
        listEl.innerHTML = '<div class="explorer-empty">[brak wiadomości]</div>';
        return;
      }
      listEl.innerHTML = emails.map((e, i) => `
        <div class="email-item ${e.unread ? 'unread' : ''} ${selectedEmail?.id === e.id ? 'selected' : ''}"
             data-idx="${i}">
          <div class="email-from">${e.from}</div>
          <div class="email-subject">${e.subject}</div>
          <div class="email-date">${e.date}</div>
        </div>
      `).join('');

      listEl.querySelectorAll('.email-item').forEach((el, i) => {
        el.addEventListener('click', () => {
          listEl.querySelectorAll('.email-item').forEach(e => e.classList.remove('selected'));
          el.classList.add('selected');
          const email = emails[i];
          email.unread = false;
          selectedEmail = email;
          renderContent(email);
          renderFolderList();
          StoryEngine.setFlag('opened_email');
          if (email.id === 'email_hospital') StoryEngine.setFlag('read_hospital_email');
          if (email.id === 'email_cleanup_warning') StoryEngine.setFlag('read_cleanup_email');
        });
      });
    };

    const renderContent = (email) => {
      const contentEl = body.querySelector('.email-content');
      contentEl.innerHTML = `
        <div class="email-header">
          <div class="hdr-subject">${email.subject}</div>
          <div class="hdr-meta">
            Od: ${email.from}<br>
            Do: ${email.to || '—'}<br>
            Data: ${email.date}
          </div>
        </div>
        <div class="email-body">${escapeHtml(email.body)}</div>
      `;
    };

    body.querySelectorAll('.email-folder-item').forEach(el => {
      el.addEventListener('click', () => {
        renderEmails(el.dataset.folder);
      });
    });

    renderFolderList();
    renderEmails('odebrane');
  }
};

function folderLabel(folder) {
  const map = { odebrane: 'Odebrane', wysłane: 'Wysłane', robocze: 'Robocze' };
  return map[folder] || folder;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br>');
}

export default EmailClient;
