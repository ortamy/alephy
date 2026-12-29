/**
 * checkers-comparator.js — Компаратор переводов (#translation-comparator).
 * Канон: панель ввода → секции слоёв (иврит / древние / современные) →
 * заметки исследователя и обзор покрытия демонстрационного корпуса.
 * Тексты без паспорта источника не являются проверенными свидетельствами.
 */

const TransComp = (function() {
  'use strict';

  var PAGE_PATH = 'pages/translation-comparator.html';

  // Демонстрационный корпус стиха (слои ТМ / древние / современные).
  const DATA = {
    'Берешит 1:1': {
      tm: 'בְּרֵאשִׁית בָּרָא אֱלֹהִים אֵת הַשָּׁמַיִם וְאֵת הָאָרֶץ',
      lxx: 'Ἐν ἀρχῇ ἐποίησεν ὁ θεὸς τὸν οὐρανὸν καὶ τὴν γῆν',
      synodal: 'В начале сотворил Бог небо и землю.'
    },
    'Берешит 1:2': {
      tm: 'וְהָאָרֶץ הָיְתָה תֹהוּ וָבֹהוּ וְחֹשֶׁךְ עַל־פְּנֵי תְהוֹם וְרוּחַ אֱלֹהִים מְרַחֶפֶת עַל־פְּנֵי הַמָּיִם',
      lxx: 'ἡ δὲ γῆ ἦν ἀόρατος καὶ ἀκατασκεύαστος, καὶ σκότος ἐπάνω τῆς ἀβύσσου, καὶ πνεῦμα θεοῦ ἐπεφέρετο ἐπάνω τοῦ ὕδατος',
      synodal: 'Земля же была безвидна и пуста, и тьма над бездною, и Дух Божий носился над водою.'
    },
    'Берешит 1:3': {
      tm: 'וַיֹּאמֶר אֱלֹהִים יְהִי אוֹר וַיְהִי אוֹר',
      lxx: 'καὶ εἶπεν ὁ θεός· γενηθήτω φῶς. καὶ ἐγένετο φῶς',
      synodal: 'И сказал Бог: да будет свет. И стал свет.'
    },
    'Теилим 23:1': {
      tm: 'מִזְמוֹר לְדָוִד יְהוָה רֹעִי לֹא אֶחְסָר',
      lxx: 'Ψαλμὸς τῷ Δαυίδ. Κύριος ποιμαίνει με, καὶ οὐδέν με ὑστερήσει',
      synodal: 'Псалом Давида. Господь — Пастырь мой; я ни в чем не буду нуждаться.'
    },
    'Теилим 23:2': {
      tm: 'בִּנְאוֹת דֶּשֶׁא יַרְבִּיצֵנִי עַל מֵי מְנֻחוֹת יְנַהֲלֵנִי',
      lxx: 'εἰς τόπον χλόης, ἐκεῖ με κατεσκήνωσεν, ἐπὶ ὕδατος ἀναπαύσεως ἐξέθρεψέν με',
      synodal: 'Он покоит меня на злачных пажитях и водит меня к водам тихим.'
    },
    'Исайя 53:5': {
      tm: 'וְהוּא מְחֹלָל מִפְּשָׁעֵינוּ מְדֻכָּא מֵעֲוֹנֹתֵינוּ מוּסַר שְׁלוֹמֵנוּ עָלָיו וּבַחֲבֻרָתוֹ נִרְפָּא לָנוּ',
      lxx: 'αὐτὸς δὲ ἐτραυματίσθη διὰ τὰς ἀνομίας ἡμῶν καὶ μεμαλάκισται διὰ τὰς ἁμαρτίας ἡμῶν· παιδεία εἰρήνης ἡμῶν ἐπʼ αὐτόν· τῷ μώλωπι αὐτοῦ ἡμεῖς ἰάθημεν',
      synodal: 'Он изъязвлен был за грехи наши и мучим за беззакония наши; наказание мира нашего было на Нем, и ранами Его мы исцелились.'
    },
    'Шмот 20:2': {
      tm: 'אָנֹכִי יְהוָה אֱלֹהֶיךָ אֲשֶׁר הוֹצֵאתִיךָ מֵאֶרֶץ מִצְרַיִם מִבֵּית עֲבָדִים',
      lxx: 'ἐγώ εἰμι κύριος ὁ θεός σου, ὅστις ἐξήγαγόν σε ἐκ γῆς Αἰγύπτου, ἐξ οἴκου δουλείας',
      synodal: 'Я Господь, Бог твой, который вывел тебя из земли Египетской, из дома рабства.'
    },
    'Шмот 20:3': {
      tm: 'לֹא יִהְיֶה לְךָ אֱלֹהִים אֲחֵרִים עַל פָּנָי',
      lxx: 'οὐκ ἔσονταί σοι θεοὶ ἕτεροι πλὴν ἐμοῦ',
      synodal: 'Да не будет у тебя других богов пред лицем Моим.'
    },
    'Дварим 6:4': {
      tm: 'שְׁמַע יִשְׂרָאֵל יְהוָה אֱלֹהֵינוּ יְהוָה אֶחָד',
      lxx: 'Ἄκουε, Ἰσραήλ· κύριος ὁ θεὸς ἡμῶν κύριος εἷς ἐστιν',
      synodal: 'Слушай, Израиль: Господь, Бог наш, Господь един есть.'
    }
  };

  /* Реестр возможных слоёв. Наличие карточки не доказывает наличие свидетеля. */
  var SECTIONS = [
    { key: 'hebrew', layers: [
      { key: 'tm', value: 'tm', name: 'Масоретский текст', code: 'TM', note: 'квадратное письмо, огласовки', hebrew: true },
      { key: 'qumran', value: 'qumran', name: 'Кумранский свиток', code: 'DSS', note: 'рукописный свидетель', hebrew: true, witness: true },
      { key: 'samaritan', value: 'samaritan', name: 'Самаритянское Пятикнижие', code: 'SP', note: 'самаритянская текстовая традиция', rtl: true, witness: true }
    ] },
    { key: 'ancient', layers: [
      { key: 'lxx', value: 'lxx', name: 'Септуагинта (LXX)', code: 'grc', note: 'греческий слой' },
      { key: 'peshitta', value: 'peshitta', name: 'Пешитта', code: 'syr', note: 'сирийский слой', rtl: true, witness: true },
      { key: 'vulgate', value: 'vulgate', name: 'Вульгата', code: 'lat', note: 'латинский слой' }
    ] },
    { key: 'modern', layers: [
      { key: 'synodal', value: 'synodal', name: 'Синодальный перевод', code: 'рус', note: 'славянский слой' },
      { key: 'modern', value: 'modern', name: 'Современный русский', code: 'рус', note: 'современный слой' }
    ] }
  ];

  var state = { verse: null, entry: null, witness: null };
  var witnesses = null;
  var loadPromise = null;
  var scopeRef = null;

  // ===== i18n и утилиты =====
  function t(key, fallback) {
    return window.AlephyI18n && window.AlephyI18n.t ? window.AlephyI18n.t(key, fallback) : fallback;
  }

  function escHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (char) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char];
    });
  }

  function dataPath(name) {
    return new URL('data/' + name, document.baseURI).href;
  }

  function setStatus(scope, message, stateName) {
    var status = scope.querySelector('#tc-status');
    if (!status) return;
    status.textContent = message || '';
    status.className = 'lab-status' + (stateName ? ' is-' + stateName : '');
  }

  // Только три встроенных примера; данные заметок не служат транскрипцией
  // свидетеля. Нельзя копировать ТМ в отсутствующий слой или принимать
  // неподтверждённое кодом значение sourceWitness за источник.
  function layerEvidence(layer, entry) {
    var value = entry && !layer.witness && typeof entry[layer.value] === 'string'
      ? entry[layer.value].trim() : '';
    return value
      ? { status: 'illustrative', text: value }
      : { status: 'unavailable', text: '' };
  }

  function loadWitnesses() {
    if (witnesses) return Promise.resolve(witnesses);
    if (loadPromise) return loadPromise;
    loadPromise = fetch(dataPath('witnesses.json'))
      .then(function(response) {
        if (!response.ok) throw new Error('HTTP ' + response.status);
        return response.json();
      })
      .then(function(data) {
        witnesses = Array.isArray(data) ? data : [];
        return witnesses;
      })
      .catch(function(error) {
        loadPromise = null;
        // Сбой сети не доказывает отсутствие записей. Другой запрос может повторить.
        witnesses = null;
        throw error;
      });
    return loadPromise;
  }

  function witnessFor(verse) {
    if (!witnesses) return null;
    var needle = String(verse || '').toLowerCase();
    for (var i = 0; i < witnesses.length; i++) {
      if (String(witnesses[i].ref || '').toLowerCase() === needle) return witnesses[i];
    }
    return null;
  }

  // ===== КАРТОЧКИ И ПОКРЫТИЕ =====
  function cardHtml(layer, entry) {
    var evidence = layerEvidence(layer, entry);
    var illustrative = evidence.status === 'illustrative';
    var textClass = 'tc-text' + (layer.hebrew ? ' tc-hebrew' : '');
    var dirAttr = layer.hebrew || layer.rtl ? ' dir="rtl"' : '';
    var status = illustrative
      ? t('lab.comparator.sourceIllustrative', 'Пример · не верифицирован')
      : t('lab.comparator.sourceUnavailable', 'Нет проверенных данных');
    var caveat = illustrative
      ? t('lab.comparator.provenanceIllustrative', 'Источник: демонстрационный корпус проекта. Издание и место в источнике не проверены; это не доказательство текстового расхождения.')
      : t('lab.comparator.provenanceUnavailable', 'Источник или проверенная транскрипция не представлены. Это не означает отсутствия стиха в традиции.');
    var body = illustrative
      ? '<div class="' + textClass + '"' + dirAttr + '>' + escHtml(evidence.text) + '</div>'
      : '<div class="lab-empty lab-empty--inline"><span class="lab-empty-glyph" aria-hidden="true">𐤀</span>' +
        '<p class="lab-empty-hint">' + escHtml(t('lab.comparator.layerEmpty', 'Нет загруженного текста')) + '</p></div>';

    return '<article class="tc-source-card" data-layer="' + escHtml(layer.key) +
      '" data-evidence-state="' + escHtml(evidence.status) + '">' +
      '<header class="tc-source-head">' +
      '<h3 class="tc-source-name">' + escHtml(layer.name) + '</h3>' +
      '<span class="tc-lang-chip">' + escHtml(layer.code) + '</span>' +
      '</header>' +
      '<p class="tc-source-note">' + escHtml(layer.note) + '</p>' +
      '<span class="tc-evidence-chip">' + escHtml(status) + '</span>' +
      body +
      '<p class="tc-source-caveat">' + escHtml(caveat) + '</p></article>';
  }

  function renderSections(scope, entry) {
    var stats = { illustrative: 0, unavailable: 0, verified: 0 };
    SECTIONS.forEach(function(section) {
      var grid = scope.querySelector('[data-tc-grid="' + section.key + '"]');
      var counter = scope.querySelector('[data-tc-count="' + section.key + '"]');
      var available = 0;
      section.layers.forEach(function(layer) {
        var status = layerEvidence(layer, entry).status;
        stats[status] += 1;
        if (status !== 'unavailable') available += 1;
      });
      // Показываем заполненные карточки, а не число заявленных свидетелей.
      if (counter) counter.textContent = String(available) + '/' + String(section.layers.length);
      if (grid) grid.innerHTML = section.layers.map(function(layer) {
        return cardHtml(layer, entry);
      }).join('');
      // Без паспорта источника нет пословной верифицированной разметки.
      var legend = scope.querySelector('[data-tc-legend="' + section.key + '"]');
      if (legend) legend.hidden = true;
    });
    return stats;
  }

  // ===== ЗАМЕТКИ И ПОКРЫТИЕ, НЕ МЕТРИКА ИСТИННОСТИ =====
  function researchNotes(witness) {
    if (!witness) return [];
    return [
      { chip: 'LXX', text: witness.lxx_note },
      { chip: 'QUMRAN', text: witness.qumran_note },
      { chip: 'PESHITTA', text: witness.peshitta_note },
      { chip: t('lab.comparator.paleoLayer', 'палео'), text: witness.paleo_analysis }
    ].filter(function(row) { return typeof row.text === 'string' && row.text.trim(); });
  }

  function renderAnalytics(scope, witness, stats, notesUnavailable) {
    var note = scope.querySelector('#tc-analysis-note');
    var badge = scope.querySelector('#tc-analysis-badge');
    var list = scope.querySelector('#tc-divergence-rows');
    var bars = scope.querySelector('#tc-bars');
    var noNotes = notesUnavailable
      ? t('lab.comparator.notesUnavailable', 'Не удалось загрузить исследовательские заметки. Попробуйте снова.')
      : t('lab.comparator.noWitnessNotProof', 'В локальном наборе нет записи для этого стиха. Это не доказывает совпадение свидетелей.');
    var notesLabel = t('lab.comparator.analysisUnverified', 'Непроверенные заметки');

    if (note) {
      note.textContent = witness
        ? t('lab.comparator.analysisCaveat', 'Авторская исследовательская заметка из локального корпуса; издание, место и вывод не верифицированы. ') +
          (witness.topic ? witness.topic + ' — ' : '') + (witness.note || '')
        : noNotes;
    }
    if (badge) {
      badge.className = 'wb-badge';
      badge.textContent = witness ? notesLabel : t('lab.comparator.analysisNoData', 'Нет данных для вывода');
    }
    if (list) {
      var rows = researchNotes(witness);
      list.innerHTML = rows.map(function(row) {
        return '<li class="tc-row">' +
          '<span class="tc-layer-chip">' + escHtml(row.chip) + '</span>' +
          '<p class="tc-row-text">' + escHtml(row.text) + '</p>' +
          '<span class="tc-row-type">' + escHtml(notesLabel) + '</span></li>';
      }).join('');
      list.hidden = !rows.length;
    }
    if (bars) {
      var total = stats.illustrative + stats.unavailable + stats.verified;
      var definitions = [
        { key: 'illustrative', label: t('lab.comparator.coverageIllustrative', 'Примеры без проверки'), value: stats.illustrative },
        { key: 'unavailable', label: t('lab.comparator.coverageUnavailable', 'Нет текста'), value: stats.unavailable },
        { key: 'verified', label: t('lab.comparator.coverageVerified', 'Проверенные источники'), value: stats.verified }
      ];
      bars.innerHTML = definitions.map(function(bar) {
        return '<div class="tc-bar-row" data-coverage="' + bar.key + '">' +
          '<span class="tc-bar-label">' + escHtml(bar.label) + '</span>' +
          '<span class="tc-bar"><span class="tc-bar-fill is-' + bar.key + '" style="width:' +
          Math.round((bar.value / (total || 1)) * 100) + '%" aria-hidden="true"></span></span>' +
          '<span class="tc-bar-value">' + bar.value + '/' + total + '</span></div>';
      }).join('');
    }
  }


  // ===== ПОИСК И СОСТОЯНИЯ =====
  function findVerse(query) {
    var exact = null;
    var partial = null;
    Object.keys(DATA).forEach(function(key) {
      var lower = key.toLowerCase();
      if (lower === query) exact = key;
      if (!partial && lower.indexOf(query) !== -1) partial = key;
    });
    return exact || partial;
  }

  function renderVerse(scope, verseKey, notesUnavailable) {
    var entry = DATA[verseKey];
    var results = scope.querySelector('#tc-results');
    var placeholder = scope.querySelector('#tc-placeholder');

    state.verse = verseKey;
    state.entry = entry;

    var stats = renderSections(scope, entry);
    renderAnalytics(scope, state.witness, stats, notesUnavailable);

    if (placeholder) placeholder.hidden = true;
    if (results) results.hidden = false;
  }

  function showEmpty(scope, hint) {
    var results = scope.querySelector('#tc-results');
    var placeholder = scope.querySelector('#tc-placeholder');
    if (results) results.hidden = true;
    if (placeholder) {
      placeholder.innerHTML = '<span class="lab-empty-glyph" aria-hidden="true">\uD800\uDF00</span>' +
        '<p class="lab-empty-hint">' + escHtml(hint) + '</p>';
      placeholder.hidden = false;
    }
  }

  function search(scope) {
    var input = scope.querySelector('#tc-search');
    if (!input) return;
    var raw = String(input.value || '').trim();
    var query = raw.toLowerCase();

    if (!query) {
      setStatus(scope, t('lab.comparator.errorEmpty', 'Введите ссылку на стих.'), 'error');
      showEmpty(scope, t('lab.comparator.emptyHint', 'Введите ссылку на стих и нажмите «Показать».'));
      return;
    }

    var demoVerse = findVerse(query);
    var run = function(notesUnavailable) {
      if (String(input.value || '').trim().toLowerCase() !== query) return;
      var note = witnessFor(raw);
      // Досье доступны по точной ссылке, даже если в демонстрационном
      // корпусе нет текста. Заметку никогда не превращаем в транскрипцию.
      var verseKey = demoVerse || (note && note.ref);
      if (!verseKey) {
        var notFound = notesUnavailable
          ? t('lab.comparator.notesUnavailable', 'Не удалось загрузить исследовательские заметки. Попробуйте снова.')
          : t('lab.comparator.notFound', 'Данные для «{ref}» пока не загружены. Примеры: Берешит 1:1, Шмот 20:2, Дварим 6:4.')
            .replace('{ref}', raw);
        setStatus(scope, notFound, 'error');
        showEmpty(scope, notFound);
        return;
      }
      state.witness = witnessFor(verseKey);
      renderVerse(scope, verseKey, notesUnavailable === true);
      setStatus(scope, (demoVerse
        ? t('lab.comparator.foundIllustrative', 'Показан демонстрационный пример: ')
        : t('lab.comparator.foundNote', 'Показана исследовательская заметка без проверенного текста: ')) +
        verseKey, 'success');
    };

    setStatus(scope, '', '');
    if (witnesses) {
      run(false);
      return;
    }
    loadWitnesses().then(function() { run(false); }).catch(function() { run(true); });
  }

  function clear(scope) {
    var input = scope.querySelector('#tc-search');
    if (input) input.value = '';
    state = { verse: null, entry: null, witness: null };
    setStatus(scope, '', '');
    showEmpty(scope, t('lab.comparator.emptyHint', 'Введите ссылку на стих и нажмите «Показать».'));
  }

  // ===== ИНИЦИАЛИЗАЦИЯ =====
  function bind(scope) {
    var form = scope.querySelector('#tc-form');
    if (form) form.addEventListener('submit', function(event) {
      event.preventDefault();
      search(scope);
    });

    scope.addEventListener('click', function(event) {
      var target = event.target;
      if (!target || !target.closest) return;
      var chip = target.closest('.lab-example-chip');
      if (!chip) return;
      var input = scope.querySelector('#tc-search');
      if (input) {
        input.value = chip.getAttribute('data-tc-example') || chip.textContent.trim();
        input.focus();
      }
      setStatus(scope, '', '');
    });
  }

  function init(container) {
    var scope = container || document.getElementById('translation-comparator');
    if (!scope) return;
    scopeRef = scope;

    if (window.AlephyI18n && window.AlephyI18n.applyTranslations) {
      window.AlephyI18n.applyTranslations(scope);
    }

    // Повторный заход на маршрут не должен дублировать слушатели.
    if (scope.dataset && scope.dataset.tcInit === '1') return;
    if (scope.dataset) scope.dataset.tcInit = '1';

    bind(scope);
    showEmpty(scope, t('lab.comparator.emptyHint', 'Введите ссылку на стих и нажмите «Показать».'));
  }

  return {
    init: init,
    search: function() { search(scopeRef || document.getElementById('translation-comparator')); },
    clear: function() { clear(scopeRef || document.getElementById('translation-comparator')); }
  };
})();

window.TransComp = TransComp;
