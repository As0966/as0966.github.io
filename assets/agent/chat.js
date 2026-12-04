// "Ask about Bayisa" chat window.
// When AGENT_URL is set it talks to the Cloudflare Worker (a real AI model limited to agent/knowledge.md).
// Until then, or if the Worker is unreachable, it answers from the short built-in list below.
(function () {
  const AGENT_URL = ''; // paste your Worker URL here after setup, e.g. 'https://ask-bayisa.<you>.workers.dev'

  const FALLBACK = [
    { k: ['research', 'work on', 'focus', 'what does he do', 'about him', 'who'], a: 'Bayisa is a robotics control engineer. He designs adaptive and fault-tolerant controllers for underwater vehicles, manipulators and haptic systems, and implements them in ROS 2 and C++. His main line, AHAP, keeps a BlueROV2 inside a prescribed safety envelope when thrusters fail.' },
    { k: ['publish', 'paper', 'publication', 'journal', 'doi', 'article'], a: 'One journal article is published: "Adaptive Parameter Identification and Robust Path Tracking in a 3-DOF Haptic Manipulator", Konya Journal of Engineering Sciences 14(4), 2026, DOI 10.36306/konjes.1893056. A second paper, on fault-tolerant control of an underwater vehicle, is under review at ECC 2027.' },
    { k: ['phd', 'position', 'job', 'hire', 'available', 'opportunit', 'looking', 'role'], a: 'Yes. Bayisa is looking for a PhD position or a robotics R&D role in robot control, autonomy or marine robotics. The best way to reach him is bayisaligaba965@gmail.com.' },
    { k: ['ahap', 'ecc', 'underwater', 'bluerov', 'auv', 'thruster', 'fault'], a: 'AHAP is an adaptive, health-aware prescribed-performance controller for the six-thruster BlueROV2. In the public demo case (a thruster at 10% plus a tether snag) the largest error stays at 78–82% of the envelope, against 88–93% for an equally informed baseline. Stage 1 is under review at ECC 2027; the video and data are on github.com/As0966/AHAP-UUV.' },
    { k: ['haptic', 'dcal', 'manipulator', 'touch'], a: 'His published paper compares PID, sliding-mode and DCAL adaptive control on a 3-DOF Touch haptic device under a 2 Hz disturbance. DCAL cut the total RMS tracking error by 42% against PID while identifying 10 parameters online.' },
    { k: ['skill', 'ros', 'c++', 'python', 'matlab', 'tools', 'software', 'hardware'], a: 'Control: Lyapunov-based nonlinear and adaptive control, backstepping, barrier Lyapunov functions, fault-tolerant allocation, MATLAB/Simulink. Software: ROS 2 Humble, Gazebo, C++17, Python, Docker, Git. Hardware: BlueROV2, Pixhawk/ArduSub, Jetson Orin Nano, Ping2 sonar, Touch haptic device.' },
    { k: ['team', 'lead', 'chss', 'swarm', 'student'], a: 'Bayisa leads the control and thrust-allocation work in CHSS-Swarm, a two-BlueROV2 underwater inspection project, and coordinates six undergraduate students.' },
    { k: ['experience', 'huawei', 'industry', 'worked'], a: 'Before his MSc he was a telecoms infrastructure engineer at Huawei Technologies (2023–2024), designing and deploying data centres, and an electrical engineering intern at East African Bottling (2022).' },
    { k: ['education', 'degree', 'gpa', 'university', 'msc', 'bsc'], a: 'MSc in Electrical and Electronics Engineering (Robot Control) at İzmir Katip Çelebi University since 2024, and a BSc in Electrical and Computer Engineering from Addis Ababa University (2023, GPA 3.88/4.00).' },
    { k: ['contact', 'email', 'reach', 'linkedin', 'cv', 'resume'], a: 'Email bayisaligaba965@gmail.com or connect on linkedin.com/in/bayisa-ligaba. His CV is at as0966.github.io/Bayisa_Ligaba_Janka_CV_Europass.pdf.' },
    { k: ['language', 'english', 'turkish'], a: 'English (C1–C2), Turkish (C1), and Oromo and Amharic as native languages.' },
  ];
  const SUGGEST = ['What is his research about?', 'What has he published?', 'Is he open to PhD positions?', 'Which robots has he worked with?'];

  const el = document.createElement('div');
  el.className = 'ask';
  el.innerHTML = `
    <button class="ask-open" aria-expanded="false" aria-controls="ask-panel"><i class="fas fa-comment-dots"></i> Ask about Bayisa</button>
    <div class="ask-panel" id="ask-panel" role="dialog" aria-label="Ask about Bayisa" hidden>
      <div class="ask-head"><b>Ask about Bayisa</b><button class="ask-close" aria-label="Close">×</button></div>
      <div class="ask-log" aria-live="polite"></div>
      <div class="ask-suggest"></div>
      <form class="ask-form"><input type="text" maxlength="600" placeholder="Ask about his research, skills or availability" aria-label="Your question"><button class="btn btn-primary" type="submit">Send</button></form>
      <p class="ask-note"></p>
    </div>`;
  document.body.appendChild(el);
  const $ = s => el.querySelector(s);
  const log = $('.ask-log'), input = $('.ask-form input'), note = $('.ask-note');
  note.textContent = AGENT_URL ? 'AI answers from public facts on this site. For anything else, email Bayisa.' : 'Answers come from public facts on this site. For anything else, email Bayisa.';
  const history = [];

  function add(role, text) {
    const p = document.createElement('div'); p.className = 'ask-msg ' + role; p.textContent = text;
    log.appendChild(p); log.scrollTop = log.scrollHeight; return p;
  }
  function fallback(q) {
    const s = q.toLowerCase();
    let best = null, score = 0;
    FALLBACK.forEach(f => { const n = f.k.filter(k => s.includes(k)).length; if (n > score) { score = n; best = f; } });
    return best ? best.a : "I don't have that information here. Please email Bayisa at bayisaligaba965@gmail.com and he will answer directly.";
  }
  async function ask(q) {
    add('user', q); history.push({ role: 'user', content: q });
    $('.ask-suggest').hidden = true;
    const wait = add('bot', '…');
    let reply = '';
    if (AGENT_URL) {
      try {
        const r = await fetch(AGENT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history }) });
        reply = (await r.json()).reply || '';
      } catch (e) { reply = ''; }
    }
    if (!reply) reply = fallback(q);
    wait.textContent = reply; history.push({ role: 'assistant', content: reply });
  }

  SUGGEST.forEach(q => { const b = document.createElement('button'); b.type = 'button'; b.textContent = q; b.onclick = () => ask(q); $('.ask-suggest').appendChild(b); });
  add('bot', "Hi! I can answer questions about Bayisa's research, publications, skills and availability.");
  const open = v => { $('.ask-panel').hidden = !v; $('.ask-open').setAttribute('aria-expanded', v); if (v) input.focus(); };
  $('.ask-open').onclick = () => open($('.ask-panel').hidden);
  $('.ask-close').onclick = () => open(false);
  $('.ask-form').onsubmit = e => { e.preventDefault(); const q = input.value.trim(); if (q) { input.value = ''; ask(q); } };
  document.addEventListener('keydown', e => { if (e.key === 'Escape') open(false); });
})();
