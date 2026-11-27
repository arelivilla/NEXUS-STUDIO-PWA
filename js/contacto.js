document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contact-form'); if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault();
    const n = document.getElementById('contact-name').value.trim();
    const em = document.getElementById('contact-email').value.trim();
    const m = document.getElementById('contact-message').value.trim();
    const ok = n.length >= 3 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em) && m.length >= 15;
    document.getElementById('err-name').classList.toggle('visible', n.length < 3);
    document.getElementById('err-email').classList.toggle('visible', !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em));
    document.getElementById('err-message').classList.toggle('visible', m.length < 15);
    if (ok) { form.reset(); document.getElementById('contact-success').style.display = 'block'; showToast('✓ Mensaje enviado'); }
  });
});
