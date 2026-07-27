class EnterpriseStatusBoard extends HTMLElement {
  set heading(value) {
    this._heading = value;
    this.render();
  }

  set environment(value) {
    this._environment = value;
    this.render();
  }

  set services(value) {
    this._services = value;
    this.render();
  }

  connectedCallback() {
    this.render();
  }

  render() {
    const heading = this._heading || 'Release control';
    const environment = this._environment || 'Production';
    const services = this._services || [
      { name: 'Customer API', version: '8.14.2', status: 'Healthy' },
      { name: 'Billing worker', version: '4.9.0', status: 'Healthy' },
      { name: 'Identity gateway', version: '12.3.1', status: 'Monitor' },
    ];
    const root = this.shadowRoot || this.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        :host{display:block;color:#263640;font-family:Inter,Arial,sans-serif}
        section{min-height:300px;padding:24px 26px;box-sizing:border-box}
        header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:17px;border-bottom:1px solid #e1e7e9}
        header span{color:#167568;font-size:9px;font-weight:800}
        h2{margin:5px 0 0;font-size:18px;letter-spacing:0}
        header em{padding:5px 7px;border-radius:4px;background:#e7f2ef;color:#176d61;font-size:9px;font-style:normal;font-weight:750}
        .row{min-height:59px;display:grid;grid-template-columns:1fr 100px 90px;align-items:center;gap:14px;border-bottom:1px solid #e6ebed;font-size:10px}
        .row strong{color:#33454d;font-size:11px}.row code{color:#687780;font-size:9px}.row i{width:max-content;padding:4px 6px;border-radius:4px;background:#e8f3ef;color:#176d61;font-size:8px;font-style:normal;font-weight:750}
        .row i.monitor{background:#fff2dd;color:#95600c}
        footer{display:flex;justify-content:space-between;gap:20px;padding-top:15px;color:#7c8991;font-size:9px}
        footer code{color:#35615a}
      </style>
      <section>
        <header><div><span>FRAMEWORK-NEUTRAL WEB COMPONENT</span><h2>${heading}</h2></div><em>${environment}</em></header>
        <div>${services.map((service) => `<div class="row"><strong>${service.name}</strong><code>${service.version}</code><i class="${service.status.toLowerCase()}">${service.status}</i></div>`).join('')}</div>
        <footer><span>Shadow DOM isolation</span><code>&lt;enterprise-status-board&gt;</code></footer>
      </section>
    `;
  }
}

if (!customElements.get('enterprise-status-board')) {
  customElements.define('enterprise-status-board', EnterpriseStatusBoard);
}
