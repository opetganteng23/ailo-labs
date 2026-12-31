/**
 * Markup of the public pages, as designed. The scripts in public/site/js fill the empty
 * containers from the data each page passes along, so ids and classes here must stay in step with them.
 */

import { esc } from "./esc";
import type { Office } from "./data";

export type Contact = { email: string; phone: string; tel: string; wa: string; hours: string; offices: Office[]; social: [string, string][] };

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(q)}`;

export const projectsHtml = `<section class="pj" id="pj"><div class="in">
  <div class="pj-head"><h1>From research to production.</h1><p>Applied builds carrying AILO’s research into deployable systems.</p></div>
  <div class="pj-side"><div class="pj-tool" id="pj-tool"></div><ol class="pj-list" id="list" lang="id"></ol><div class="pj-pager" id="pj-pager" hidden></div></div>
  <div class="pj-view"><div class="pj-stage" id="stage"></div><div class="pj-facts" id="facts" lang="id"></div></div>
</div></section>`;

export const projectHtml = `<div id="project" lang="id"></div>`;

export const researchHtml = `<section class="half first" id="r1"><div class="wrap">
  <div><h1>Research areas</h1><p>Applied research tracks pursued by AILO, each pairing theory with a deployable system.</p><div class="pick3" id="pick" role="group" aria-label="Research area"></div></div>
  <canvas id="cloud" aria-hidden="true"></canvas>
</div></section>
<section class="half" id="r2" lang="id" aria-live="polite"><div class="wrap"></div></section>
<section class="half" id="r3" lang="id"><div class="wrap"></div></section>
<section class="half" id="r4" lang="id"><div class="wrap"><h2>Arah roadmap</h2><table class="map" id="map"></table></div></section>`;

export const newsHtml = `<section class="nhero"><div class="wrap"><div><h1>Latest from the lab.</h1><p>Research updates, publications, and lab announcements.</p><ul class="fresh" id="fresh" lang="id"></ul></div><div id="lead" lang="id"></div></div></section>
<section class="page nlist"><div class="wrap">
  <div class="nbar" id="nbar"><div class="chips" id="cats" role="group" aria-label="Filter by category"></div>
    <label><span class="sr">Year</span><select id="year"></select></label>
    <label><span class="sr">Search news</span><input type="search" id="nq" placeholder="Search news" autocomplete="off"></label></div>
  <ul class="grid4 rows9" id="grid" lang="id"></ul>
  <div class="none" id="none" hidden><p>No news matches these filters.</p><button type="button" class="btn dark" id="reset">Show all news</button></div>
  <div class="pager2"><p id="ncount" role="status"></p><button class="icon" type="button" id="prev" aria-label="Previous page"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="icon" type="button" id="next" aria-label="Next page"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
</div></section>`;

export const profileHtml = `<section class="pro">
  <div class="wrap">
    <div class="bio">
      <p class="org" id="role"></p>
      <h1 id="name"></h1>
      <p class="edu" id="edu" lang="id"></p>
      <ul class="tags" id="tags" aria-label="Minat riset"></ul>
      <div class="reach"><div class="acts" id="acts"><button class="btn ghost" type="button" popovertarget="share" id="share-btn">Share</button></div>
      <div id="share" popover>
        <button type="button" id="copy">Copy link</button>
        <a data-to="https://wa.me/?text=">WhatsApp</a><a data-to="https://twitter.com/intent/tweet?url=">X</a><a data-to="https://t.me/share/url?url=">Telegram</a>
      </div>
      <p class="ids" id="ids"></p></div>
    </div>
    <div>
      <div class="orbit" id="orbit"></div>
      <p class="cap" id="cap" lang="id"></p>
    </div>
  </div>
</section>
<div id="works" lang="id"><div id="below"></div></div>`;

export const servicesHtml = `<section class="half first" id="s1"><div class="wrap duo2">
  <div><h1>What AILO offers</h1><p>Services for partners, students and the public, backed by AILO's research and labs.</p><p class="ask" lang="id" id="ask">Apa yang Anda butuhkan?</p><div class="opts" id="goals" role="group" aria-labelledby="ask" lang="id"></div></div>
  <canvas id="s-art" aria-hidden="true"></canvas>
