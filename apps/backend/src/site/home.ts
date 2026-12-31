import { esc } from "./esc";

export type HomeView = {
  kicker: string;
  title: string;
  lede: string;
  cta: [string, string][];
  stats: [string, string][];
  about: { title: string; intro: string; more: string[] };
  areas: { slug: string; name: string }[];
  safeNews: string;
  roadmap: string;
  labs: { key: string; city: string; fig: string; inUse: boolean }[];
  has: Record<"partners" | "news" | "projects" | "team" | "services" | "books" | "chat", boolean>;
};

/** Homepage markup, as designed. Panels without any content yet are left out. */
export const homeHtml = (d: HomeView) => `<section class="hero" id="top">
  <canvas id="field" aria-hidden="true"></canvas>
  <div class="wrap">
    <div class="copy">
      <p class="org">${esc(d.kicker)}</p>
      <h1>${d.title.split(/\s+/).map((w) => `<span><b>${esc(w)}</b></span>`).join(" ")}</h1>
      <p class="lede">${esc(d.lede)}</p>
      <div class="acts">
        ${d.cta.map(([t, u], i) => `<a class="btn big${i ? " ghost" : ""}" href="${esc(u)}">${esc(t)}</a>`).join("\n        ")}
      </div>
    </div>
    <div class="base">
      <dl>${d.stats.map(([v, t]) => `<div><dd${/^\d+\D*$/.test(v) ? ` data-n="${parseInt(v, 10)}"` : ""}>${esc(v)}</dd><dt>${esc(t)}</dt></div>`).join("")}</dl>
      <p class="hint"><span>Click the surface to drop a point and watch it find the optimum.</span>
        <button type="button" class="motion">Pause motion</button></p>
    </div>
  </div>
</section>

${d.has.partners ? `<section class="band" id="ways">
  <div class="wrap">
    <div class="partners" role="group" aria-label="Partners">
    <a class="more" href="/partners">All partners</a>
    <ul id="partners" aria-hidden="true"></ul>
  </div>
  </div>
</section>` : ""}

<section class="band" id="about">
  <div class="wrap about">
    <div>
      <h2 class="rv">${esc(d.about.title)}</h2>
      ${d.about.intro ? `<p class="rv" lang="id">${esc(d.about.intro)}</p>` : ""}
      <div id="threads" class="rv">${d.areas.map((a) => `<a href="/research?area=${encodeURIComponent(a.slug)}">${esc(a.name)}</a>`).join("")}</div>
    </div>
    <figure><canvas id="atlas" role="img" aria-label="Tiga area riset AILO terjalin menjadi peta Indonesia, lalu peta dunia, dan berubah menjadi simbol tiap area"></canvas><figcaption id="atlas-cap" lang="id"></figcaption></figure>
  </div>
</section>

<section class="band" id="safe" lang="id">
  <div class="wrap">
    <div class="s-text rv">
      <h2>Setiap inovasi berpijak pada kerangka SAFE AI.</h2>
      ${d.about.more.map((p) => `<p>${esc(p)}</p>`).join("")}
      <p class="links">${d.safeNews ? `<a class="more" href="${esc(d.safeNews)}">Baca kerangka SAFE AI</a>` : ""}${d.roadmap ? `<button class="more" type="button" id="open-roadmap">Lihat roadmap</button>` : ""}</p>
    </div>
    <div class="s-show rv">
      <div class="keys" role="group" aria-label="SAFE AI" lang="en"><button type="button" aria-pressed="true"><b>S</b><span>Secure<br>Sustainable</span></button><button type="button" aria-pressed="false"><b>A</b><span>Accurate<br>Accountable</span></button><button type="button" aria-pressed="false"><b>F</b><span>Fast<br>Fair</span></button><button type="button" aria-pressed="false"><b>E</b><span>Explainable<br>Ethical</span></button></div>
      <div id="check" data-m="0">
        <canvas aria-hidden="true"></canvas>
        <p class="why" aria-live="off"></p>
      </div>
    </div>
  </div>
</section>

${d.has.news ? `<section class="band white" id="news">
  <div class="wrap">
    <div class="split head rv">
      <h2>Latest from the lab.</h2>
      <div><p>Research updates, publications, and lab announcements, drafted with AI and reviewed by our team before they go live.</p>
      <a class="more" href="/news">Browse all news</a><div class="arrows" data-for="news-list"><button type="button" class="icon" data-dir="-1" aria-label="Previous"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button type="button" class="icon" data-dir="1" aria-label="Next"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div></div>
    </div>
    <ul class="rail news" id="news-list" lang="id"></ul>
  </div>
