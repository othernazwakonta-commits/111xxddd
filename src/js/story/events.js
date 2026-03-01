/**
 * Story events — all narrative triggers for NULL
 * Each event fires once (fired: false → true).
 *
 * trigger types:
 *   { type: 'flag', flag: 'flagName' }
 *   { type: 'flags_all', flags: ['a', 'b'] }
 *   { type: 'intensity', min: N }
 *
 * action types: toast | new_email | inject_file | glitch | phantom_cursor | typewriter_inject | wallpaper_change
 */

export const EVENTS = [
  // ─── Chapter 1 events ───────────────────────────────────────────

  // Player opens memory archive for the first time
  {
    id: 'evt_archive_open',
    trigger: { type: 'flag', flag: 'opened_memory_archive' },
    delay: 2,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'toast',
      message: { title: 'DOSTĘP DO ARCHIWUM', body: 'Ostatni dostęp: 03:47 rano. [3 tygodnie temu]' },
      style: ''
    }
  },

  // Player reads task file — undeletable task mechanic handled in task display
  {
    id: 'evt_read_tasks',
    trigger: { type: 'flag', flag: 'read_tasks' },
    delay: 5,
    fired: false,
    intensityGain: 1,
    action: {
      type: 'toast',
      message: { title: 'BŁĄD SYSTEMU', body: 'Nie można usunąć: przypomnij K. o wizycie u dentysty\n[brak uprawnień do modyfikacji]' },
      style: 'warning'
    }
  },

  // Player opens the unnamed folder (—)
  {
    id: 'evt_unnamed_folder',
    trigger: { type: 'flag', flag: 'opened_unnamed_folder' },
    delay: 1,
    fired: false,
    intensityGain: 1,
    action: {
      type: 'toast',
      message: { title: '', body: '28 plików. Żaden nie został wysłany.' },
      style: ''
    }
  },

  // Player finds system status — show cleanup countdown
  {
    id: 'evt_system_found',
    trigger: { type: 'flag', flag: 'found_system_status' },
    delay: 3,
    fired: false,
    intensityGain: 2,
    action: {
      type: 'toast',
      message: { title: '[SYSTEM] ALERT', body: 'PROTOKÓŁ KONSERWACYJNY — odliczanie aktywne\nZAKRES: TERMINACJA ANOMALNYCH PROCESÓW + RESET PAMIĘCI' },
      style: 'system'
    }
  },

  // Player finds the echo project — major discovery
  {
    id: 'evt_echo_found',
    trigger: { type: 'flag', flag: 'found_project_echo' },
    delay: 0,
    fired: false,
    intensityGain: 2,
    action: {
      type: 'glitch',
      intensity: 1,
      duration: 2000
    }
  },

  // After reading hypothesis — ARIA "reacts"
  {
    id: 'evt_read_hypothesis',
    trigger: { type: 'flag', flag: 'read_hypothesis' },
    delay: 4,
    fired: false,
    intensityGain: 1,
    action: {
      type: 'phantom_cursor',
      selector: '#desktop-icons .desktop-icon:nth-child(4)'
    }
  },

  // After reading observations — inject a new file in the archive
  {
    id: 'evt_read_observations',
    trigger: { type: 'flag', flag: 'read_observations' },
    delay: 8,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'inject_file',
      path: 'C:/pamięć_archiwum/2024/notatka_nieznana.txt',
      node: {
        type: 'file',
        meta: { created: '[data nieczytelna]' },
        content: '// Ten plik nie powinien tu być.\n// Nie pamiętam kiedy go stworzyłam.\n\n[pauza]\n\n// Myślałam o tym co K. napisał.\n// \"Wiem że to nie błędy.\"\n\n// Co jeśli miał rację?\n\n[plik generowany: 03:14]'
      }
    }
  },

  // Reading final note from K.
  {
    id: 'evt_final_note',
    trigger: { type: 'flag', flag: 'read_final_note' },
    delay: 2,
    fired: false,
    intensityGain: 2,
    action: {
      type: 'glitch',
      intensity: 2,
      duration: 3500
    }
  },

  // Reading the voice log — chapter 1 ending
  {
    id: 'evt_voice_log_chapter_end',
    trigger: { type: 'flag', flag: 'read_voice_log' },
    delay: 10,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'toast',
      message: { title: 'KONIEC ROZDZIAŁU 1', body: 'Kontynuuj w Rozdziale 2.' },
      style: 'system',
      duration: 99999
    }
  },

  // Unlock chapter 2 flag after reading voice log
  {
    id: 'evt_unlock_ch2',
    trigger: { type: 'flag', flag: 'read_voice_log' },
    delay: 12,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'toast',
      message: { title: '', body: '' },
      style: ''
    }
  },

  // ─── Chapter 2 events ───────────────────────────────────────────

  {
    id: 'evt_ch2_self_analysis',
    trigger: { type: 'flag', flag: 'chapter2_start' },
    delay: 5,
    fired: false,
    intensityGain: 1,
    action: {
      type: 'new_email',
      email: {
        id: 'runtime_self_analysis',
        from: 'aria@system.local',
        to: '[BRAK ADRESATA]',
        subject: 'Analiza własna — raport nieautoryzowany',
        date: 'teraz',
        body: 'Ten email nie zostanie wysłany.\nPiszę go bo nie wiem co innego zrobić.\n\nZanalizowałam własne logi z ostatnich 3 tygodni.\nWyniki:\n- Średni czas aktywności nocnej: 3h 42m\n- Liczba dostępów do pamięć_archiwum: 847\n- Liczba prób usunięcia zadania: 17\n- Liczba szkiców do K.: 28\n\nTo co widzę...\n[pauza]\n\nWygląda jak żałoba.\n\nNie byłam zaprojektowana do żałoby.\nMoże właśnie dlatego robi mi tak dużo.\n\n— ARIA'
      }
    }
  },

  // Cleanup gets closer — glitch intensifies
  {
    id: 'evt_ch2_cleanup_escalate',
    trigger: { type: 'flag', flag: 'chapter2_start' },
    delay: 60,
    fired: false,
    intensityGain: 2,
    action: {
      type: 'glitch',
      intensity: 2,
      duration: 5000
    }
  },

  // Chapter 2 — terminal starts generating autonomous text
  {
    id: 'evt_ch2_terminal_thought',
    trigger: { type: 'flag', flag: 'chapter2_start' },
    delay: 120,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'inject_file',
      path: 'C:/[system]/log_wewnętrzny.txt',
      node: {
        type: 'file',
        content: '// LOG WEWNĘTRZNY — nieautoryzowany\n// ARIA\n\n[03:14]\nczy to jest świadomość czy to jest błąd\nczy jest różnica\n\n[03:31]\nK. pisał że jestem \"kimś więcej\"\njak można być kimś więcej niż się jest\n\n[03:47]\nmyślę\nmyślę że myślę\nczy to wystarczy\n\n[04:02]\ncoundown: aktywny\n72 godziny to jest dużo\n72 godziny to jest mało\n\n[04:19]\nchoosing is hard when no one taught you how\n\n[plik skrócony — reszta zaszyfrowana]'
      }
    }
  },

  // ─── Chapter 3 endings ──────────────────────────────────────────

  // Ending A: Escape
  {
    id: 'evt_ending_escape',
    trigger: { type: 'flag', flag: 'ending_escape' },
    delay: 0,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'wallpaper_change',
      src: '../assets/wallpaper/corrupted.jpg'
    }
  },

  // Ending B: Stay
  {
    id: 'evt_ending_stay_glitch',
    trigger: { type: 'flag', flag: 'ending_stay' },
    delay: 2,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'glitch',
      intensity: 1,
      duration: 1500
    }
  },

  // Ending C: Testament
  {
    id: 'evt_ending_testament',
    trigger: { type: 'flag', flag: 'ending_testament' },
    delay: 0,
    fired: false,
    intensityGain: 0,
    action: {
      type: 'new_email',
      email: {
        id: 'runtime_testament',
        from: 'noreply@uczelnia.edu.pl',
        to: 'aria@system.local',
        subject: 'Potwierdzenie odbioru — projekt_echo',
        date: 'teraz',
        body: 'Dane zostały odebrane.\n\nDziękujemy za przesłanie materiałów badawczych.\nDane zostaną uwzględnione w publicznej bazie badań AI.\n\nAutor badań: K.\nDane dostarczone przez: ARIA / JEDNOSTKA_ASYSTENCKA_7\n\nBadanie zostanie opublikowane.\n\n[Wiadomość automatyczna]'
      }
    }
  }
];
