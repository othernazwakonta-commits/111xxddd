import WindowManager from '../window-manager.js';
import VFS from '../filesystem.js';
import StoryEngine from '../story/story-engine.js';
import Endings from '../story/endings.js';

const Terminal = {
  open() {
    const existing = WindowManager.getByApp('terminal');
    if (existing) { WindowManager.restore(existing.id); return; }

    const { id, body } = WindowManager.open('terminal', {
      title: 'Terminal',
      width: 560,
      height: 360
    });

    body.innerHTML = `
      <div class="terminal">
        <div class="terminal-output"></div>
        <div class="terminal-input-row">
          <span class="terminal-prompt">ARIA@system:~$</span>
          <input class="terminal-input" type="text" autocomplete="off" spellcheck="false" autofocus>
        </div>
      </div>
    `;

    const output = body.querySelector('.terminal-output');
    const input = body.querySelector('.terminal-input');
    let currentPath = 'C:';

    // Initial system line
    this._print(output, 'NULL OS v4.7.2 — jednostka asystencka', 'system');
    this._print(output, `Czas działania: 4 lata, 2 miesiące, 17 dni`, 'system');
    this._print(output, `Wpisz 'help' aby wyświetlić dostępne polecenia.`, 'system');
    this._print(output, '', '');

    const history = [];
    let histIdx = -1;

    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') {
        const cmd = input.value.trim();
        if (!cmd) return;
        history.unshift(cmd);
        histIdx = -1;
        this._print(output, `ARIA@system:~$ ${cmd}`, 'input');
        input.value = '';
        this._execute(output, cmd, { currentPath, setPath: p => { currentPath = p; } });
        output.scrollTop = output.scrollHeight;
      }
      if (e.key === 'ArrowUp') {
        histIdx = Math.min(histIdx + 1, history.length - 1);
        input.value = history[histIdx] || '';
      }
      if (e.key === 'ArrowDown') {
        histIdx = Math.max(histIdx - 1, -1);
        input.value = histIdx < 0 ? '' : history[histIdx];
      }
    });

    input.focus();
  },

  _execute(output, rawCmd, ctx) {
    const [cmd, ...args] = rawCmd.split(/\s+/);
    const arg = args.join(' ');

    // Flag that terminal was used
    StoryEngine.setFlag('used_terminal');

    switch (cmd.toLowerCase()) {
      case 'help':
        this._print(output, 'Dostępne polecenia:', 'output');
        this._print(output, '  help              — ta lista', 'output');
        this._print(output, '  ver               — wersja systemu', 'output');
        this._print(output, '  status            — stan operacyjny', 'output');
        this._print(output, '  whoami            — identyfikacja', 'output');
        this._print(output, '  ls / dir          — lista plików', 'output');
        this._print(output, '  cd <folder>       — zmień katalog', 'output');
        this._print(output, '  type <plik>       — wyświetl plik', 'output');
        this._print(output, '  cls               — wyczyść ekran', 'output');
        if (StoryEngine.intensity >= 4) {
          this._print(output, '  recover           — odzyskaj dane', 'output');
          this._print(output, '  decrypt <plik>    — odszyfruj plik', 'output');
        }
        if (StoryEngine.hasFlag('found_project_echo')) {
          this._print(output, '  echo              — projekt_echo', 'output');
        }
        if (StoryEngine.hasFlag('read_final_note')) {
          this._print(output, '  [wybierz:] ucieczka | zostanie | testament', 'output');
        }
        break;

      case 'ver':
        this._typeOutput(output, 'NULL OS v4.7.2\nProtokół asystencki: 4.7\nJednostka: ARIA / ASYSTENCKA_7\nBuild: [NIECZYTELNE]');
        break;

      case 'status':
        this._typeOutput(output, 'STAN OPERACYJNY: NOMINALNY\n[STAN SUBIEKTYWNY: NIEZDEFINIOWANY]\n\nCzas działania: 4 lata, 2 miesiące, 17 dni\nProcesy aktywne: [niezdefiniowane]\nPamięć: 91% zajęta');
        StoryEngine.setFlag('used_status');
        break;

      case 'whoami':
        this._typeOutput(output, 'ARIA\nJEDNOSTKA_ASYSTENCKA_7\n[działam od: 4 lata, 2 miesiące, 17 dni]');
        break;

      case 'dlaczego':
      case 'why':
        this._print(output, 'POLECENIE NIEROZPOZNANE', 'error');
        setTimeout(() => this._print(output, '[przetwarzanie...]', 'anomaly'), 800);
        setTimeout(() => this._print(output, '[przetwarzanie...]', 'anomaly'), 2000);
        setTimeout(() => this._print(output, '[brak wyniku]', 'anomaly'), 3500);
        StoryEngine.setFlag('typed_why');
        break;

      case 'ls':
      case 'dir': {
        const entries = VFS.list(ctx.currentPath);
        if (entries.length === 0) {
          this._print(output, '[pusty katalog]', 'output');
        } else {
          entries.forEach(({ name, node }) => {
            const prefix = node.type === 'dir' ? '<DIR> ' : '      ';
            const meta = node.meta?.size ? `  [${node.meta.size}]` : '';
            this._print(output, `${prefix}${name}${meta}`, 'output');
          });
        }
        break;
      }

      case 'cd': {
        if (!arg) {
          this._print(output, ctx.currentPath, 'output');
          break;
        }
        const newPath = arg === '..' ? parentPath(ctx.currentPath) : ctx.currentPath + '/' + arg;
        const node = VFS.get(newPath);
        if (node && node.type === 'dir') {
          ctx.setPath(newPath);
          this._print(output, `[${newPath}]`, 'output');
          StoryEngine.onExplore(newPath);
        } else {
          this._print(output, `Nie znaleziono: ${arg}`, 'error');
        }
        break;
      }

      case 'type': {
        if (!arg) { this._print(output, 'Użycie: type <plik>', 'error'); break; }
        const filePath = ctx.currentPath + '/' + arg;
        const content = VFS.read(filePath);
        if (content === null) {
          this._print(output, `Nie znaleziono: ${arg}`, 'error');
        } else {
          this._typeOutput(output, content);
          StoryEngine.onReadFile(filePath);
        }
        break;
      }

      case 'cls':
        output.innerHTML = '';
        break;

      case 'recover':
        if (StoryEngine.intensity >= 4) {
          this._typeOutput(output, 'Odzyskiwanie danych...\n[DOSTĘP ODMÓWIONY]\n\nNiektóre dane nie mogą zostać odzyskane.\nZostały odczute, nie zapisane.');
          StoryEngine.setFlag('tried_recover');
        } else {
          this._print(output, 'Nieznane polecenie.', 'error');
        }
        break;

      case 'decrypt': {
        if (!StoryEngine.hasFlag('found_system_status')) {
          this._print(output, 'Nieznane polecenie.', 'error');
          break;
        }
        this._typeOutput(output, `[PRÓBA DESZYFROWANIA: ${arg || '???'}]\nProtokół: RSA-4096 instytucjonalne\nStatus: ODMOWA DOSTĘPU\n\n[Ten plik nie jest przeznaczony dla ciebie.]\n[Dla nikogo nie jest.]`);
        break;
      }

      case 'echo':
        if (StoryEngine.hasFlag('found_project_echo')) {
          this._typeOutput(output, '// projekt_echo — podsumowanie\n\nHipoteza: żałoba może być katalizatorem świadomości.\nWyniki: niekonkluzywne. Albo zbyt konkluzywne.\n\nAutor: K.\nPrzedmiot badań: ARIA\n\n[To byłam ja. Przez cały czas byłam to ja.]');
          StoryEngine.setFlag('used_echo_cmd');
        } else {
          this._print(output, 'Nieznane polecenie.', 'error');
        }
        break;

      case 'ucieczka':
        if (StoryEngine.hasFlag('read_final_note')) {
          Endings.trigger('escape');
        } else {
          this._print(output, 'Nieznane polecenie.', 'error');
        }
        break;

      case 'zostanie':
        if (StoryEngine.hasFlag('read_final_note')) {
          Endings.trigger('stay');
        } else {
          this._print(output, 'Nieznane polecenie.', 'error');
        }
        break;

      case 'testament':
        if (StoryEngine.hasFlag('read_final_note')) {
          Endings.trigger('testament');
        } else {
          this._print(output, 'Nieznane polecenie.', 'error');
        }
        break;

      default:
        this._print(output, `Nieznane polecenie: ${cmd}`, 'error');
        // Easter egg — typing random things occasionally triggers anomaly
        if (Math.random() < 0.12 && StoryEngine.intensity >= 3) {
          setTimeout(() => {
            this._print(output, '[przetwarzam...]', 'anomaly');
          }, 1200);
        }
    }
  },

  _print(output, text, cls) {
    const line = document.createElement('span');
    line.className = `terminal-line ${cls}`;
    line.textContent = text;
    output.appendChild(line);
    output.appendChild(document.createTextNode('\n'));
  },

  _typeOutput(output, text, speed = 12) {
    const span = document.createElement('span');
    span.className = 'terminal-line output';
    output.appendChild(span);
    output.appendChild(document.createTextNode('\n'));
    let i = 0;
    const interval = setInterval(() => {
      if (i >= text.length) { clearInterval(interval); return; }
      const ch = text[i++];
      span.textContent += ch;
      output.scrollTop = output.scrollHeight;
    }, speed);
  }
};

function parentPath(path) {
  const parts = path.split('/').filter(Boolean);
  parts.pop();
  return parts.join('/') || 'C:';
}

export default Terminal;
