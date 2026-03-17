const App = {
  currentView: 'dashboard',
  currentPatient: null,
  coinsuranceDeferred: false,

  init() {
    this.setupNavigation();
    this.renderDashboard();
    this.renderDMEInventory();
    this.setupPaymentMethods();
  },

  // ---- Navigation ----
  setupNavigation() {
    document.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const view = link.dataset.view;
        this.navigate(view);
      });
    });
  },

  navigate(view) {
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const activeLink = document.querySelector(`[data-view="${view}"]`);
    if (activeLink) activeLink.classList.add('active');

    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    const viewEl = document.getElementById(`view-${view}`);
    if (viewEl) {
      viewEl.classList.add('active');
      viewEl.style.animation = 'none';
      viewEl.offsetHeight;
      viewEl.style.animation = '';
    }
    this.currentView = view;
  },

  // ---- Dashboard ----
  renderDashboard() {
    this.renderPendingCheckouts();
    this.renderRecentCheckouts();
  },

  renderPendingCheckouts() {
    const list = document.getElementById('pending-checkouts-list');
    list.innerHTML = PATIENTS.map(p => {
      const totalDue = this.calculatePatientTotal(p);
      return `
        <div class="patient-list-item" onclick="App.openCheckout(${p.id})">
          <div class="patient-list-left">
            <div class="patient-avatar ${p.avatar}">${p.initials}</div>
            <div>
              <div class="patient-name">${p.name}</div>
              <div class="patient-visit-info">${p.provider} &bull; ${p.visitType}</div>
            </div>
          </div>
          <div class="patient-list-right">
            <span class="patient-amount">${this.formatCurrency(totalDue)}</span>
            ${p.dmeToDispense.length > 0 ? `<span class="badge badge-warning">DME</span>` : ''}
            ${p.priorBalance > 0 ? `<span class="badge badge-danger">Prior bal</span>` : ''}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" stroke-width="2"><polyline points="9 18 15 12 9 6"/></svg>
          </div>
        </div>
      `;
    }).join('');
  },

  renderRecentCheckouts() {
    const table = document.getElementById('recent-checkouts-table');
    table.innerHTML = RECENT_CHECKOUTS.map(r => `
      <tr>
        <td><span class="staff-name">${r.patient}</span></td>
        <td>${r.provider}</td>
        <td>${r.visitType}</td>
        <td>${r.totalCharged}</td>
        <td><strong>${r.collected}</strong></td>
        <td><span class="badge badge-gray">${r.method}</span></td>
        <td>${r.time}</td>
      </tr>
    `).join('');
  },

  // ---- Checkout ----
  openCheckout(patientId) {
    const patient = PATIENTS.find(p => p.id === patientId);
    if (!patient) return;
    this.currentPatient = JSON.parse(JSON.stringify(patient));
    this.coinsuranceDeferred = false;
    this.navigate('checkout');
    this.renderCheckout();
  },

  renderCheckout() {
    const p = this.currentPatient;
    if (!p) return;

    document.getElementById('checkout-avatar').textContent = p.initials;
    document.getElementById('checkout-patient-name').textContent = p.name;
    document.getElementById('checkout-dob').textContent = `DOB: ${p.dob}`;
    document.getElementById('checkout-insurance').textContent = p.insurance;
    document.getElementById('checkout-provider').textContent = p.provider;
    document.getElementById('checkout-visit-type').textContent = p.visitType;
    document.getElementById('checkout-date').textContent = p.date;

    const alerts = document.getElementById('checkout-alerts');
    let alertsHtml = '';
    if (!p.copayCollectedAtCheckIn && p.charges.some(c => c.category === 'Copay')) {
      const copayAmt = p.charges.find(c => c.category === 'Copay')?.amount || 0;
      alertsHtml += `
        <div class="alert alert-info">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
          <span>Copay of ${this.formatCurrency(copayAmt)} was <strong>not</strong> collected at check-in</span>
        </div>`;
    }
    if (p.copayCollectedAtCheckIn) {
      const copayAmt = p.charges.find(c => c.category === 'Copay')?.amount || 0;
      alertsHtml += `
        <div class="alert alert-success">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>
          <span>Copay of ${this.formatCurrency(copayAmt)} was collected at check-in</span>
        </div>`;
    }
    if (p.priorBalance > 0) {
      alertsHtml += `
        <div class="alert alert-warning">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>Patient has a prior balance of <strong>${this.formatCurrency(p.priorBalance)}</strong></span>
        </div>`;
    }
    alerts.innerHTML = alertsHtml;

    this.renderChargesTable();
    this.renderDMEDispensing();
    this.renderRecommendations();
    this.renderSummary();
    this.renderPriorBalance();
    this.renderFollowUp();
  },

  renderChargesTable() {
    const p = this.currentPatient;
    const tbody = document.getElementById('charges-table-body');
    const taxableOTC = p.charges.filter(c => c.category === 'OTC');
    const taxAmount = taxableOTC.reduce((sum, c) => sum + c.amount, 0) * TAX_RATE;

    let rows = p.charges.map(c => `
      <tr>
        <td>${c.item}</td>
        <td><span class="category-tag ${c.categoryTag}">${c.category}</span></td>
        <td><code>${c.code}</code></td>
        <td>${c.billedTo}</td>
        <td class="charge-amount ${c.estimated ? 'estimated' : ''}">
          ${c.amountLabel}
          ${c.estimated ? '<span class="estimated-label">estimated</span>' : ''}
        </td>
        <td>
          ${c.removable ? `<button class="remove-charge-btn" onclick="App.removeCharge(${c.id})" title="Remove">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </button>` : ''}
        </td>
      </tr>
    `).join('');

    if (taxAmount > 0) {
      rows += `
        <tr>
          <td><strong>Sales tax (OTC items)</strong></td>
          <td><span class="category-tag tag-tax">Tax</span></td>
          <td></td>
          <td></td>
          <td class="charge-amount"><strong>${this.formatCurrency(taxAmount)}</strong></td>
          <td></td>
        </tr>`;
    }
    tbody.innerHTML = rows;
  },

  renderDMEDispensing() {
    const p = this.currentPatient;
    const card = document.getElementById('dme-dispensing-card');
    const list = document.getElementById('dme-dispense-list');
    const badge = document.getElementById('dme-dispense-badge');

    if (p.dmeToDispense.length === 0) {
      card.style.display = 'none';
      return;
    }

    card.style.display = 'block';
    badge.textContent = `${p.dmeToDispense.length} item${p.dmeToDispense.length > 1 ? 's' : ''}`;

    list.innerHTML = p.dmeToDispense.map(d => `
      <div class="dme-dispense-item">
        <div class="dme-item-info">
          <div class="dme-item-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c2410c" stroke-width="2"><path d="M20 7h-3a2 2 0 01-2-2V2"/><path d="M9 18a2 2 0 01-2-2V4a2 2 0 012-2h7l4 4v10a2 2 0 01-2 2H9z"/></svg>
          </div>
          <div>
            <div class="dme-item-name">${d.name}</div>
            <div class="dme-item-details">${d.code} &bull; ${d.size} &bull; Lot: ${d.lotNumber}</div>
          </div>
        </div>
        ${d.inStock
          ? `<button class="btn btn-sm btn-success" onclick="App.confirmDispense('${d.name}')">Confirm Dispensed</button>`
          : d.pendingAuth
            ? `<span class="badge badge-warning">Pending Auth</span>`
            : `<span class="badge badge-danger">Out of Stock</span>`
        }
      </div>
    `).join('');
  },

  renderRecommendations() {
    const p = this.currentPatient;
    const card = document.getElementById('recommendations-card');
    const list = document.getElementById('recommendation-list');

    const notInCart = p.recommendations.filter(r => !r.inCart);
    if (notInCart.length === 0) {
      card.style.display = 'none';
      return;
    }

    card.style.display = 'block';
    list.innerHTML = notInCart.map(r => `
      <div class="recommendation-item">
        <div class="rec-info">
          <div class="rec-icon">+</div>
          <div>
            <div class="rec-name">${r.name}</div>
            <div class="rec-price">${this.formatCurrency(r.price)}</div>
          </div>
        </div>
        <button class="btn btn-sm btn-outline" onclick="App.addRecommendation('${r.name}')">Add to Checkout</button>
      </div>
    `).join('');
  },

  renderSummary() {
    const p = this.currentPatient;
    const linesEl = document.getElementById('summary-lines');
    const totalEl = document.getElementById('summary-total');

    const copay = p.charges.filter(c => c.category === 'Copay').reduce((s, c) => s + c.amount, 0);
    const coinsuranceClinical = p.charges.filter(c => c.category === 'Coinsurance').reduce((s, c) => s + c.amount, 0);
    const coinsuranceDME = p.charges.filter(c => c.category === 'DME').reduce((s, c) => s + c.amount, 0);
    const cashPay = p.charges.filter(c => c.category === 'Cash Pay').reduce((s, c) => s + c.amount, 0);
    const otc = p.charges.filter(c => c.category === 'OTC').reduce((s, c) => s + c.amount, 0);
    const tax = otc * TAX_RATE;
    const copayAtCheckIn = p.copayCollectedAtCheckIn ? copay : 0;

    let lines = [];
    if (copay > 0) lines.push({ label: 'Copay due', amount: copay });
    if (coinsuranceClinical > 0 && !this.coinsuranceDeferred) lines.push({ label: 'Est. coinsurance (clinical)', amount: coinsuranceClinical });
    if (coinsuranceDME > 0 && !this.coinsuranceDeferred) lines.push({ label: 'Est. coinsurance (DME)', amount: coinsuranceDME });
    if (cashPay > 0) lines.push({ label: 'Cash-pay services', amount: cashPay });
    if (otc > 0) lines.push({ label: 'OTC products', amount: otc });
    if (tax > 0) lines.push({ label: 'Sales tax', amount: tax });

    linesEl.innerHTML = lines.map(l => `
      <div class="summary-line">
        <span class="label">${l.label}</span>
        <span class="amount">${this.formatCurrency(l.amount)}</span>
      </div>
    `).join('');

    let totalDue = lines.reduce((s, l) => s + l.amount, 0);
    let deductions = [];
    if (copayAtCheckIn > 0) {
      deductions.push({ label: 'Copay collected at check-in', amount: -copayAtCheckIn });
    }
    if (this.coinsuranceDeferred) {
      const deferredAmt = coinsuranceClinical + coinsuranceDME;
      if (deferredAmt > 0) {
        deductions.push({ label: 'Coinsurance deferred to billing', amount: -deferredAmt });
      }
    }

    let amountToCollect = totalDue + deductions.reduce((s, d) => s + d.amount, 0);

    let totalHtml = '';
    totalHtml += `<div class="summary-total-line"><span>Total due today</span><span><strong>${this.formatCurrency(totalDue)}</strong></span></div>`;
    deductions.forEach(d => {
      totalHtml += `<div class="summary-total-line" style="color: var(--success)"><span>${d.label}</span><span>${this.formatCurrency(d.amount)}</span></div>`;
    });
    totalHtml += `<div class="summary-total-line grand"><span>Amount to collect</span><span>${this.formatCurrency(amountToCollect)}</span></div>`;
    totalEl.innerHTML = totalHtml;

    this.amountToCollect = amountToCollect;
  },

  renderPriorBalance() {
    const p = this.currentPatient;
    const card = document.getElementById('prior-balance-card');
    if (p.priorBalance > 0) {
      card.style.display = 'block';
      document.getElementById('prior-balance-amount').textContent = this.formatCurrency(p.priorBalance);
    } else {
      card.style.display = 'none';
    }
  },

  renderFollowUp() {
    const p = this.currentPatient;
    const text = document.getElementById('followup-text');
    if (p.followUp) {
      text.innerHTML = `Provider recommends follow-up in <strong>${p.followUp}</strong>`;
    } else {
      text.innerHTML = `No follow-up recommended`;
    }
  },

  calculatePatientTotal(patient) {
    const charges = patient.charges.reduce((s, c) => s + c.amount, 0);
    const otc = patient.charges.filter(c => c.category === 'OTC').reduce((s, c) => s + c.amount, 0);
    const tax = otc * TAX_RATE;
    const copayAtCheckIn = patient.copayCollectedAtCheckIn
      ? patient.charges.filter(c => c.category === 'Copay').reduce((s, c) => s + c.amount, 0)
      : 0;
    return charges + tax - copayAtCheckIn;
  },

  removeCharge(chargeId) {
    this.currentPatient.charges = this.currentPatient.charges.filter(c => c.id !== chargeId);
    this.renderCheckout();
    this.showToast('Item removed from checkout');
  },

  addRecommendation(name) {
    const rec = this.currentPatient.recommendations.find(r => r.name === name);
    if (!rec) return;
    rec.inCart = true;
    const newId = Math.max(...this.currentPatient.charges.map(c => c.id)) + 1;
    this.currentPatient.charges.push({
      id: newId,
      item: name,
      category: 'OTC',
      categoryTag: 'tag-otc',
      code: '—',
      billedTo: 'Patient',
      amount: rec.price,
      amountLabel: this.formatCurrency(rec.price),
      estimated: false,
      removable: true
    });
    this.renderCheckout();
    this.showToast(`${name} added to checkout`);
  },

  confirmDispense(itemName) {
    const dme = this.currentPatient.dmeToDispense.find(d => d.name === itemName);
    if (dme) {
      this.currentPatient.dmeToDispense = this.currentPatient.dmeToDispense.filter(d => d.name !== itemName);
      this.renderDMEDispensing();
      this.showToast(`${itemName} dispensed — inventory updated`, 'success');
    }
  },

  togglePriorBalance() {
    const checked = document.getElementById('include-prior-balance').checked;
    if (checked) {
      this.amountToCollect += this.currentPatient.priorBalance;
    } else {
      this.amountToCollect -= this.currentPatient.priorBalance;
    }
    this.renderSummary();
    const checkbox = document.getElementById('include-prior-balance');
    checkbox.checked = checked;
  },

  deferCoinsurance() {
    this.coinsuranceDeferred = !this.coinsuranceDeferred;
    this.renderSummary();
    if (this.coinsuranceDeferred) {
      this.showToast('Coinsurance deferred — will be billed after adjudication');
    } else {
      this.showToast('Coinsurance restored to checkout');
    }
  },

  // ---- Payment ----
  showPayment() {
    document.getElementById('payment-total').textContent = this.formatCurrency(this.amountToCollect);
    this.renderAllocationPreview();
    this.openModal('payment-modal');
  },

  setupPaymentMethods() {
    document.querySelectorAll('.payment-method-option').forEach(opt => {
      opt.addEventListener('click', () => {
        document.querySelectorAll('.payment-method-option').forEach(o => o.classList.remove('selected'));
        opt.classList.add('selected');
        const method = opt.querySelector('input').value;
        document.getElementById('cash-fields').style.display = method === 'cash' ? 'block' : 'none';
      });
    });
  },

  toggleSplitPayment() {
    const show = document.getElementById('split-payment-toggle').checked;
    document.getElementById('split-payment-fields').style.display = show ? 'block' : 'none';
  },

  calculateChange() {
    const tendered = parseFloat(document.getElementById('cash-tendered').value) || 0;
    const due = this.amountToCollect;
    const changeDisplay = document.getElementById('change-display');
    if (tendered >= due) {
      changeDisplay.style.display = 'flex';
      document.getElementById('change-amount').textContent = this.formatCurrency(tendered - due);
    } else {
      changeDisplay.style.display = 'none';
    }
  },

  renderAllocationPreview() {
    const p = this.currentPatient;
    const preview = document.getElementById('allocation-preview');

    const copay = p.copayCollectedAtCheckIn ? 0 : p.charges.filter(c => c.category === 'Copay').reduce((s, c) => s + c.amount, 0);
    const cashPay = p.charges.filter(c => c.category === 'Cash Pay').reduce((s, c) => s + c.amount, 0);
    const otc = p.charges.filter(c => c.category === 'OTC').reduce((s, c) => s + c.amount, 0);
    const tax = otc * TAX_RATE;
    const dme = p.charges.filter(c => c.category === 'DME').reduce((s, c) => s + c.amount, 0);
    const coinsurance = this.coinsuranceDeferred ? 0 : p.charges.filter(c => c.category === 'Coinsurance').reduce((s, c) => s + c.amount, 0);

    const allocations = [];
    if (copay > 0) allocations.push({ label: '1. Copay', amount: copay, note: 'contractual' });
    if (cashPay > 0) allocations.push({ label: '2. Cash-pay services', amount: cashPay, note: '' });
    if (otc + tax > 0) allocations.push({ label: '3. OTC products + tax', amount: otc + tax, note: '' });
    if (dme > 0) allocations.push({ label: '4. DME responsibility', amount: dme, note: 'estimated' });
    if (coinsurance > 0) allocations.push({ label: '5. Coinsurance', amount: coinsurance, note: 'estimated' });

    preview.innerHTML = allocations.map(a => `
      <div class="allocation-row">
        <span class="allocation-label">${a.label} ${a.note ? `<em style="color:var(--gray-400);font-size:11px">(${a.note})</em>` : ''}</span>
        <span class="allocation-amount">${this.formatCurrency(a.amount)}</span>
      </div>
    `).join('');
  },

  processPayment() {
    this.closeModal('payment-modal');
    this.renderReceipt();
    this.openModal('receipt-modal');
    this.showToast('Payment processed successfully!', 'success');
  },

  // ---- Receipt ----
  renderReceipt() {
    const p = this.currentPatient;
    document.getElementById('receipt-patient-name').textContent = p.name;
    document.getElementById('receipt-date').textContent = `Date of Visit: ${p.date}`;

    const insuranceItems = p.charges.filter(c => ['Copay', 'Coinsurance', 'DME', 'DME (Auth req\'d)'].includes(c.category));
    const cashPayItems = p.charges.filter(c => c.category === 'Cash Pay');
    const otcItems = p.charges.filter(c => c.category === 'OTC');

    document.getElementById('receipt-insurance-items').innerHTML = insuranceItems.map(c => `
      <div class="receipt-line">
        <span>${c.item} (${c.code})</span>
        <span>${c.amountLabel}</span>
      </div>
    `).join('');

    const cashPaySection = document.getElementById('receipt-cashpay-items');
    if (cashPayItems.length === 0) {
      cashPaySection.parentElement.style.display = 'none';
    } else {
      cashPaySection.parentElement.style.display = 'block';
      cashPaySection.innerHTML = cashPayItems.map(c => `
        <div class="receipt-line">
          <span>${c.item}</span>
          <span>${this.formatCurrency(c.amount)}</span>
        </div>
      `).join('');
    }

    const otcSection = document.getElementById('receipt-product-items');
    const tax = otcItems.reduce((s, c) => s + c.amount, 0) * TAX_RATE;
    if (otcItems.length === 0) {
      otcSection.parentElement.style.display = 'none';
    } else {
      otcSection.parentElement.style.display = 'block';
      let html = otcItems.map(c => `
        <div class="receipt-line">
          <span>${c.item}</span>
          <span>${this.formatCurrency(c.amount)}</span>
        </div>
      `).join('');
      if (tax > 0) {
        html += `<div class="receipt-line"><span>Sales Tax</span><span>${this.formatCurrency(tax)}</span></div>`;
      }
      otcSection.innerHTML = html;
    }

    const totals = document.getElementById('receipt-totals');
    const totalCharges = p.charges.reduce((s, c) => s + c.amount, 0) + tax;
    const copayAtCheckIn = p.copayCollectedAtCheckIn ? p.charges.filter(c => c.category === 'Copay').reduce((s, c) => s + c.amount, 0) : 0;
    totals.innerHTML = `
      <div class="receipt-line"><span>Subtotal</span><span>${this.formatCurrency(totalCharges)}</span></div>
      ${copayAtCheckIn > 0 ? `<div class="receipt-line"><span>Copay (paid at check-in)</span><span>-${this.formatCurrency(copayAtCheckIn)}</span></div>` : ''}
      <div class="receipt-line total"><span>TOTAL DUE</span><span>${this.formatCurrency(this.amountToCollect)}</span></div>
    `;

    const selectedMethod = document.querySelector('.payment-method-option.selected span')?.textContent || 'Card';
    document.getElementById('receipt-payment').innerHTML = `
      <div class="receipt-line"><span>Payment — ${selectedMethod}</span><span>${this.formatCurrency(this.amountToCollect)}</span></div>
      <div class="receipt-line"><span>Remaining Balance</span><span>$0.00</span></div>
    `;
  },

  printReceipt() {
    this.showToast('Receipt sent to printer');
  },

  emailReceipt() {
    this.showToast('Receipt emailed to patient', 'success');
  },

  completeCheckout() {
    this.closeModal('receipt-modal');
    this.navigate('dashboard');
    this.showToast('Checkout complete — encounter finalized', 'success');
  },

  // ---- Payment Plan ----
  showPaymentPlan() {
    document.getElementById('plan-total').textContent = this.formatCurrency(this.amountToCollect);
    const installments = 3;
    const perPayment = Math.ceil(this.amountToCollect / installments * 100) / 100;
    document.getElementById('plan-first-payment').value = perPayment.toFixed(2);
    this.updatePlanPreview();
    this.openModal('plan-modal');
  },

  updatePlanPreview() {
    const total = this.amountToCollect;
    const n = parseInt(document.getElementById('plan-installments').value);
    const perPayment = Math.floor(total / n * 100) / 100;
    const lastPayment = Math.round((total - perPayment * (n - 1)) * 100) / 100;

    const schedule = document.getElementById('plan-schedule');
    const months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    let rows = '';
    for (let i = 0; i < n; i++) {
      const month = (2 + i) % 12;
      const year = 2026 + Math.floor((2 + i) / 12);
      const amt = i === n - 1 ? lastPayment : perPayment;
      const label = i === 0 ? `Today — March 16, 2026` : `${months[month]} 16, ${year}`;
      rows += `<div class="plan-schedule-row"><span>${label}</span><span>${App.formatCurrency(amt)}</span></div>`;
    }
    rows += `<div class="plan-schedule-row total"><span>Total</span><span>${App.formatCurrency(total)}</span></div>`;
    schedule.innerHTML = `<h4>Payment Schedule</h4>${rows}`;
  },

  confirmPaymentPlan() {
    this.closeModal('plan-modal');
    this.showToast('Payment plan created — patient will receive reminders', 'success');
  },

  // ---- OTC Products ----
  showAddOTC() {
    const grid = document.getElementById('otc-product-grid');
    grid.innerHTML = OTC_PRODUCTS.map(p => `
      <div class="product-card" onclick="App.addOTCProduct(${p.id})">
        <div class="product-card-name">${p.name}</div>
        <div class="product-card-price">${App.formatCurrency(p.price)}</div>
        <div class="product-card-stock">${p.stock} in stock ${p.taxable ? '• Taxable' : '• Tax exempt'}</div>
      </div>
    `).join('');
    this.openModal('otc-modal');
  },

  addOTCProduct(productId) {
    const product = OTC_PRODUCTS.find(p => p.id === productId);
    if (!product || !this.currentPatient) return;

    const newId = Math.max(...this.currentPatient.charges.map(c => c.id), 0) + 1;
    this.currentPatient.charges.push({
      id: newId,
      item: product.name,
      category: 'OTC',
      categoryTag: 'tag-otc',
      code: '—',
      billedTo: 'Patient',
      amount: product.price,
      amountLabel: this.formatCurrency(product.price),
      estimated: false,
      removable: true
    });

    this.closeModal('otc-modal');
    this.renderCheckout();
    this.showToast(`${product.name} added to checkout`);
  },

  showAddDME() {
    this.showToast('DME catalog — select from provider orders');
  },

  showAddDMEItem() {
    this.showToast('Add new DME item to catalog');
  },

  // ---- DME Inventory ----
  renderDMEInventory() {
    const table = document.getElementById('dme-inventory-table');
    table.innerHTML = DME_INVENTORY.map(item => {
      const statusClass = item.status === 'low' ? 'stock-low' : item.stock === 0 ? 'stock-out' : 'stock-ok';
      const statusLabel = item.status === 'low' ? 'Low Stock' : item.stock === 0 ? 'Out of Stock' : 'In Stock';
      const badgeClass = item.status === 'low' ? 'badge-warning' : item.stock === 0 ? 'badge-danger' : 'badge-success';
      return `
        <tr>
          <td><strong>${item.name}</strong></td>
          <td><code>${item.hcpcs}</code></td>
          <td>${item.sizes}</td>
          <td>
            <div class="stock-indicator">
              <span class="stock-dot ${statusClass}"></span>
              ${item.stock}
            </div>
          </td>
          <td>${item.reorderAt}</td>
          <td>${this.formatCurrency(item.insurancePrice)}</td>
          <td>${this.formatCurrency(item.retailPrice)}</td>
          <td><span class="badge ${badgeClass}">${statusLabel}</span></td>
          <td>
            <button class="btn btn-sm btn-ghost" title="Edit">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  filterDME(query) {
    const rows = document.querySelectorAll('#dme-inventory-table tr');
    const q = query.toLowerCase();
    rows.forEach(row => {
      const text = row.textContent.toLowerCase();
      row.style.display = text.includes(q) ? '' : 'none';
    });
  },

  filterDMECategory(cat) {
    const rows = document.querySelectorAll('#dme-inventory-table tr');
    if (cat === 'all') {
      rows.forEach(r => r.style.display = '');
      return;
    }
    DME_INVENTORY.forEach((item, i) => {
      if (rows[i]) {
        rows[i].style.display = item.category === cat ? '' : 'none';
      }
    });
  },

  // ---- Discount / Waiver ----
  showDiscount() {
    const amount = prompt('Enter discount amount ($):');
    if (amount && !isNaN(parseFloat(amount))) {
      const disc = parseFloat(amount);
      const newId = Math.max(...this.currentPatient.charges.map(c => c.id), 0) + 1;
      this.currentPatient.charges.push({
        id: newId,
        item: `Discount applied`,
        category: 'Cash Pay',
        categoryTag: 'tag-cashpay',
        code: '—',
        billedTo: 'Patient',
        amount: -disc,
        amountLabel: `-${this.formatCurrency(disc)}`,
        estimated: false,
        removable: true
      });
      this.renderCheckout();
      this.showToast(`Discount of ${this.formatCurrency(disc)} applied`);
    }
  },

  showWaiver() {
    this.showToast('Waiver requires supervisor approval — notification sent');
  },

  // ---- End of Day ----
  showEndOfDay() {
    this.openModal('eod-modal');
  },

  closeDay() {
    this.closeModal('eod-modal');
    this.showToast('Day closed — reports generated', 'success');
  },

  // ---- Schedule ----
  showSchedule() {
    this.openModal('schedule-modal');
  },

  confirmSchedule() {
    this.closeModal('schedule-modal');
    this.showToast('Follow-up appointment scheduled', 'success');
  },

  // ---- Modal Helpers ----
  openModal(id) {
    document.getElementById(id).classList.add('active');
  },

  closeModal(id) {
    document.getElementById(id).classList.remove('active');
  },

  // ---- Toast ----
  showToast(message, type = '') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        ${type === 'success'
          ? '<polyline points="20 6 9 17 4 12"/>'
          : '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>'
        }
      </svg>
      ${message}
    `;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(20px)';
      toast.style.transition = 'all 300ms ease';
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  },

  // ---- Utilities ----
  formatCurrency(amount) {
    const negative = amount < 0;
    const abs = Math.abs(amount);
    const formatted = '$' + abs.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,');
    return negative ? `-${formatted}` : formatted;
  }
};

document.addEventListener('DOMContentLoaded', () => App.init());
