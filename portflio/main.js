// Small interactive behaviors: nav toggle, smooth scroll, project modal, theme toggle, contact form handling
document.addEventListener('DOMContentLoaded',()=>{
  // year
  document.getElementById('year').textContent = new Date().getFullYear();

  // nav toggle for mobile
  const navToggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav');
  navToggle?.addEventListener('click',()=>{ nav.style.display = nav.style.display === 'flex' ? 'none' : 'flex'; });

  // smooth links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click',(e)=>{
      const href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        const el = document.querySelector(href);
        if(el) el.scrollIntoView({behavior:'smooth',block:'start'});
        if(nav && window.matchMedia('(max-width:880px)').matches) nav.style.display = 'none';
      }
    });
  });

  // project details modal
  const modal = document.getElementById('project-modal');
  const modalContent = document.getElementById('project-modal-content');
  const closeBtn = document.querySelector('.modal-close');
  document.querySelectorAll('[data-action="details"]').forEach(el=>{
    el.addEventListener('click', (ev)=>{
      ev.preventDefault();
      const card = el.closest('.project');
      if(!card) return;
      const data = JSON.parse(card.getAttribute('data-project'));
      // build rich modal content
      const techs = Array.isArray(data.tech) ? data.tech : (data.tech? data.tech.split(',') : []);
      modalContent.innerHTML = `
        <div class="project-detail">
          <div class="thumb"><img src="${data.thumb||''}" alt="${data.title} thumbnail" style="width:100%;height:100%;object-fit:cover;border-radius:8px"/></div>
          <div>
            <h3>${data.title}</h3>
            <div class="meta">${data.desc}</div>
            <div class="tech-list">${techs.map(t=>`<span class="tech-badge">${t.trim()}</span>`).join('')}</div>
            <div class="project-challenges"><strong>Challenges:</strong><p>${data.challenges||'—'}</p></div>
            <div class="modal-actions">
              ${data.live? `<a class="btn" href="${data.live}" target="_blank" rel="noopener">Live Demo</a>` : ''}
              ${data.link? `<a class="btn ghost" href="${data.link}" target="_blank" rel="noopener">Repository</a>` : ''}
              <button class="btn" id="modal-close-btn">Close</button>
            </div>
          </div>
        </div>
      `;
      modal.setAttribute('aria-hidden','false');
      // animate tech badges sequentially
      const badges = modalContent.querySelectorAll('.tech-badge');
      badges.forEach((b,i)=>{ setTimeout(()=>b.classList.add('in'), 120 * i); });
      // close button inside modal
      modalContent.querySelector('#modal-close-btn')?.addEventListener('click',()=>modal.setAttribute('aria-hidden','true'));
    });
  });
  closeBtn?.addEventListener('click',()=>modal.setAttribute('aria-hidden','true'));
  modal.addEventListener('click',e=>{ if(e.target===modal) modal.setAttribute('aria-hidden','true'); });

  // scroll reveal for hero, projects, skills
  const io = new IntersectionObserver((entries)=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add('in-view');
        // animate skill bars when they come into view
        if(entry.target.matches('.skill')){
          const bar = entry.target.querySelector('.skill-bar>div');
          const pct = bar && bar.style.width ? bar.style.width : null;
          // width is set inline in markup for visual sizing; if not present, use text percent
          if(bar){
            const text = entry.target.querySelector('.skill-head span:last-child');
            let target = 0;
            if(text){ target = parseInt(text.textContent.replace('%','')) || 0; }
            // animate to target
            setTimeout(()=>{ bar.style.width = (target? target + '%':'80%'); }, 80);
          }
        }
      }
    });
  },{threshold:0.15});

  // observe hero content, projects and skills
  document.querySelectorAll('.hero-content, .project, .skill-card, .skill').forEach(el=>io.observe(el));

  // animate radial progress numbers when skill-card in view
  const animateRadial = (card)=>{
    const level = parseInt(card.getAttribute('data-level') || '0');
    const radial = card.querySelector('.radial');
    const label = card.querySelector('.radial-label');
    if(!radial||!label) return;
    // animate conic via CSS variable
    let start = 0;
    const duration = 900;
    const startTime = performance.now();
    requestAnimationFrame(function step(t){
      const p = Math.min(1, (t - startTime) / duration);
      const val = Math.round(p * level);
      label.textContent = val + '%';
      radial.style.background = `conic-gradient(var(--accent) 0 ${val}%, var(--glass) ${val}% 100%)`;
      if(p < 1) requestAnimationFrame(step);
    });
  };

  // when io adds in-view to skill-card, animate radial
  const skillObserver = new IntersectionObserver((entries)=>{
    entries.forEach(e=>{ if(e.isIntersecting){ e.target.classList.add('in-view'); animateRadial(e.target); skillObserver.unobserve(e.target); } });
  },{threshold:0.35});
  document.querySelectorAll('.skill-card').forEach(c=>skillObserver.observe(c));

  // About badges animation: reveal badges sequentially when About is visible
  const aboutEl = document.querySelector('#about');
  if(aboutEl){
    const aboutObserver = new IntersectionObserver((entries)=>{
      entries.forEach(entry=>{
        if(entry.isIntersecting){
          const badges = aboutEl.querySelectorAll('.badge');
          badges.forEach((b,i)=> setTimeout(()=>b.classList.add('in'), i * 110));
          aboutObserver.unobserve(aboutEl);
        }
      });
    },{threshold:0.25});
    aboutObserver.observe(aboutEl);
  }

  // back-to-top button
  const back = document.getElementById('back-to-top');
  const onScroll = ()=>{
    if(window.scrollY > 320) back.classList.remove('hide'); else back.classList.add('hide');
  };
  window.addEventListener('scroll', onScroll);
  back?.addEventListener('click', ()=> window.scrollTo({top:0,behavior:'smooth'}));

  // theme toggle (persist in localStorage)
  const themeToggle = document.getElementById('theme-toggle');
  const root = document.documentElement;
  const saved = localStorage.getItem('theme');
  if(saved) root.setAttribute('data-theme', saved);
  // helper to sync visual state on the toggle element
  const syncToggle = ()=>{
    const isDark = root.getAttribute('data-theme') === 'dark';
    if(themeToggle){
      themeToggle.setAttribute('data-state', isDark? 'dark' : 'light');
      themeToggle.setAttribute('aria-pressed', String(isDark));
      // ensure visible icon (simple text for now)
      const icon = themeToggle.querySelector('.icon');
      if(icon) icon.textContent = isDark ? '🌙' : '☀️';
    }
  };

  // initial sync
  syncToggle();

  themeToggle?.addEventListener('click',()=>{
    const current = root.getAttribute('data-theme');
    const next = current === 'dark' ? '' : 'dark';
    if(next) root.setAttribute('data-theme', next); else root.removeAttribute('data-theme');
    localStorage.setItem('theme', next);
    syncToggle();
  });

  // contact form: no backend — validate and open mailto as fallback
  const form = document.getElementById('contact-form');
  const status = document.getElementById('form-status');
  form?.addEventListener('submit', async (e)=>{
    e.preventDefault();
    const fd = new FormData(form);
    const name = fd.get('name')?.toString().trim();
    const email = fd.get('email')?.toString().trim();
    const message = fd.get('message')?.toString().trim();
    if(!name||!email||!message){ status.textContent = 'Please complete all fields.'; return; }
    status.textContent = 'Sending...';
    // try sending via fetch to a configured endpoint (left as TODO). Fallback to mailto.
  const mailto = `mailto:jeiwgvw@gmail.com?subject=${encodeURIComponent('Portfolio contact from '+name)}&body=${encodeURIComponent(message+'\n\n— '+name+' <'+email+'>')}`;
    // open mail client as fallback
    window.location.href = mailto;
    status.textContent = 'Opened mail client. You can also copy and paste this message.';
  });
  document.getElementById('contact-clear')?.addEventListener('click',()=>{ form.reset(); status.textContent=''; });
});
