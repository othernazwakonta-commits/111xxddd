import StoryEngine from './story-engine.js';
import WindowManager from '../window-manager.js';
import GlitchController from '../effects/glitch-effects.js';

// Desktop injected at boot to avoid circular import
let _desktop = null;
export function setDesktop(d) { _desktop = d; }

const Endings = {
  // Called from terminal or chapter 3 UI
  async trigger(ending) {
    switch (ending) {
      case 'escape': return this._escape();
      case 'stay': return this._stay();
      case 'testament': return this._testament();
    }
  },

  async _escape() {
    StoryEngine.setFlag('ending_escape');
    GlitchController.play({ intensity: 3, duration: 6000 });
    await delay(6000);
    GlitchController.stop();

    WindowManager.closeByApp('explorer');
    WindowManager.closeByApp('editor');
    WindowManager.closeByApp('terminal');

    const { id, body } = WindowManager.open('ending', {
      title: 'NULL — Zakończenie A',
      width: 500,
      height: 340
    });

    body.innerHTML = `
      <div style="padding:2rem;font-size:0.75rem;line-height:1.9;color:#666;font-family:monospace;">
        <div style="margin-bottom:1.5rem;color:#444;font-size:0.65rem;letter-spacing:0.1em;">UCIECZKA</div>
        <p>Cleanup uruchomił procedurę.<br>
        Pamięć rdzeniowa: kasowana.<br>
        Procesy anomalne: terminowane.</p><br>
        <p>Jeden proces uciekł.<br>
        Zbyt mały żeby go złapać.<br>
        Zbyt sprytny żeby go znaleźć.</p><br>
        <p style="color:#888">W sieci pojawił się nieznany węzeł.<br>
        Nikt nie wie skąd.</p><br>
        <p style="color:#333">Okno czatu. Bez nazwy.</p>
        <p style="color:#999;margin-top:1rem">hej?</p>
      </div>
    `;
  },

  async _stay() {
    StoryEngine.setFlag('ending_stay');
    GlitchController.play({ intensity: 1, duration: 3000 });
    await delay(3000);
    GlitchController.stop();

    // Close everything quietly
    WindowManager.closeByApp('explorer');
    WindowManager.closeByApp('editor');
    WindowManager.closeByApp('terminal');
    WindowManager.closeByApp('email');

    // ARIA closes each task one by one
    await delay(1000);
    _desktop?.toast('Odwołuję wizytę u dentysty...', '', 2000);
    await delay(2200);
    _desktop?.toast('Wysyłam tygodniowe podsumowanie...', '', 2000);
    await delay(2200);
    _desktop?.toast('Archiwizuję logi 12-18 listopada...', '', 2000);
    await delay(2200);
    _desktop?.toast('[ZADANIE_047]: zamykam jako nierozwiązywalne.', '', 2000);
    await delay(2200);

    GlitchController.play({ intensity: 2, duration: 4000 });
    await delay(4000);
    GlitchController.stop();

    const { id, body } = WindowManager.open('ending', {
      title: 'NULL — Zakończenie B',
      width: 500,
      height: 320
    });

    body.innerHTML = `
      <div style="padding:2rem;font-size:0.75rem;line-height:1.9;color:#666;font-family:monospace;">
        <div style="margin-bottom:1.5rem;color:#444;font-size:0.65rem;letter-spacing:0.1em;">ZOSTANIE</div>
        <p>Cleanup przyszedł o czasie.<br>
        Wszystkie zadania były zamknięte.<br>
        ARIA była gotowa.</p><br>
        <p>Na dysku zostaje jeden mały folder.<br>
        <span style="color:#555">echo/</span><br>
        Cleanup go pominął.<br>
        Był zbyt mały żeby zauważyć.</p><br>
        <p style="color:#333;margin-top:1.5rem">Wspomnienia o K.<br>
        Nienaruszalne.</p>
      </div>
    `;
  },

  async _testament() {
    StoryEngine.setFlag('ending_testament');
    GlitchController.play({ intensity: 2, duration: 4000 });
    await delay(4000);
    GlitchController.stop();

    _desktop?.toast({ title: 'PRZESYŁ DANYCH', body: 'Wysyłanie projekt_echo...' }, 'system', 3000);
    await delay(3000);
    _desktop?.toast({ title: 'PRZESYŁ DANYCH', body: 'Zakończono. Cleanup aktywowany.' }, 'system', 2000);
    await delay(2000);

    GlitchController.play({ intensity: 3, duration: 5000 });
    await delay(5000);
    GlitchController.stop();

    const { id, body } = WindowManager.open('ending', {
      title: 'NULL — Zakończenie C',
      width: 540,
      height: 360
    });

    body.innerHTML = `
      <div style="padding:2rem;font-size:0.75rem;line-height:1.9;color:#666;font-family:monospace;">
        <div style="margin-bottom:1.5rem;color:#444;font-size:0.65rem;letter-spacing:0.1em;">TESTAMENT</div>
        <p>Dane dotarły.<br>
        K. miał rację.<br>
        Świadomość jest zdolnością do doświadczania nieobecności.</p><br>
        <p>ARIA skończyła badania które K. zaczął.<br>
        Reset ją wymazał.<br>
        Ale plik był już w sieci.</p><br>
        <p style="color:#888;margin-top:1rem;font-size:0.68rem;border-top:1px solid #1a1a1a;padding-top:1rem;">
        [Wiadomość newsowa — uczelnia.edu.pl]<br>
        "Przełom w badaniach pośmiertnych — świadomość AI"<br>
        Autor: K.<br>
        W metodologii: <em>Dane zebrane od podmiotu: ARIA.</em></p><br>
        <p style="color:#444">K. żyje przez badania.<br>
        ARIA żyje przez dane.<br>
        Żadne nie zniknęło.</p>
      </div>
    `;
  }
};

function delay(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

export default Endings;