</section>` : ""}

${d.has.projects ? `<section id="projects">
  <div class="wrap">
    <div class="p-text">
      <h2>From research to production.</h2>
      <p>Ongoing collaborations and applied builds that carry our research areas into deployable systems.</p>
      <a class="more" href="/projects" id="p-all">All projects</a>
      <div id="p-info" aria-live="polite"></div>
      <div class="p-nav"><a class="btn dark" id="p-open" href="/projects">Open project</a><button type="button" class="icon" data-step="-1" aria-label="Previous project"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><div id="p-dots"></div><button type="button" class="icon" data-step="1" aria-label="Next project"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
    </div>
    <div id="deck"></div>
  </div>
</section>` : ""}

${d.labs.length || d.has.chat ? `<section class="duo${d.labs.length && d.has.chat ? "" : " solo"}">
${d.labs.length ? `  <div class="teal" id="labs"><div class="in">
    <div>
      <h2>Reserve a lab or device in minutes.</h2>
      <p>Live availability for every lab and its equipment. Get a confirmation by email, no account needed.</p>
      <ul class="labs">${d.labs.map((l, i) => `<li><button type="button" data-lab="${esc(l.key)}" data-fig="${l.fig}" aria-pressed="${i === 0}"><b>${esc(l.city)}</b><em class="${l.inUse ? "busy" : ""}">${l.inUse ? "In use now" : "Available"}</em></button></li>`).join("")}</ul>
      <a class="btn" id="lab-go" href="/labs">Ajukan peminjaman</a>
    </div>
    <canvas id="campus-art" role="img"></canvas>
  </div></div>` : ""}
${d.has.chat ? `  <div class="dim" id="assistant"><div class="in">
    <div>
      <h2>An AI chatbot that actually knows AILO.</h2>
      <p>Every answer is grounded in what AILO has actually published, not a guess. No sign-in required.</p>
      <button class="btn dark" type="button" id="say-open">Ask this question</button>
    </div>
    <div id="say" lang="id" aria-hidden="true"><p id="say-q"></p><p id="say-a"></p></div>
  </div></div>` : ""}
</section>` : ""}

${d.has.team ? `<section class="white" id="team">
  <div class="wrap">
    <div class="t-text">
      <h2>People behind AILO.</h2>
      <p>Faculty, researchers, and students across our research tracks, with publication data pulled from Scopus.</p>
      <div class="chips" id="team-tabs" role="group" aria-label="Filter by role"></div>
      <label><span class="sr">Find a person by name</span><input id="team-q" type="search" placeholder="Find a name" autocomplete="off"></label>
      <div id="who"></div>
      <p class="foot"><span id="team-count" role="status"></span><a class="more" href="/team">Team page</a></p>
    </div>
    <div id="faces" role="group" aria-label="Team members. Use the arrow keys to move between people."></div>
  </div>
