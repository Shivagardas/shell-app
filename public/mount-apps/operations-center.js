(function registerOperationsCenter(global) {
  global.enterpriseOperations = {
    mount(container, properties) {
      const title = properties.title || 'Operations command center';
      const region = properties.region || 'North America';
      const metrics = properties.metrics || [
        { label: 'Active workflows', value: '148', delta: '+12 today' },
        { label: 'SLA compliance', value: '97.8%', delta: '+1.4%' },
        { label: 'Open exceptions', value: '23', delta: '4 urgent' },
      ];
      container.innerHTML = `
        <style>
          .mount-app{min-height:330px;padding:24px 26px;box-sizing:border-box;color:#263640;font-family:Inter,Arial,sans-serif}
          .mount-app header{display:flex;justify-content:space-between;align-items:flex-start;gap:20px;padding-bottom:17px;border-bottom:1px solid #e1e7e9}
          .mount-app header span{color:#167568;font-size:9px;font-weight:800}.mount-app h2{margin:5px 0 0;font-size:18px;letter-spacing:0}
          .mount-app header em{color:#6f7e87;font-size:9px;font-style:normal}.mount-metrics{display:grid;grid-template-columns:repeat(3,1fr);border-bottom:1px solid #e1e7e9}
          .mount-metric{min-height:125px;display:grid;align-content:center;gap:6px;padding:0 18px;border-right:1px solid #e1e7e9}.mount-metric:last-child{border-right:0}
          .mount-metric span{color:#78858d;font-size:9px;font-weight:700;text-transform:uppercase}.mount-metric strong{color:#203b37;font-size:25px}.mount-metric small{color:#187165;font-size:9px}
          .mount-app footer{min-height:54px;display:flex;align-items:center;justify-content:space-between;gap:20px;color:#7b878e;font-size:9px}
          .mount-app footer code{padding:5px 7px;border-radius:4px;background:#edf2f3;color:#355b55}
          @media(max-width:560px){.mount-metrics{grid-template-columns:1fr}.mount-metric{min-height:85px;border-right:0;border-bottom:1px solid #e1e7e9}}
        </style>
        <section class="mount-app">
          <header><div><span>REACT-STYLE MOUNT CONTRACT</span><h2>${title}</h2></div><em>${region}</em></header>
          <div class="mount-metrics">${metrics.map((metric) => `<div class="mount-metric"><span>${metric.label}</span><strong>${metric.value}</strong><small>${metric.delta}</small></div>`).join('')}</div>
          <footer><span>Framework owns this mount root</span><code>mount(container, props) → unmount()</code></footer>
        </section>
      `;
      return function unmount() {
        container.replaceChildren();
      };
    },
  };
})(window);