</div></section>
<section class="half" id="s2" aria-label="Selected service"><div class="wrap" id="s-one" aria-live="polite"></div></section>`;

export const serviceHtml = `<section class="half first" id="d1"><div class="wrap"></div></section>
<section class="half" id="d2"><div class="wrap"></div></section>
<section class="half" id="d3"><div class="wrap"></div></section>
<section class="half" id="d4"><div class="wrap"></div></section>`;

export const booksHtml = `<section class="half first" id="k1"><div class="wrap duo2">
  <div><h1>Books by the AILO team</h1><p>Pick one from the shelf to see what is inside.</p>
    <div id="k-tools" hidden><label><span class="sr">Search books</span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input type="search" id="k-q" placeholder="Search a title or an author" autocomplete="off"></label></div></div>
  <canvas id="k-art" aria-hidden="true"></canvas>
</div></section>
<section class="half" id="k2" aria-label="Bookshelf"><div class="wrap shelf" id="shelf"></div></section>`;

export const joinHtml = `<section class="half first" id="j1"><div class="wrap duo2">
  <div><h1>Become an AILO member</h1><p>Takes about five minutes. Our team reviews every request before a member card is issued.</p>
  <ul class="perks"><li>A digital member card, verifiable by QR</li><li>An optional profile on the AILO team page</li><li>Priority booking for AILO labs and devices</li></ul></div>
  <div class="scene" id="scene"><div class="card" id="mcard">
    <div class="c-top"><img src="/logo-square.png" alt=""><p><b>CoE AILO</b>Telkom University</p><em>Member</em></div>
    <div class="c-mid"><svg viewBox="4 0 72 96" aria-hidden="true"><rect width="80" height="96" rx="8"/><circle cx="40" cy="38" r="16"/><path d="M10 96c0-22 13-34 30-34s30 12 30 34Z"/></svg><p><b id="c-name">Nama Kamu</b><span id="c-role">Peneliti Mahasiswa · S1</span><small id="c-aff">Telkom University</small></p></div>
    <div class="c-bot"><p>Member ID<b>AILO-2026-0001</b></p><img src="/member-card-qr-sample.svg" alt=""></div>
  </div></div>
</div></section>
<section class="half" id="j2" aria-label="Registration"><div class="wrap reg"><ol class="track" id="track" aria-label="Registration steps"><li>Account</li><li>Affiliation</li><li>Interests &amp; proof</li><li>Review</li></ol><form id="reg" novalidate></form></div></section>`;

export const teamHtml = `<section class="top">
  <div class="wrap">
    <div>
      <h1>People behind AILO.</h1>
      <p>Faculty, researchers, and students across our research tracks, with publication data pulled from Scopus.</p>
    </div>
    <div class="fields" id="fields" role="group" aria-label="Filter by research interest"></div>
  </div>
</section>
<section id="people" aria-label="Team members">
  <div class="filter"><div class="wrap">
    <div class="chips" id="groups" role="group" aria-label="Filter by role"></div>
    <label><span class="sr">Research interest</span><select id="interest"></select></label>
    <label><span class="sr">Find a name</span><input type="search" id="q" placeholder="Find a name" autocomplete="off"></label>
    <div class="slide"><button class="icon" type="button" id="wprev" aria-label="Previous people"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><button class="icon" type="button" id="wnext" aria-label="Next people"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div>
  </div></div>
  <div class="wrap">
    <p class="sr" id="count" role="status"></p>
    <div class="wall" id="wall"></div>
    <div class="none" id="none" hidden><p>No one matches these filters.</p><button type="button" class="btn dark" id="reset">Show everyone</button></div>
  </div>
</section>`;

export const labsHtml = `<section class="half first" id="l1"><div class="wrap duo2">
  <div><h1>Labs &amp; equipment</h1><p>Pick a lab, a day and the hours you need. The lab admin reviews every request and replies by email.</p><div class="campus" id="campus" role="group" aria-label="Lab"></div></div>
  <canvas id="campus-art" role="img"></canvas>
