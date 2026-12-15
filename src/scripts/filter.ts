/**
 * A live filter over a rendered list (the glossary, the search page).
 *
 *   <input data-filter="terms">                      the box (hidden without JavaScript)
 *   <ul data-filter-list="terms"> <li data-filter-text="…">  the items
 *   [data-filter-group="terms"]                      optional groups, hidden when empty
 *   [data-filter-status="terms"]                     a live region for the count
 *   [data-filter-empty="terms"]                      shown when nothing matches
 *
 * Matching ignores case, Arabic diacritics and the hamza and taa-marbuta variants, so
 * "اساس" finds "أساس".
 */
function normalize(text: string): string {
  return text
    .toLocaleLowerCase()
    .normalize('NFKD')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/[̀-ͯ]/g, '')
    .trim();
}

for (const input of document.querySelectorAll<HTMLInputElement>('input[data-filter]')) {
  const name = input.dataset.filter!;
  const items = [...document.querySelectorAll<HTMLElement>(`[data-filter-list="${name}"] [data-filter-text]`)].map(
    (element) => ({ element, text: normalize(element.dataset.filterText ?? element.textContent ?? '') }),
  );
  const groups = [...document.querySelectorAll<HTMLElement>(`[data-filter-group="${name}"]`)];
  const status = document.querySelector<HTMLElement>(`[data-filter-status="${name}"]`);
  const empty = document.querySelector<HTMLElement>(`[data-filter-empty="${name}"]`);
  const template = status?.dataset.template ?? '{count}';
  const emptyTemplate = empty?.dataset.template ?? '';

  const apply = () => {
    const query = normalize(input.value);
    let shown = 0;
    for (const { element, text } of items) {
      const match = query === '' || text.includes(query);
      element.hidden = !match;
      if (match) shown++;
    }
    for (const group of groups) group.hidden = !group.querySelector('[data-filter-text]:not([hidden])');
    if (status) status.textContent = template.replace('{count}', String(shown));
    if (empty) {
      empty.hidden = shown > 0;
      empty.textContent = emptyTemplate.replace('{query}', input.value.trim());
    }
    const url = new URL(window.location.href);
    if (input.value) url.searchParams.set('q', input.value);
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  };

  input.value = new URL(window.location.href).searchParams.get('q') ?? input.value;
  input.addEventListener('input', apply);
  apply();
  if (input.hasAttribute('data-autofocus')) input.focus();
}

export {};
