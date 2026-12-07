const root = document.documentElement;
const tweaks = document.getElementById('tweaks');

function openTweaks() { tweaks.classList.add('open'); tweaks.setAttribute('aria-hidden', 'false'); }
function closeTweaks() { tweaks.classList.remove('open'); tweaks.setAttribute('aria-hidden', 'true'); }
document.getElementById('moreBtn').addEventListener('click', openTweaks);
document.getElementById('editFloat').addEventListener('click', openTweaks);
document.getElementById('closeTweaks').addEventListener('click', closeTweaks);
document.getElementById('topBtn').addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

document.querySelectorAll('.choice-row').forEach(row => {
  row.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if (!btn) return;
    row.querySelectorAll('button').forEach(b => b.classList.remove('on'));
    btn.classList.add('on');
    root.setAttribute('data-' + row.dataset.group, btn.dataset.value);
    if (row.dataset.group === 'edit') updateEditable();
    if (row.dataset.group === 'motion' && btn.dataset.value === 'off') {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('in'));
    }
  });
});

function updateEditable() {
  const on = root.getAttribute('data-edit') === 'edit';
  document.querySelectorAll('main h1, main h2, main p, main .sticky p, main .fold-body div').forEach(el => {
    if (on) el.setAttribute('contenteditable', 'true');
    else el.removeAttribute('contenteditable');
  });
}

const start = Date.now();
const perSecond = 7000000 / (365 * 24 * 3600);
setInterval(() => {
  const n = ((Date.now() - start) / 1000) * perSecond;
  document.getElementById('deathCounter').textContent = n.toFixed(3);
}, 1000);

const reveals = document.querySelectorAll('.chapter, .appendix, .footer');
reveals.forEach(el => el.classList.add('reveal'));
if ('IntersectionObserver' in window && root.getAttribute('data-motion') !== 'off') {
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('in'); io.unobserve(entry.target); } });
  }, { threshold: .08 });
  reveals.forEach(el => io.observe(el));
} else {
  reveals.forEach(el => el.classList.add('in'));
}

function loadingScript(src) {
  return new Promise((resolve, reject) => {
    if (window.html2canvas) return resolve();
    const s = document.createElement('script');
    s.src = src; s.onload = resolve; s.onerror = reject;
    document.head.appendChild(s);
  });
}

document.getElementById('copyBtn').addEventListener('click', async () => {
  const main = document.querySelector('main');
  const cs = getComputedStyle(document.body);
  const wrapped = `<section style="background:${cs.backgroundColor};color:${cs.color};font-family:${cs.fontFamily};padding:16px;">${main.innerHTML}</section>`;
  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'text/html': new Blob([wrapped], { type: 'text/html' }),
        'text/plain': new Blob([main.innerText], { type: 'text/plain' })
      })
    ]);
    alert('已复制简化富文本，粘贴到公众号后台后请检查排版。');
  } catch (e) {
    alert('复制失败，请改用「导出长图 PNG」或「打印 / 存 PDF」。');
  }
});

document.getElementById('pngBtn').addEventListener('click', async () => {
  try {
    await loadingScript('https://cdn.jsdelivr.net/npm/html2canvas@1.4.1/dist/html2canvas.min.js');
    const canvas = await html2canvas(document.querySelector('main'), { backgroundColor: getComputedStyle(document.body).backgroundColor, scale: 2, useCORS: true });
    const a = document.createElement('a');
    a.download = '烟账-美工版长图.png';
    a.href = canvas.toDataURL('image/png');
    a.click();
  } catch (e) {
    alert('导出失败：需要联网加载绘图组件，或内容过长。可改用「打印 / 存 PDF」。');
  }
});

document.getElementById('printBtn').addEventListener('click', () => window.print());
