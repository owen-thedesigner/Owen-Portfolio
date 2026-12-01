(()=> {
  const body=document.body;
  const settings=document.getElementById('appearance-panel');
  const settingsToggle=document.getElementById('settings-toggle');
  const closeSettings=document.getElementById('close-settings');
  const themeSwitch=document.getElementById('theme-switch');
  const menuToggle=document.getElementById('menu-toggle');
  const nav=document.getElementById('main-nav');
  const progress=document.getElementById('scroll-progress-fill');
  const year=document.getElementById('year');

  if(year) year.textContent=new Date().getFullYear();

  let savedTheme='light', savedAccent='purple';
  try {
    savedTheme=localStorage.getItem('owen-theme')||'light';
    savedAccent=localStorage.getItem('owen-accent')||'purple';
  } catch(e) {}
  body.dataset.theme=savedTheme;
  body.dataset.accent=savedAccent;
  if(themeSwitch) themeSwitch.setAttribute('aria-checked',String(savedTheme==='dark'));
  document.querySelectorAll('.accent-choice').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.accent===savedAccent)));

  const setPanel=(open)=>{
    if(!settings||!settingsToggle)return;
    settings.classList.toggle('open',open);
    settings.setAttribute('aria-hidden',String(!open));
    settingsToggle.setAttribute('aria-expanded',String(open));
  };
  if(settingsToggle) settingsToggle.addEventListener('click',()=>setPanel(!settings.classList.contains('open')));
  if(closeSettings) closeSettings.addEventListener('click',()=>setPanel(false));
  document.addEventListener('click',event=>{
    if(settings&&settingsToggle&&settings.classList.contains('open')&&!settings.contains(event.target)&&!settingsToggle.contains(event.target)) setPanel(false);
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'){
      setPanel(false);
      if(nav) nav.classList.remove('open');
      if(menuToggle) menuToggle.setAttribute('aria-expanded','false');
    }
  });

  if(themeSwitch) themeSwitch.addEventListener('click',()=>{
    const dark=body.dataset.theme!=='dark';
    body.dataset.theme=dark?'dark':'light';
    themeSwitch.setAttribute('aria-checked',String(dark));
    try{localStorage.setItem('owen-theme',body.dataset.theme);}catch(e){}
  });

  document.querySelectorAll('.accent-choice').forEach(button=>{
    button.addEventListener('click',()=>{
      body.dataset.accent=button.dataset.accent;
      document.querySelectorAll('.accent-choice').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));
      try{localStorage.setItem('owen-accent',button.dataset.accent);}catch(e){}
    });
  });

  if(menuToggle&&nav){
    menuToggle.addEventListener('click',()=>{
      const open=menuToggle.getAttribute('aria-expanded')==='true';
      menuToggle.setAttribute('aria-expanded',String(!open));
      menuToggle.setAttribute('aria-label',open?'Open navigation':'Close navigation');
      nav.classList.toggle('open',!open);
    });
    nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',()=>{
      nav.classList.remove('open');
      menuToggle.setAttribute('aria-expanded','false');
    }));
  }

  const updateProgress=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    if(progress)progress.style.width=(max>0?scrollY/max*100:0)+'%';
  };
  addEventListener('scroll',updateProgress,{passive:true});
  addEventListener('resize',updateProgress);
  updateProgress();
})();