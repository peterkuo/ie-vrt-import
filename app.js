'use strict';

(function () {
  const calc = window.IE_VRT_CALC;
  const el = id => document.getElementById(id);

  const STORAGE_KEY = 'ie-vrt-import.state.v1';

  const PRESETS = {
    gbDiesel: {
      origin: 'gb',
      fuel: 'diesel',
      omsp: '24,000',
      price: '15,500',
      currency: 'GBP',
      co2: '138',
      nox: '55',
      shipping: '450',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: true
    },
    niHybrid: {
      origin: 'ni',
      fuel: 'petrol',
      omsp: '26,500',
      price: '18,200',
      currency: 'GBP',
      co2: '104',
      nox: '22',
      shipping: '200',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: true
    },
    gbEv: {
      origin: 'gb',
      fuel: 'bev',
      omsp: '32,000',
      price: '19,800',
      currency: 'GBP',
      co2: '0',
      nox: '0',
      shipping: '450',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: true
    },
    euPetrol: {
      origin: 'eu',
      fuel: 'petrol',
      omsp: '22,000',
      price: '16,500',
      currency: 'EUR',
      co2: '124',
      nox: '34',
      shipping: '900',
      isNewVehicle: false,
      preferentialOrigin: false,
      noxMissing: false,
      applyBevRelief: true
    }
  };

  const FIELD_ERROR_META = {
    omsp: {
      inputId: 'omspInput',
      hintId: 'omspFormatHint',
      msg: '⚠ Enter a valid non-negative OMSP (e.g. 24000 or 24,000.00).'
    },
    price: {
      inputId: 'priceInput',
      hintId: 'amountFormatHint',
      msg: '⚠ Enter a valid non-negative amount (e.g. 1234.56).'
    },
    shipping: {
      inputId: 'shippingInput',
      hintId: 'shippingFormatHint',
      msg: '⚠ Enter a valid non-negative shipping amount (e.g. 450.00).'
    },
    eurPerGbp: {
      inputId: 'fxRateInput',
      hintId: 'fxRateFormatHint',
      msg: '⚠ Enter FX rate 0.500–3.000 (e.g. 1.20).',
      inDetails: true
    },
    co2: {
      inputId: 'co2Input',
      hintId: 'co2FormatHint',
      msg: '⚠ Enter whole CO₂ emissions 0–1000 g/km.'
    },
    nox: {
      inputId: 'noxInput',
      hintId: 'noxFormatHint',
      msg: '⚠ Enter whole NOx emissions 0–2000 mg/km.'
    },
    arrivalDate: {
      inputId: 'arrivalDateInput',
      hintId: 'arrivalDateFormatHint',
      msg: '⚠ Enter a valid date (YYYY-MM-DD) or leave blank.'
    }
  };

  function defaultState() {
    return {
      ...PRESETS.gbDiesel,
      fxRate: '1.20',
      arrivalDate: calc.todayUtcIso(),
      activePreset: 'gbDiesel',
      activeTab: 'inputs'
    };
  }

  let state = defaultState();
  let previousSnapshot = null;
  let toastTimer = 0;

  function formatEur(cents) {
    const abs = Math.abs(cents);
    const euros = Math.floor(abs / 100);
    const rem = abs % 100;
    const sign = cents < 0 ? '−' : '';
    const intPart = euros.toLocaleString('en-IE');
    if (rem === 0) return `${sign}€${intPart}`;
    return `${sign}€${intPart}.${String(rem).padStart(2, '0')}`;
  }

  function formatPercentBps(bps) {
    return `${(bps / 100).toFixed(2)}%`;
  }

  function sanitizeStoredState(parsed) {
    const base = defaultState();
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return base;
    const out = { ...base };
    if (['gb', 'ni', 'eu'].includes(parsed.origin)) out.origin = parsed.origin;
    if (['petrol', 'diesel', 'bev'].includes(parsed.fuel)) out.fuel = parsed.fuel;
    if (parsed.currency === 'GBP' || parsed.currency === 'EUR') out.currency = parsed.currency;
    for (const k of ['omsp', 'price', 'co2', 'nox', 'shipping', 'fxRate', 'arrivalDate', 'activePreset']) {
      if (typeof parsed[k] === 'string') out[k] = parsed[k];
    }
    for (const k of ['isNewVehicle', 'preferentialOrigin', 'noxMissing', 'applyBevRelief']) {
      if (typeof parsed[k] === 'boolean') out[k] = parsed[k];
    }
    out.activeTab = parsed.activeTab === 'result' ? 'result' : 'inputs';
    return out;
  }

  function showToast(message, undoHandler) {
    const toast = el('toast');
    const toastText = el('toastText');
    const undoBtn = el('toastUndo');
    if (!toast || !toastText) return;
    clearTimeout(toastTimer);
    toastText.textContent = String(message ?? '');
    if (undoBtn) {
      undoBtn.hidden = typeof undoHandler !== 'function';
      undoBtn.onclick = typeof undoHandler === 'function' ? () => {
        undoBtn.hidden = true;
        toast.classList.remove('show');
        if (typeof toast.hidePopover === 'function') {
          try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
        }
        undoHandler();
      } : null;
    }
    if (typeof toast.showPopover === 'function') {
      try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      try { toast.showPopover(); } catch {}
    }
    toast.classList.add('show');
    toastTimer = setTimeout(() => {
      toast.classList.remove('show');
      if (typeof toast.hidePopover === 'function') {
        try { if (toast.matches(':popover-open')) toast.hidePopover(); } catch {}
      }
    }, undoHandler ? 4200 : 2000);
  }

  function loadFromHash() {
    if (!location.hash || location.hash.length < 2) return false;
    const params = new URLSearchParams(location.hash.slice(1));
    if (!params.has('omsp') && !params.has('origin')) return false;
    const next = defaultState();
    const o = params.get('origin');
    if (['gb', 'ni', 'eu'].includes(o)) next.origin = o;
    const f = params.get('fuel');
    if (['petrol', 'diesel', 'bev'].includes(f)) next.fuel = f;
    if (params.get('omsp') !== null) next.omsp = params.get('omsp');
    if (params.get('price') !== null) next.price = params.get('price');
    const c = params.get('curr');
    if (c === 'GBP' || c === 'EUR') next.currency = c;
    if (params.get('co2') !== null) next.co2 = params.get('co2');
    if (params.get('nox') !== null) next.nox = params.get('nox');
    if (params.get('ship') !== null) next.shipping = params.get('ship');
    if (params.get('fx') !== null) next.fxRate = params.get('fx');
    if (params.get('arr') !== null) {
      const arr = params.get('arr');
      if (arr === '' || calc.parseIsoDateUtc(arr) !== null) {
        next.arrivalDate = arr;
      }
    }
    next.isNewVehicle = params.get('new') === '1';
    next.preferentialOrigin = params.get('tca') === '1';
    next.noxMissing = params.get('noxm') === '1';
    next.applyBevRelief = params.get('bevr') !== '0';
    next.activePreset = '';
    state = next;
    return true;
  }

  function buildShareUrl() {
    const params = new URLSearchParams({
      origin: state.origin,
      fuel: state.fuel,
      omsp: state.omsp,
      price: state.price,
      curr: state.currency,
      co2: state.co2,
      nox: state.nox,
      ship: state.shipping,
      fx: state.fxRate,
      arr: state.arrivalDate
    });
    if (state.isNewVehicle) params.set('new', '1');
    if (state.preferentialOrigin) params.set('tca', '1');
    if (state.noxMissing) params.set('noxm', '1');
    if (!state.applyBevRelief) params.set('bevr', '0');
    const base = /^https?:$/.test(location.protocol)
      ? location.origin + location.pathname
      : location.href.split('#')[0];
    return `${base}#${params.toString()}`;
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  function restoreState() {
    if (loadFromHash()) return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        state = sanitizeStoredState(parsed);
      } else {
        const errBanner = el('errorBanner');
        if (errBanner) errBanner.hidden = false;
      }
    } catch {
      const errBanner = el('errorBanner');
      if (errBanner) errBanner.hidden = false;
    }
  }

  function syncControlsFromState() {
    const originBtnMap = { gb: 'originGb', ni: 'originNi', eu: 'originEu' };
    const fuelBtnMap = { petrol: 'fuelPetrol', diesel: 'fuelDiesel', bev: 'fuelBev' };
    for (const [key, id] of Object.entries(originBtnMap)) {
      el(id)?.setAttribute('aria-checked', String(key === state.origin));
    }
    for (const [key, id] of Object.entries(fuelBtnMap)) {
      el(id)?.setAttribute('aria-checked', String(key === state.fuel));
    }
    const presetMap = {
      presetGbDiesel: 'gbDiesel',
      presetNiHybrid: 'niHybrid',
      presetGbEv: 'gbEv',
      presetEuPetrol: 'euPetrol'
    };
    for (const [id, key] of Object.entries(presetMap)) {
      el(id)?.classList.toggle('is-active', state.activePreset === key);
    }

    el('omspInput').value = state.omsp;
    el('priceInput').value = state.price;
    el('currencyToggle').textContent = state.currency === 'GBP' ? '£ GBP' : '€ EUR';
    el('co2Input').value = state.fuel === 'bev' ? '0' : state.co2;
    el('co2Input').disabled = state.fuel === 'bev';
    el('noxInput').value = state.fuel === 'bev' ? '0' : state.nox;
    el('noxInput').disabled = state.fuel === 'bev' || state.noxMissing;
    el('shippingInput').value = state.shipping;
    el('arrivalDateInput').value = state.arrivalDate;
    el('fxRateInput').value = state.fxRate;
    el('isNewVehicle').checked = state.isNewVehicle;
    el('preferentialOrigin').checked = state.preferentialOrigin;
    el('preferentialOrigin').disabled = state.origin !== 'gb';
    el('noxMissing').checked = state.noxMissing;
    el('noxMissing').disabled = state.fuel === 'bev';
    el('applyBevRelief').checked = state.applyBevRelief;
    el('applyBevRelief').disabled = state.fuel !== 'bev';

    setMobileTab(state.activeTab || 'inputs');
  }

  function setMobileTab(tab) {
    state.activeTab = tab === 'result' ? 'result' : 'inputs';
    const isInputs = state.activeTab === 'inputs';
    el('tabInputs').setAttribute('aria-selected', String(isInputs));
    el('tabResult').setAttribute('aria-selected', String(!isInputs));
    el('panelInputs').classList.toggle('is-active', isInputs);
    el('panelResult').classList.toggle('is-active', !isInputs);
  }

  function buildRow(label, basis, amountText, rowClass = '') {
    const tr = document.createElement('tr');
    if (rowClass) tr.className = rowClass;
    const td1 = document.createElement('td');
    td1.textContent = label;
    const td2 = document.createElement('td');
    td2.textContent = basis;
    const td3 = document.createElement('td');
    td3.className = 'num';
    td3.textContent = amountText;
    tr.append(td1, td2, td3);
    return tr;
  }

  function applyFieldValidationUI(errorField) {
    for (const [key, meta] of Object.entries(FIELD_ERROR_META)) {
      const input = el(meta.inputId);
      const hint = el(meta.hintId);
      const isBad = key === errorField;
      if (input) {
        input.setAttribute('aria-invalid', String(isBad));
        input.style.outline = isBad ? '2px solid currentColor' : '';
      }
      if (isBad && input) {
        if (meta.inDetails && el('reliefsDetails')) el('reliefsDetails').open = true;
        let activeHint = hint;
        if (!activeHint) {
          activeHint = document.createElement('small');
          activeHint.id = meta.hintId;
          activeHint.className = 'field-error';
          activeHint.setAttribute('role', 'alert');
          input.parentElement.after(activeHint);
          input.setAttribute('aria-errormessage', meta.hintId);
        }
        activeHint.textContent = meta.msg;
        activeHint.hidden = false;
      } else if (hint) {
        hint.hidden = true;
      }
    }

    const valid = errorField === null;
    for (const node of document.querySelectorAll('#panelResult, #mobileSummaryBar')) {
      if (valid) node.style.removeProperty('display');
      else node.style.setProperty('display', 'none', 'important');
    }
    for (const button of document.querySelectorAll('#shareBtn, #copyBtn, #printBtn, #tabResult, #viewBreakdownBtn')) {
      button.disabled = !valid;
    }
  }

  function render() {
    const isOverdue = calc.isLawReviewOverdue(new Date(), calc.LAW_META.reviewDue);
    const reviewBanner = el('lawReviewBanner');
    if (reviewBanner) reviewBanner.hidden = !isOverdue;

    const evaluated = calc.evaluateImportForm(state);
    if (!evaluated.ok) {
      applyFieldValidationUI(evaluated.errorField || 'price');
      return;
    }
    applyFieldValidationUI(null);
    const res = evaluated.result;

    el('totalTaxes').textContent = formatEur(res.totalTaxesCents);
    el('totalLanded').textContent = formatEur(res.totalLandedCents);
    el('mobileTaxesValue').textContent = formatEur(res.totalTaxesCents);
    el('mobileLandedValue').textContent = formatEur(res.totalLandedCents);

    el('metricCo2Vrt').textContent = formatEur(res.co2VrtPayableCents);
    el('metricNox').textContent = formatEur(res.noxLevyCents);
    el('metricDuty').textContent = formatEur(res.customsDutyCents);
    el('metricVat').textContent = formatEur(res.importVatCents);

    const badgeText = res.bevReliefCents > 0
      ? `Band 1 · 7.00% − BEV relief`
      : `Band ${res.co2Band.band} · ${formatPercentBps(res.co2Band.rateBps)}`;
    el('bandBadge').textContent = badgeText;

    el('deadlineValue').textContent = res.deadline
      ? `${res.deadline.registerByIso} (book by ${res.deadline.bookByIso})`
      : 'Enter arrival date';

    const originCallout = el('originNote');
    originCallout.className = 'origin-callout' + (res.origin === 'gb' ? ' is-warn' : '');
    if (res.origin === 'gb') {
      const saveText = res.niSavingsVsGbCents > 0
        ? ` Sourcing qualifying Windsor Framework stock in Northern Ireland would save ${formatEur(res.niSavingsVsGbCents)} in Customs Duty & VAT.`
        : '';
      originCallout.textContent = `Great Britain import: treated as non-EU third country (${res.preferentialOrigin ? '0% TCA origin duty' : '10% Customs Duty'} + 23% Import VAT).${saveText}`;
    } else if (res.origin === 'ni') {
      originCallout.textContent = res.isNewVehicle
        ? 'Northern Ireland (New vehicle ≤ 6 mo / 6,000 km): 0% Customs Duty, 23% Irish VAT + VRT + NOx apply.'
        : 'Northern Ireland (Windsor Framework): 0% Customs Duty and 0% Import VAT if registered/kept in NI pre-2021 or cleared under EU rules (verify V5C).';
    } else {
      originCallout.textContent = res.isNewVehicle
        ? 'EU Member State (New vehicle ≤ 6 mo / 6,000 km): 0% Customs Duty, 23% Irish VAT + VRT + NOx apply.'
        : 'EU Member State (Used vehicle > 6 mo & > 6,000 km): 0% Customs Duty and 0% Irish Import VAT — VRT & NOx only.';
    }

    const originLabel = res.origin === 'gb' ? 'Great Britain (GB)' : res.origin === 'ni' ? 'Northern Ireland (NI)' : 'EU Member State';
    const fuelLabel = res.fuel === 'bev' ? 'BEV' : res.fuel === 'diesel' ? 'Diesel' : 'Petrol/Hybrid';
    el('printVehicleMeta').textContent =
      `Ireland Revenue Import Estimate (${calc.LAW_META.taxYear}) · Origin: ${originLabel} · Fuel: ${fuelLabel} · OMSP: ${formatEur(res.omspCents)} · CO2: ${res.co2Band.co2} g/km · NOx: ${res.nox.missingApplied ? 'Unknown (max cap)' : res.nox.noxMgKm + ' mg/km'}`;

    const tbody = el('breakdownBody');
    const rows = [];
    const co2Basis = res.minFloorApplied
      ? `${res.co2Band.label} (${formatPercentBps(res.co2Band.rateBps)}, min ${formatEur(res.co2Band.minCents)})`
      : `${formatEur(res.omspCents)} × ${formatPercentBps(res.co2Band.rateBps)} (${res.co2Band.label})`;
    rows.push(buildRow('CO₂ VRT (Cat. A)', co2Basis, formatEur(res.co2VrtBeforeReliefCents)));

    if (res.bevReliefCents > 0) {
      rows.push(buildRow('BEV VRT Relief', 'Up to €5,000 (OMSP ≤ €40k, tapers to €50k)', `−${formatEur(res.bevReliefCents)}`, 'is-relief'));
    }

    let noxBasis = 'BEV exempt (€0)';
    if (res.fuel !== 'bev') {
      if (res.nox.missingApplied) {
        noxBasis = `Missing NOx — ${res.fuel} cap`;
      } else {
        const capLabel = res.nox.capped ? ` · capped ${formatEur(res.nox.capCents)}` : '';
        noxBasis = `${res.nox.noxMgKm} mg/km (€5/€15/€25 tiers${capLabel})`;
      }
    }
    rows.push(buildRow('NOx Levy', noxBasis, formatEur(res.noxLevyCents)));
    rows.push(buildRow('Total VRT', 'CO₂ VRT + NOx Levy (NCTS)', formatEur(res.totalVrtCents), 'is-total'));

    const priceBasis = state.currency === 'GBP'
      ? `£${(res.priceInputCents / 100).toLocaleString('en-GB', { maximumFractionDigits: 2 })} @ ${(res.eurPerGbpMilli / 1000).toFixed(3).replace(/0$/, '')} + ${formatEur(res.shippingEurCents)} ship`
      : `${formatEur(res.priceEurCents)} + ${formatEur(res.shippingEurCents)} ship`;
    const valueLabel = res.origin === 'gb' ? 'Customs Value' : 'Vehicle + Shipping';
    rows.push(buildRow(valueLabel, priceBasis, formatEur(res.customsValueEurCents)));

    const dutyBasis = res.origin === 'gb'
      ? (res.preferentialOrigin ? '0% (UK/EU TCA origin proof)' : '10% WTO tariff on Customs Value')
      : '0% (NI / EU origin)';
    rows.push(buildRow('Customs Duty', dutyBasis, formatEur(res.customsDutyCents)));

    let vatBasis = '0% (Used NI/EU stock)';
    if (res.importVatCents > 0) {
      vatBasis = res.origin === 'gb'
        ? `23% of ${formatEur(res.vatBaseCents)} (Customs Value + Duty)`
        : `23% of ${formatEur(res.vatBaseCents)} (New vehicle price)`;
    }
    rows.push(buildRow('Import VAT (23%)', vatBasis, formatEur(res.importVatCents)));

    rows.push(buildRow('Total Taxes', 'VRT + NOx + Duty + VAT', formatEur(res.totalTaxesCents), 'is-total'));
    rows.push(buildRow('Landed Cost', 'Price + Shipping + All Taxes', formatEur(res.totalLandedCents), 'is-total'));

    tbody.replaceChildren(...rows);
  }

  function buildSummaryText() {
    const evaluated = calc.evaluateImportForm(state);
    if (!evaluated.ok) return '';
    const res = evaluated.result;
    const originName = res.origin === 'gb' ? 'Great Britain' : res.origin === 'ni' ? 'Northern Ireland' : 'EU';
    const lines = [
      `IE Car Import VRT & NOx (${calc.LAW_META.taxYear})`,
      `Origin: ${originName} | Fuel: ${res.fuel.toUpperCase()} | OMSP: ${formatEur(res.omspCents)} | CO2: ${res.co2Band.co2} g/km | NOx: ${res.nox.missingApplied ? 'Max cap' : res.nox.noxMgKm + ' mg/km'}`,
      `CO2 VRT: ${formatEur(res.co2VrtPayableCents)} | NOx Levy: ${formatEur(res.noxLevyCents)} | Total VRT: ${formatEur(res.totalVrtCents)}`,
      `Customs Duty: ${formatEur(res.customsDutyCents)} | Import VAT: ${formatEur(res.importVatCents)}`,
      `Total Irish Taxes: ${formatEur(res.totalTaxesCents)} | Total Landed Cost: ${formatEur(res.totalLandedCents)}`
    ];
    if (res.deadline) lines.push(`30-day NCTS deadline: ${res.deadline.registerByIso}`);
    return lines.join('\n');
  }

  async function copyText(text, okMsg) {
    if (!text) return false;
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(text);
        showToast(okMsg);
        return true;
      } catch {}
    }
    try {
      const area = document.createElement('textarea');
      area.value = text;
      area.setAttribute('readonly', '');
      area.style.position = 'fixed';
      area.style.opacity = '0';
      document.body.append(area);
      area.select();
      const ok = document.execCommand('copy');
      area.remove();
      showToast(ok ? okMsg : messages.en.shareFailed);
      return ok;
    } catch {
      showToast(messages.en.shareFailed);
      return false;
    }
  }

  function applyPreset(key) {
    if (!PRESETS[key]) return;
    previousSnapshot = { ...state };
    state = {
      ...state,
      ...PRESETS[key],
      activePreset: key
    };
    syncControlsFromState();
    if (calc.evaluateImportForm(state).ok) saveState();
    render();
    showToast(messages.en.presetLoaded, () => {
      if (!previousSnapshot) return;
      state = previousSnapshot;
      previousSnapshot = null;
      syncControlsFromState();
      if (calc.evaluateImportForm(state).ok) saveState();
      render();
      showToast(messages.en.undone);
    });
  }

  function bindEvents() {
    el('originGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.origin) return;
      state.origin = btn.dataset.origin;
      state.activePreset = '';
      syncControlsFromState();
      if (calc.evaluateImportForm(state).ok) saveState();
      render();
    });

    el('fuelGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn || !btn.dataset.fuel) return;
      state.fuel = btn.dataset.fuel;
      state.activePreset = '';
      syncControlsFromState();
      if (calc.evaluateImportForm(state).ok) saveState();
      render();
    });

    el('presetGbDiesel').onclick = () => applyPreset('gbDiesel');
    el('presetNiHybrid').onclick = () => applyPreset('niHybrid');
    el('presetGbEv').onclick = () => applyPreset('gbEv');
    el('presetEuPetrol').onclick = () => applyPreset('euPetrol');

    el('currencyToggle').onclick = () => {
      state.currency = state.currency === 'GBP' ? 'EUR' : 'GBP';
      state.activePreset = '';
      syncControlsFromState();
      if (calc.evaluateImportForm(state).ok) saveState();
      render();
    };

    el('clearPrice').onclick = () => {
      state.price = '';
      state.activePreset = '';
      el('priceInput').value = '';
      el('priceInput').focus();
      render();
    };

    const bindInput = (id, field) => {
      const node = el(id);
      if (!node) return;
      node.oninput = () => {
        state[field] = node.value;
        state.activePreset = '';
        if (calc.evaluateImportForm(state).ok) saveState();
        render();
      };
    };

    bindInput('omspInput', 'omsp');
    bindInput('priceInput', 'price');
    bindInput('co2Input', 'co2');
    bindInput('noxInput', 'nox');
    bindInput('shippingInput', 'shipping');
    bindInput('arrivalDateInput', 'arrivalDate');
    bindInput('fxRateInput', 'fxRate');

    const bindCheck = (id, field) => {
      const node = el(id);
      if (!node) return;
      node.onchange = () => {
        state[field] = node.checked;
        state.activePreset = '';
        syncControlsFromState();
        if (calc.evaluateImportForm(state).ok) saveState();
        render();
      };
    };

    bindCheck('isNewVehicle', 'isNewVehicle');
    bindCheck('preferentialOrigin', 'preferentialOrigin');
    bindCheck('noxMissing', 'noxMissing');
    bindCheck('applyBevRelief', 'applyBevRelief');

    el('tabInputs').onclick = () => { setMobileTab('inputs'); if (calc.evaluateImportForm(state).ok) saveState(); };
    el('tabResult').onclick = () => {
      if (!calc.evaluateImportForm(state).ok) return;
      setMobileTab('result');
      saveState();
    };
    el('viewBreakdownBtn').onclick = () => {
      if (!calc.evaluateImportForm(state).ok) return;
      setMobileTab('result');
      saveState();
    };

    el('shareBtn').onclick = async () => {
      const summary = buildSummaryText();
      if (!summary) return;
      const url = buildShareUrl();
      if (typeof navigator.share === 'function') {
        try {
          await navigator.share({ title: document.title, text: summary, url });
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }
      await copyText(`${summary}\n${url}`, messages.en.shareCopied);
    };

    el('copyBtn').onclick = () => {
      const summary = buildSummaryText();
      if (!summary) return;
      copyText(`${summary}\n${buildShareUrl()}`, messages.en.copiedSummary);
    };
    el('printBtn').onclick = () => {
      if (!calc.evaluateImportForm(state).ok) return;
      window.print();
    };

    el('resetBtn').onclick = () => {
      previousSnapshot = { ...state };
      state = defaultState();
      syncControlsFromState();
      saveState();
      render();
      showToast(messages.en.resetDone, () => {
        if (!previousSnapshot) return;
        state = previousSnapshot;
        previousSnapshot = null;
        syncControlsFromState();
        if (calc.evaluateImportForm(state).ok) saveState();
        render();
        showToast(messages.en.undone);
      });
    };

    el('recoverBtn').onclick = () => {
      try { localStorage.removeItem(STORAGE_KEY); } catch {}
      el('errorBanner').hidden = true;
      state = defaultState();
      syncControlsFromState();
      render();
    };

    const dialog = document.querySelector('dialog');
    el('help').onclick = () => dialog.showModal();
  }

  function initStaticShell() {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    el('version').textContent = RELEASE;
    for (const node of document.querySelectorAll('[data-text]')) {
      const key = node.dataset.text;
      if (messages.en[key]) node.textContent = messages.en[key];
    }
    const moreApps = el('moreApps');
    if (moreApps) moreApps.setAttribute('aria-label', messages.en.moreAppsAria);
    const fb = el('feedback');
    if (fb) {
      const params = new URLSearchParams({ app: 'ie-vrt-import', v: RELEASE, lang: 'en' });
      fb.setAttribute('href', 'https://peterkuo.github.io/webApps/feedback/?' + params.toString());
    }
  }

  window.hasCustomCalculation = () => state.activePreset !== 'gbDiesel';

  initStaticShell();
  restoreState();
  syncControlsFromState();
  bindEvents();
  render();
})();