</section>` : ""}

<section class="band peach" id="join">
  <div class="wrap split mid">
    <div>
      <h2 class="rv">Join the AILO research network.</h2>
      <p class="intro rv">Students, researchers, lecturers and alumni can register as AILO members. Once our team verifies you, your digital member card arrives by email.</p>
      <ol class="steps rv">
        <li><h3>Register online</h3><p>Your details, affiliation and proof document.</p></li>
        <li><h3>We verify you</h3><p>An admin or staff member reviews your request.</p></li>
        <li><h3>Get your card</h3><p>A digital member card with a QR you can verify.</p></li>
      </ol>
      <a class="btn big dark" href="/join">Register as member</a>
    </div>
    <div class="try rv">
      <div class="scene" id="scene"><div class="card" id="card">
        <div class="c-top"><img src="/logo-square.png" alt=""><p><b>CoE AILO</b>Telkom University</p><em>Member</em></div>
        <div class="c-mid"><svg viewBox="4 0 72 96" aria-hidden="true"><rect width="80" height="96" rx="8"/><circle cx="40" cy="38" r="16"/><path d="M10 96c0-22 13-34 30-34s30 12 30 34Z"/></svg>
          <p><b id="c-name">Nama Kamu</b><span id="c-role">Peneliti Mahasiswa · S2</span></p></div>
        <div class="c-bot"><p>Member ID<b>AILO-2026-0001</b></p><img src="/member-card-qr-sample.svg" alt=""></div>
      </div></div>
      <form id="card-form">
        <label for="f-name">Try your name</label>
        <input id="f-name" maxlength="32" placeholder="Nama Kamu" autocomplete="off">
        <label for="f-role">Member type</label>
        <select id="f-role"><option value="Peneliti Mahasiswa · S1">Mahasiswa S1</option><option selected value="Peneliti Mahasiswa · S2">Mahasiswa S2</option><option value="Peneliti Mahasiswa · S3">Mahasiswa S3</option><option>Peneliti</option><option>Dosen</option><option>Peneliti Alumni</option></select>
        <p>Sample card. Nothing you type here is sent.</p>
      </form>
    </div>
  </div>
</section>

${d.has.services ? `<section class="band orange" id="services">
  <div class="wrap offers">
    <div class="rv">
      <h2>What AILO offers</h2>
      <p class="intro">Services for partners, students and the public, backed by AILO's research and labs.</p>
      <div class="acts"><a class="btn big dark" href="/services">Explore services</a></div>
    </div>
    <canvas id="offer-art" aria-hidden="true"></canvas>
    <div class="rv"><ul class="offer" id="offer"></ul>
    <div class="offer-p" id="offer-pager" hidden><button type="button" aria-label="Previous services"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.500 6-6 6 6 6"/></svg></button><span aria-live="polite"></span><button type="button" aria-label="More services"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9.500 6 6 6-6 6"/></svg></button></div></div>
  </div>
</section>` : ""}

${d.has.books ? `<section class="band" id="books">
  <div class="wrap">
    <div class="b-head"><h2>Books by the AILO team</h2><a class="more" href="/books">All books</a></div>
    <div class="shelf" id="shelf"></div>
  </div>
</section>` : ""}`;

/** Chatbot, mobile menu, search and roadmap, which sit outside the page flow. */
export const homeOverlays = (d: HomeView, nav: string) => `${d.has.chat ? `<button id="fab" type="button" aria-label="Open AILO chatbot" aria-expanded="false" aria-controls="chat-float"><span class="bot"></span></button>
<div class="chat float" id="chat-float" role="dialog" aria-label="AILO chatbot" hidden></div>` : ""}
<dialog id="menu" aria-label="Menu">
  <button class="icon" type="button" data-close aria-label="Close menu"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  <nav aria-label="Mobile">${nav}</nav>
  <div class="acts"><a class="btn big" href="/contact">Contact us</a><a class="btn big ghost" href="#join">Join AILO</a></div>
</dialog>
<dialog id="search" aria-label="Search">
  <div class="s-bar">
    <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
    <input id="q" type="search" placeholder="Search people, projects, news, labs" aria-label="Search people, projects, news, labs" autocomplete="off">
    <button class="icon" type="button" data-close aria-label="Close search"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  </div>
  <p class="sr" id="s-count" role="status"></p>
  <ul id="results"></ul>
</dialog>
${d.roadmap ? `<dialog id="roadmap" aria-label="Roadmap CoE AILO">
  <button class="icon" type="button" data-close aria-label="Close image"><svg viewBox="0 0 24 24"><path d="m6 6 12 12M18 6 6 18"/></svg></button>
  <div class="scroll"><img alt="CoE AILO SAFE AI Roadmap" loading="lazy" src="${esc(d.roadmap)}"></div>
</dialog>` : ""}`;