</div></section>
<section class="half" id="l2" aria-label="Book a lab"><div class="wrap book">
  <div class="slot" id="slot"><div class="cals"><div class="cal-h"><button class="icon" type="button" id="mprev" aria-label="Previous month"><svg viewBox="0 0 24 24"><path d="m15 5-7 7 7 7"/></svg></button><span id="month" role="status"></span><button class="icon" type="button" id="mnext" aria-label="Next month"><svg viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg></button></div><div class="cal" id="cal"></div></div>
  <div class="hours"><h2 id="day">Pick a day first</h2><p id="hint" role="status"></p><div class="hrs" id="hrs" role="group" aria-label="Hours"></div>
    <ul class="key"><li style="--k:#b5dfe7">Weekday</li><li style="--k:#fbcfac">Weekend</li><li style="--k:#f37121">Your pick</li><li style="--k:#efb1a7">Fully booked</li></ul></div></div>
  <form id="bk" novalidate hidden></form>
  <div class="pass"><h2 id="p-lab"></h2><select id="p-dev" aria-label="What to book" hidden></select><dl><dt>Date</dt><dd id="p-date"></dd><dt>Time</dt><dd id="p-time"></dd><dt>Duration</dt><dd id="p-dur"></dd></dl><p class="who" id="p-who"></p><p class="note2">Not confirmed until the lab admin approves it.</p><div class="gap"></div><button type="button" class="btn" id="send">Continue</button></div>
</div></section>
<section class="half" id="l3"><div class="wrap"><h2>From request to the lab door.</h2><ol class="four">
  <li><h3>Pick a slot</h3><p>Choose several hours for a longer session.</p></li>
  <li><h3>Enter your card number</h3><p>Booking is for AILO members, no account needed. <a href="/join" style="text-decoration:underline">Not a member yet?</a></p></li>
  <li><h3>Admin reviews it</h3><p>Every request is checked by the lab admin.</p></li>
  <li><h3>Scan your QR</h3><p>It arrives by email and only works during the time you booked.</p></li></ol></div></section>
<section class="half" id="l4"><div class="wrap"><ul class="sites" id="sites"></ul></div></section>`;

export const contactHtml = (c: Contact) => `<section class="half first" id="c1"><canvas id="signal" aria-hidden="true"></canvas><div class="wrap">
  <h1>Get in touch with AILO</h1><p>Questions about research, collaboration, labs or membership? Send us a message and the team will reply by email.</p>
  <div class="reach"><a href="mailto:${esc(c.email)}"><small>Email</small>${esc(c.email)}</a><a href="${esc(c.tel)}"><small>Phone</small>${esc(c.phone)}</a>${c.hours ? `<span><small>Office hours</small>${esc(c.hours)}</span>` : ""}</div>
</div></section>
<section class="half" id="c2"><div class="wrap duo2">
  <form id="mail" novalidate><h2>What is it about?</h2><div class="opts" id="topics" role="group" aria-label="Topic"></div>
    <div class="g3"><label class="fl w3" id="sub" hidden><input name="subject" maxlength="160" placeholder=" " required><span>Subject</span></label>
    <label class="fl"><input name="name" autocomplete="name" maxlength="120" placeholder=" " required><span>Your name</span></label><label class="fl"><input name="email" type="email" autocomplete="email" pattern="[^@\\s]+@[^@\\s]+\\.[^@\\s]+" placeholder=" " required><span>Your email</span></label>
    <label class="fl w3"><textarea name="message" rows="3" maxlength="5000" placeholder=" " required></textarea><span>Your message</span></label></div>
    <label class="sr" aria-hidden="true">Website<input name="website" tabindex="-1" autocomplete="off"></label><div class="ends"><button class="btn">Send message</button><p class="err" role="alert"></p></div></form>
  <ul class="offices">${c.offices.map((o) => `<li><h2>${esc(o.name)}</h2><address>${esc(o.address)}</address><a class="more" href="${mapUrl(o.address)}">Open in Maps</a></li>`).join("")}</ul>
</div></section>`;