;(() => {
  const b = typeof document !== 'undefined' && document.getElementById('helpShareApp');
  if (!b || b.dataset.boundShareApp) return;
  b.dataset.boundShareApp = '1';
  b.addEventListener('click', async () => {
    const u = (location.protocol === 'http:' || location.protocol === 'https:') ? (location.origin + location.pathname) : location.href;
    const title = document.title || '';
    try {
      if (navigator.share) { await navigator.share({ title, url: u }); return; }
    } catch (e) { if (e && e.name === 'AbortError') return; }
    try { await navigator.clipboard.writeText(u); } catch { window.prompt('URL', u); }
  });
})();

/* taione-share-result-v1 */
;(function () {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;
  function getFields() {
    var form = document.querySelector('main form') || document.querySelector('form') || document.querySelector('main') || document.body;
    if (!form) return [];
    var out = [];
    var nodes = form.querySelectorAll('input, select');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      if (!el.id || el.id === 'langSelect' || el.id === 'manualCopyArea' || el.id === 'manualCopyInput') continue;
      if (el.type === 'hidden' || el.type === 'file' || el.type === 'button' || el.type === 'submit' || el.type === 'reset') continue;
      out.push(el);
    }
    return out;
  }
  function encodeState() {
    var fields = getFields();
    var obj = {};
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (el.type === 'checkbox') obj[el.id] = el.checked ? 1 : 0;
      else if (el.type === 'radio') { if (el.checked) obj[el.id] = 1; }
      else if (el.value !== '') obj[el.id] = el.value;
    }
    try { return encodeURIComponent(JSON.stringify(obj)); } catch (_) { return ''; }
  }
  function applyHashState() {
    var h = location.hash || '';
    if (h.indexOf('#s=') !== 0) return;
    var raw = h.slice(3);
    if (!raw || raw.length > 4096) return;
    var data;
    try { data = JSON.parse(decodeURIComponent(raw)); } catch (_) { return; }
    if (!data || typeof data !== 'object' || Array.isArray(data)) return;
    var fields = getFields();
    var changed = false;
    for (var i = 0; i < fields.length; i++) {
      var el = fields[i];
      if (!Object.prototype.hasOwnProperty.call(data, el.id)) continue;
      var val = data[el.id];
      if (el.type === 'checkbox') {
        el.checked = Boolean(val);
        el.dispatchEvent(new Event('change', { bubbles: true }));
        changed = true;
      } else if (el.type === 'radio') {
        if (val) { el.checked = true; el.dispatchEvent(new Event('change', { bubbles: true })); changed = true; }
      } else if (typeof val === 'string' || typeof val === 'number') {
        el.value = String(val);
        el.dispatchEvent(new Event(el.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
        changed = true;
      }
    }
    if (changed && typeof window.recalc === 'function') { try { window.recalc(); } catch (_) {} }
  }
  function buildSummary() {
    var lines = [document.title || 'TaiOne'];
    for (var i = 0; i < 4; i++) {
      var v = document.getElementById('kpi' + i + 'Val');
      if (!v) continue;
      var txt = (v.textContent || '').trim();
      if (!txt || txt === '—' || txt === '-') continue;
      var card = v.closest('.kpi, .kpi-card, .metric, div');
      var lblEl = card ? card.querySelector('.kpi-label, .label, dt, small, span') : null;
      var lbl = lblEl && lblEl !== v ? (lblEl.textContent || '').trim() : '';
      lines.push(lbl ? (lbl + ': ' + txt) : txt);
    }
    if (lines.length === 1) {
      var dts = document.querySelectorAll('main dt');
      for (var j = 0; j < Math.min(4, dts.length); j++) {
        var dd = dts[j].nextElementSibling;
        if (dd && dd.tagName === 'DD' && (dd.textContent || '').trim() && (dd.textContent || '').trim() !== '—') {
          lines.push((dts[j].textContent || '').trim() + ': ' + (dd.textContent || '').trim());
        }
      }
    }
    var isHttp = /^https?:$/.test(location.protocol);
    var url = '';
    if (isHttp) {
      var enc = encodeState();
      url = location.origin + location.pathname + (location.search || '') + (enc ? '#s=' + enc : '');
      lines.push(url);
    }
    return { title: document.title || 'TaiOne', text: lines.join('\n'), url: url };
  }
  function getMsg(key, fallback) {
    var lang = document.documentElement.lang || 'en';
    var M = (typeof messages === 'object' && messages) ? messages : (window.messages || null);
    if (M) {
      var d = M[lang] || M[lang.split('-')[0]] || M.en;
      if (d && d[key]) return d[key];
    }
    return fallback;
  }
  function initShareResult() {
    applyHashState();
    var btn = document.getElementById('shareResultBtn');
    if (!btn) return;
    var copyBtn = document.getElementById('copyBtn');
    if (copyBtn && typeof MutationObserver !== 'undefined') {
      btn.disabled = !!copyBtn.disabled;
      new MutationObserver(function () { btn.disabled = !!copyBtn.disabled; })
        .observe(copyBtn, { attributes: true, attributeFilter: ['disabled'] });
    }
    btn.addEventListener('click', function () {
      var payload = buildSummary();
      if (navigator.share) {
        var shareData = payload.url ? { title: payload.title, text: payload.text, url: payload.url } : { title: payload.title, text: payload.text };
        navigator.share(shareData).catch(function (err) {
          if (err && err.name === 'AbortError') return;
          fallbackCopy(payload.text, btn);
        });
        return;
      }
      fallbackCopy(payload.text, btn);
    });
  }
  function fallbackCopy(text, btn) {
    var orig = btn.textContent;
    var okMsg = getMsg('shareCopied', 'Copied');
    var showOk = function () {
      btn.textContent = okMsg;
      setTimeout(function () { btn.textContent = getMsg('shareResult', orig); }, 1800);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(showOk).catch(function () { showManual(text); });
    } else {
      showManual(text);
    }
  }
  function showManual(text) {
    var box = document.getElementById('manualCopyBox');
    var area = document.getElementById('manualCopyArea') || document.getElementById('manualCopyInput');
    if (box && area) {
      area.value = text;
      box.hidden = false;
      area.focus();
      area.select();
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { setTimeout(initShareResult, 0); });
  else setTimeout(initShareResult, 0);
})();
