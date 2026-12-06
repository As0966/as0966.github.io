// "Ask about Bayisa" chat window.
// When AGENT_URL is set it talks to the Cloudflare Worker (a real AI model limited to agent/knowledge.md).
// Until then, or if the Worker is unreachable, it answers from the short built-in list below.
(function () {
  const AGENT_URL = ''; // paste your Worker URL here after setup, e.g. 'https://ask-bayisa.<you>.workers.dev'

  const FALLBACK = [
    { k: ['research', 'work on', 'focus', 'what does he do', 'about him', 'who', 'interest'], a: 'Bayisa is a robot control engineer in underwater robotics and an MSc researcher at İzmir Katip Çelebi University. He works on adaptive and fault-tolerant control of underwater vehicles, from Lyapunov-based design to tests on real hardware, and has also worked on haptic manipulators and an underwater intervention arm.' },
    { k: ['publish', 'paper', 'publication', 'journal', 'doi', 'article', 'review'], a: 'One journal article is published: "Adaptive Parameter Identification and Robust Path Tracking in a 3-DOF Haptic Manipulator", Konya Journal of Engineering Sciences 14(4), 2026, DOI 10.36306/konjes.1893056. Two more papers are under review: one at ECC 2027 on fault-tolerant control of an underwater vehicle, and one on the design and underwater testing of a custom monolithic UUV.' },
    { k: ['phd', 'position', 'job', 'hire', 'available', 'opportunit', 'looking', 'role', 'when', 'start'], a: 'Bayisa is open to PhD positions and robotics R&D roles from mid-2027, when his MSc is expected to finish. The best way to reach him is bayisaligaba965@gmail.com.' },
    { k: ['ahap', 'ecc', 'underwater', 'bluerov', 'auv', 'thruster', 'fault'], a: 'AHAP is health-aware adaptive control with prescribed performance for a six-thruster BlueROV2. Stage 1 is submitted to ECC 2027; results will be shared after publication.' },
    { k: ['haptic', 'dcal', 'manipulator', 'touch'], a: 'His published paper covers adaptive identification and control of a 3-DOF haptic manipulator: tracking RMSE 0.0044 rad, 42% lower than PID.' },
    { k: ['benchmark', 'controller', 'gazebo', 'compare'], a: 'He compared seven nonlinear controllers on a BlueROV2-inspired 4-DOF model in Gazebo; the best tracking RMSE was 0.0278 m with feedback linearisation. Code: github.com/As0966/bluerov2_control_project.' },
    { k: ['skill', 'ros', 'c++', 'python', 'matlab', 'tools', 'software', 'hardware'], a: 'Control: nonlinear, adaptive, backstepping, prescribed-performance and fault-tolerant control, Lyapunov analysis, system identification, thrust allocation. Software: C++17, Python, MATLAB/Simulink, ROS 2, Gazebo, Docker, Git, LaTeX. Hardware: BlueROV2, Pixhawk/ArduSub, Jetson Orin Nano, Ping2 sonar, Touch haptic device.' },
    { k: ['team', 'lead', 'chss', 'swarm', 'student', 'mentor'], a: 'He leads the control work of a student underwater-robotics team (CHSS-Swarm, two-vehicle underwater inspection) and mentors six undergraduates.' },
    { k: ['depthloop', 'course', 'youtube', 'teach', 'school'], a: 'He founded DepthLoop: The AUV School, a free underwater-robotics course with YouTube lessons (youtube.com/@DepthLoopAUV) and open-source code (github.com/As0966/auv-school).' },
    { k: ['experience', 'huawei', 'industry', 'worked'], a: 'Before his MSc he was a telecoms infrastructure engineer at Huawei Technologies (Nov 2023 – Nov 2024), working on data-centre design and storage, and an electrical engineering intern at East African Bottling (2022).' },
    { k: ['education', 'degree', 'gpa', 'university', 'msc', 'bsc'], a: 'MSc in Electrical & Electronics Engineering (Robot Control) at İzmir Katip Çelebi University, Oct 2024 – expected Jun 2027, GPA 3.93/4.00. BSc in Electrical & Computer Engineering from Addis Ababa University, 2023, GPA 3.88/4.00.' },
    { k: ['contact', 'email', 'reach', 'linkedin', 'cv', 'resume'], a: 'Email bayisaligaba965@gmail.com or connect on linkedin.com/in/bayisa-ligaba. His CV is at as0966.github.io/Bayisa_Ligaba_Janka_CV_PhD.pdf.' },
    { k: ['language', 'english', 'turkish', 'toefl'], a: 'Oromo and Amharic are native. Turkish C1 (TÖMER certificate). English: professional working proficiency, with the TOEFL iBT planned for March 2027.' },
  ];
  const SUGGEST = ['What is his research about?', 'What has he published?', 'When is he available?', 'Which robots has he worked with?'];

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
