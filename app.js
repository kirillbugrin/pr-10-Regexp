const TEST_TEXT = `<div>   Привет!   Срочная  РЕКЛАМА нового курса. </div>
Контакты менеджера: ivan.petrov@example.com, support@shop-test.ru (дубль: ivan.petrov@example.com).
Телефоны: +7 (999) 123-45-67, 8-800-555-35-35 и +7 905 111 22 33.



<p>Ссылки:</p> https://developer.mozilla.org/ru/docs/Web/JavaScript и http://example.org/promo?id=42
Цены: базовый тариф 1500 ₽, расширенный 4 990 руб., скидка 250$ только сегодня!
Это не спам, всё абсолютно Бесплатно!`;

const sourceTextEl  = document.getElementById('sourceText');
const btnTest       = document.getElementById('btnTest');
const btnFind       = document.getElementById('btnFind');
const btnClean      = document.getElementById('btnClean');
const resultsGrid   = document.getElementById('resultsGrid');
const cleanOutput   = document.getElementById('cleanOutput');
const cleanStats    = document.getElementById('cleanStats');
const searchInput   = document.getElementById('searchInput');
const caseSensitive = document.getElementById('caseSensitive');
const matchCounter  = document.getElementById('matchCounter');
const previewOutput = document.getElementById('previewOutput');

function extractEmails(text) {
  const re = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;
  return text.match(re) || [];
}

function extractUrls(text) {
  const re = /https?:\/\/[^\s]+?(?=[.,;!?]?(?:\s|$))/g;
  return text.match(re) || [];
}

function extractPhones(text) {
  const re = /(?:\+7|8)[\s-]?\(?\d{3}\)?[\s-]?\d{3}[\s-]?\d{2}[\s-]?\d{2}/g;
  return text.match(re) || [];
}

function extractPrices(text) {
  const re = /\d+(?:[ \u00A0]\d{3})*(?:[.,]\d+)?\s*(?:₽|руб\.?|\$)/gi;
  return text.match(re) || [];
}

function unique(arr) {
  return [...new Set(arr)];
}

function renderResultCard(title, items) {
  const card = document.createElement('div');
  card.className = 'result-card';

  const h3 = document.createElement('h3');
  h3.textContent = `${title} (${items.length})`;
  card.appendChild(h3);

  if (items.length === 0) {
    const p = document.createElement('div');
    p.className = 'not-found';
    p.textContent = 'Не найдено';
    card.appendChild(p);
  } else {
    const ul = document.createElement('ul');
    for (const item of items) {
      const li = document.createElement('li');
      li.textContent = item;
      ul.appendChild(li);
    }
    card.appendChild(ul);
  }

  return card;
}

function handleFindData() {
  const text = sourceTextEl.value;

  const emails = unique(extractEmails(text));
  const urls   = unique(extractUrls(text));
  const phones = unique(extractPhones(text));
  const prices = unique(extractPrices(text));

  resultsGrid.innerHTML = '';
  resultsGrid.appendChild(renderResultCard('Email', emails));
  resultsGrid.appendChild(renderResultCard('Ссылки', urls));
  resultsGrid.appendChild(renderResultCard('Телефоны', phones));
  resultsGrid.appendChild(renderResultCard('Цены', prices));
}

function cleanText(text) {
  let result = text;

  result = result.replace(/<[^>]+>/g, '');
  result = result.replace(/[ \t]+/g, ' ');
  result = result.replace(/^[ \t]+|[ \t]+$/gm, '');
  result = result.replace(/\n{3,}/g, '\n\n');
  result = result.replace(/реклама|спам|бесплатно/gi, '***');

  return result;
}

function handleCleanText() {
  const original = sourceTextEl.value;
  const cleaned = cleanText(original);

  const before = original.length;
  const after = cleaned.length;
  const removed = before - after;

  cleanOutput.textContent = cleaned;
  cleanStats.textContent =
    `Символов до очистки: ${before} | После очистки: ${after} | Удалено: ${removed}`;
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function renderHighlightedText(text, query, caseSensitiveFlag) {
  previewOutput.innerHTML = '';

  if (!query) {
    previewOutput.appendChild(document.createTextNode(text));
    matchCounter.textContent = 'Найдено совпадений: 0';
    return;
  }

  const safeQuery = escapeRegex(query);
  const flags = caseSensitiveFlag ? 'g' : 'gi';
  const re = new RegExp(`(${safeQuery})`, flags);

  const parts = text.split(re);
  let matchCount = 0;

  if (parts.length === 1) {
    previewOutput.appendChild(document.createTextNode(text));
    matchCounter.textContent = 'Найдено совпадений: 0';
    return;
  }

  for (let i = 0; i < parts.length; i++) {
    if (i % 2 === 1) {
      const mark = document.createElement('mark');
      mark.textContent = parts[i];
      previewOutput.appendChild(mark);
      matchCount++;
    } else if (parts[i] !== '') {
      previewOutput.appendChild(document.createTextNode(parts[i]));
    }
  }

  matchCounter.textContent = `Найдено совпадений: ${matchCount}`;
}

function handleLiveSearch() {
  const text = sourceTextEl.value;
  const query = searchInput.value;
  renderHighlightedText(text, query, caseSensitive.checked);
}

btnTest.addEventListener('click', () => {
  sourceTextEl.value = TEST_TEXT;
  handleLiveSearch();
});

btnFind.addEventListener('click', handleFindData);
btnClean.addEventListener('click', handleCleanText);

searchInput.addEventListener('input', handleLiveSearch);
caseSensitive.addEventListener('change', handleLiveSearch);
sourceTextEl.addEventListener('input', handleLiveSearch);