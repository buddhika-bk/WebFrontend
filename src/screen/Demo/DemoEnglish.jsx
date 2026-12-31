import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import './DemoEnglish.css';

/* Sample content. Change the words here; the page below only draws them.
   In `line`, a part written as [text] is the part the highlighter marks. */
const GRADES = [
  { n: 6, ink: '#ffe14a', topic: 'Past simple', line: [['The rain stopped.'], ' We went outside.'], note: 'Two short, correct sentences. A strong start.', grammar: 'Present and past simple, plurals, a, an and the', writing: 'Short paragraphs about family, home and school', speaking: 'Introducing yourself and asking simple questions' },
  { n: 7, ink: '#ffb765', topic: 'Joining words', line: ['The rain stopped, ', ['so'], ' we went outside.'], note: 'One small word joins two ideas.', grammar: 'Joining words, comparing things, going to and will', writing: 'Messages, notes and picture descriptions', speaking: 'Describing people and places' },
  { n: 8, ink: '#ff9fc6', topic: 'Time clauses', line: [['When the rain stopped,'], ' we ran outside to play cricket.'], note: 'Now the reader knows when, and why you ran.', grammar: 'Past continuous, clauses with when, while and because', writing: 'Friendly letters and short stories', speaking: 'Telling a story from start to end' },
  { n: 9, ink: '#cdb0ff', topic: 'Past perfect continuous', line: ['We ', ['had been waiting'], ' for an hour when the rain finally stopped.'], note: 'The tense shows what came first.', grammar: 'Past perfect, passive voice, relative clauses', writing: 'Formal letters, emails and notices', speaking: 'Giving an opinion with a reason' },
  { n: 10, ink: '#86d8ff', topic: 'Third conditional', line: [['If the rain had not stopped,'], ' the match would have been cancelled.'], note: 'You can now write about what never happened.', grammar: 'Conditionals, reported speech, modal verbs', writing: 'Essays, articles and dialogues', speaking: 'Group discussions and short speeches' },
  { n: 11, ink: '#8fe8a8', topic: 'Complex sentences', line: ['Although the rain had stopped, the captain, ', ['who had been watching the sky,'], ' refused to start the match.'], note: 'Three ideas, one clear sentence. Exam ready.', grammar: 'All tenses revised, complex sentences, punctuation', writing: 'O/L past papers and essays with a time limit', speaking: 'Presenting a topic without reading notes' },
];

/* `at` is the wrong word. `tag` and `more` go into the grammar notes when it is found. */
const MISTAKES = [
  { words: ['She', 'don’t', 'like', 'early', 'mornings.'], at: 1, fix: 'doesn’t', hint: 'She is one person. Does every word agree with her?', why: 'He, she and it take doesn’t.', tag: 'doesn’t', more: 'My brother doesn’t play chess.' },
  { words: ['My', 'father', 'is', 'a', 'engineer.'], at: 3, fix: 'an', hint: 'Say it out loud. What sound does engineer start with?', why: 'Engineer starts with a vowel sound, so we use an.', tag: 'an', more: 'An hour, an umbrella, but a university.' },
  { words: ['He', 'has', 'went', 'home', 'already.'], at: 2, fix: 'gone', hint: 'Go, went, and what comes third?', why: 'After has, use the third form: go, went, gone.', tag: 'has gone', more: 'They have gone to Kandy.' },
  { words: ['There', 'is', 'many', 'books', 'here.'], at: 1, fix: 'are', hint: 'Is it one book, or more than one?', why: 'Many books is plural, so the verb is are.', tag: 'there are', more: 'There are eleven players.' },
  { words: ['We', 'discussed', 'about', 'the', 'exam.'], at: 2, fix: '', hint: 'One word here is not needed at all.', why: 'We discuss something. It never needs about.', tag: 'discuss', more: 'Let’s discuss the plan.' },
];

const LESSON = [
  { name: 'Read', min: 15, text: 'A short text together, out loud. New words go in the vocabulary book.' },
  { name: 'Learn', min: 25, text: 'One grammar point, taken from the text we just read.' },
  { name: 'Write', min: 30, text: 'Each student uses the new point in their own writing.' },
  { name: 'Speak', min: 20, text: 'Pairs and small groups, so quiet students talk too.' },
];

/* One word for each grade. ___ is where the word goes. */
const SPELL = [
  { word: 'because', clue: 'I was late ___ the bus broke down.', tip: 'Big Elephants Can Always Understand Small Elephants.' },
  { word: 'beautiful', clue: 'Sigiriya is a ___ place to visit.', tip: 'Learn the start as four letters: b, e, a, u.' },
  { word: 'neighbour', clue: 'Our ___ lives in the next house.', tip: 'You write gh, but you never say it.' },
  { word: 'necessary', clue: 'A dictionary is ___ for this lesson.', tip: 'A shirt has one collar and two sleeves: one c, two s.' },
  { word: 'environment', clue: 'Planting trees protects the ___.', tip: 'There is iron in the middle: env-iron-ment.' },
  { word: 'pronunciation', clue: 'Copy your teacher’s ___.', tip: 'We say pronounce, but we write pronunciation.' },
];

const TIMES = [[6, 'Monday', '4.00 – 5.30 pm', 'Classroom'], [7, 'Tuesday', '4.00 – 5.30 pm', 'Classroom'], [8, 'Wednesday', '4.00 – 5.30 pm', 'Classroom'], [9, 'Thursday', '4.00 – 5.30 pm', 'Classroom or online'], [10, 'Friday', '4.30 – 6.00 pm', 'Classroom or online'], [11, 'Saturday', '8.30 – 10.00 am', 'Classroom or online']];

const ASKED = [
  ['My child finds English hard. Can they still join?', 'Yes. The first lesson starts with a short reading and writing task, so work begins at the right level.'],
  ['Are the lessons only in English?', 'Mostly. A hard grammar point is explained in Sinhala first when that helps, then practised in English.'],
  ['What should students bring?', 'A single-ruled exercise book, a pen, and the school textbook.'],
];

const LINKS = [['grades', 'Grades'], ['mark', 'Try it'], ['teacher', 'Lessons'], ['times', 'Timetable']];
const ink = (n) => ({ '--hl': GRADES[n - 6].ink });
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const jump = (id) => document.getElementById(id)?.scrollIntoView({ behavior: calm() ? 'auto' : 'smooth' });
const go = (e) => { e.preventDefault(); e.currentTarget.closest('details')?.removeAttribute('open'); jump(e.currentTarget.getAttribute('href').slice(1)); };

/* An open book that is also a speech bubble. The same drawing is in /images/demo/english-teacher-logo.svg */
function Logo() {
  return (
    <span className="et-logo">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <path className="et-book" d="M24 11C18 6.500 10 6 4 7.500V34c6-1.500 13-1 17 1.500L24 43l3-7.500c4-2.500 11-3 17-1.500V7.500C38 6 30 6.500 24 11Z" />
        <path className="et-spine" d="M24 11v24" /><path className="et-line" d="M9.500 15c3.500-.500 6.500 0 9.500 1.500M9.500 22c3.500-.500 6.500 0 9.500 1.500" /><path className="et-line is-hl" d="M29 16.500c3-1.500 6-2 9.500-1.500M29 23.500c3-1.500 6-2 9.500-1.500" />
      </svg>
      <span><b>THE</b> English Teacher</span>
    </span>
  );
}

function Hero() {
  const [n, setN] = useState(8);
  return (
    <section className="et-hero" id="top">
      <div className="et-wrap et-hero-in">
        <div className="et-say">
          <h1>Better English, one sentence at a time.</h1>
          <p>Reading, writing, grammar and speaking for students from Grade 6 to Grade 11.</p>
          <div className="et-acts"><a className="et-btn" href="#join" onClick={go}>Ask for a place</a><a className="et-btn is-line" href="#times" onClick={go}>See class times</a></div>
        </div>
        <div className="et-show">
          <div className="et-sheet" style={ink(n)}>
            <p className="et-sheet-top"><b>Grade {n}</b><span>{GRADES[n - 6].topic}</span></p>
            {/* every grade is laid out in the same place, so the page keeps its height when the grade changes */}
            <div className="et-stack" aria-live="polite">
              {GRADES.map((g) => (
                <div key={g.n} className={g.n === n ? 'is-on' : ''}>
                  <p className="et-sentence">{g.line.map((t, i) => (Array.isArray(t) ? <mark key={i}>{t[0]}</mark> : t))}</p>
                  <p className="et-hand">{g.note}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="et-pens" role="group" aria-label="Choose a grade to see the sentence grow">
            {GRADES.map((g) => (
              <button key={g.n} type="button" style={ink(g.n)} aria-pressed={g.n === n} aria-label={`Grade ${g.n}`} onClick={() => setN(g.n)}>
                <svg viewBox="0 0 60 190" aria-hidden="true">
                  <path d="M21 30V15L39 5v25Z" fill="var(--hl)" /><path d="M17 30h26l7 26H10Z" fill="#fff" /><path d="M6 56h48v140H6Z" fill="var(--hl)" /><path d="M6 56h48v9H6Z" fill="#16205c" /><path d="M13 71h6v125h-6Z" fill="#fff" opacity=".55" />
                </svg>
                <span>{g.n}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* The logo book as a character. Its feet stand on 0,0. */
function Pal({ cap, pen }) {
  return (
    <g className="et-pal">
      <path className="et-limb" d="M-11-24v21h-7M11-24v21h7M-32-48l-10 14M32-48l10-14" />
      <path className="et-body" d="M0-80C-12-90-24-90-36-87v55c12-3 24-2 36 5 12-7 24-8 36-5v-55C24-90 12-90 0-80Z" />
      <circle className="et-lens" cx="-14" cy="-62" r="10" /><circle className="et-lens" cx="14" cy="-62" r="10" />
      <path className="et-lens" d="M-4-62h8M-9-42q9 8 18 0" /><g className="et-eyes"><circle cx="-12" cy="-62" r="3.500" /><circle cx="16" cy="-62" r="3.500" /></g>
      {pen && <path d="M42-62 53-94" stroke="#d3263a" strokeWidth="8" strokeLinecap="round" />}
      {cap && <path d="M0-114 34-101 0-88-34-101ZM28-100v18" fill="#ffdf3d" stroke="#ffdf3d" strokeWidth="3" strokeLinejoin="round" />}
    </g>
  );
}

/* A page of homework to mark. `found` and `helped` hold line numbers, `now` is the last thing that happened. */
function MarkIt() {
  const [found, setFound] = useState([]); const [helped, setHelped] = useState([]); const [now, setNow] = useState({});
  const all = found.length === MISTAKES.length; const m = MISTAKES[now.line];
  const help = (line) => setHelped((h) => (h.includes(line) ? h : [...h, line]));
  const tap = (line, word) => {
    const hit = word === MISTAKES[line].at; setNow({ line, word, hit });
    if (hit) setFound([...found, line]); else help(line);
  };
  const hint = () => { const line = MISTAKES.findIndex((_, i) => !found.includes(i)); help(line); setNow({ line, hint: true }); };
  const again = () => { setFound([]); setHelped([]); setNow({}); };
  const talk = !m ? 'Can you find all five mistakes? I will write the corrections.' : now.hint ? `Line ${now.line + 1}. ${m.hint}` : now.hit ? m.why : `“${m.words[now.word].replace('.', '')}” is correct. Look at line ${now.line + 1} again.`;
  return (
    <section className="et-mark" id="mark">
      <div className="et-wrap">
        <h2>You be the teacher</h2>
        <p className="et-lead">Every line has one mistake. Tap the wrong word to correct it.</p>
        <div className="et-copy">
          <div className="et-page">
            <p className="et-page-top"><b>Kasun’s homework</b><span className="et-hand"><i className="et-sr">Marked: </i>{found.length}/{MISTAKES.length}<svg viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M62 6C30 0 4 12 5 32s34 25 58 20 36-22 28-34S58 4 38 9" /></svg></span></p>
            <ol>
              {MISTAKES.map((x, line) => {
                const done = found.includes(line);
                return (
                  <li key={line} className={done ? 'is-done' : now.hint && now.line === line ? 'is-hint' : ''}>
                    <svg viewBox="0 0 30 30" aria-hidden="true">{done && <path pathLength="1" d="M4 17l7 8L26 4" />}</svg>
                    <p>
                      {x.words.map((w, i) => (
                        <button key={i} type="button" disabled={done} className={done && i === x.at ? 'is-wrong' : now.line === line && now.word === i && !now.hit ? 'is-fine' : ''} onClick={() => tap(line, i)}>
                          {w}{done && i === x.at && x.fix && <i>{x.fix}</i>}
                        </button>
                      ))}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="et-talk">
            <svg viewBox="-46 -118 106 122" aria-hidden="true"><Pal pen cap={all} /></svg>
            <div>
              <p role="status">{talk}{all && ` All marked! You found ${MISTAKES.length - helped.length} of ${MISTAKES.length} without help.`}</p>
              <span>
                {all ? <button type="button" className="et-btn is-blue is-small" onClick={again}>Start again</button> : <button type="button" className="et-btn is-blue is-small" onClick={hint}>Give me a hint</button>}
                {now.hit && 'speechSynthesis' in window && <button type="button" className="et-btn is-pale is-small" onClick={() => say(m.words.map((w, i) => (i === m.at ? m.fix : w)).join(' '))}>Hear it</button>}
              </span>
            </div>
          </div>
          <div className="et-notes">
            <h3>Your grammar notes</h3>
            <ul>{MISTAKES.map((x, i) => <li key={i} style={ink(i + 6)}>{found.includes(i) ? <><mark>{x.tag}</mark><span>{x.more}</span></> : <span className="is-empty">Mark line {i + 1} to get this note</span>}</li>)}</ul>
          </div>
        </div>
      </div>
    </section>
  );
}

const deal = (word) => [...word].map((c) => ({ c, r: Math.random(), used: false })).sort((a, b) => a.r - b.r);
const say = (word) => { const u = new SpeechSynthesisUtterance(word); u.lang = 'en-GB'; u.rate = .85; window.speechSynthesis.cancel(); window.speechSynthesis.speak(u); };

/* Spell a word, climb a step. The logo book is the player. */
function Spell() {
  const [at, setAt] = useState(0); const [tiles, setTiles] = useState(() => deal(SPELL[0].word)); const [bad, setBad] = useState(null); const [slips, setSlips] = useState(0);
  const board = useRef(null); const slots = useRef(null);
  const { word, clue, tip } = SPELL[at];
  const got = tiles.filter((t) => t.used).length; const full = got === word.length; const end = full && at === SPELL.length - 1;
  const up = at + (full ? 1 : 0); const [before, after] = clue.split('___');
  const tap = (i) => {
    if (full || i < 0 || tiles[i].used) return;
    if (tiles[i].c === word[got]) { setBad(null); setTiles(tiles.map((t, k) => (k === i ? { ...t, used: true } : t))); return; }
    setBad(i); setSlips(slips + 1);
    if (!calm()) slots.current.animate([0, -7, 7, -4, 4, 0].map((x) => ({ transform: `translateX(${x}px)` })), 300);
  };
  const type = (e) => {
    if (full || e.ctrlKey || e.metaKey || e.altKey || !/^[a-z]$/i.test(e.key)) return;
    tap(tiles.findIndex((t) => !t.used && t.c === e.key.toLowerCase()));
  };
  const next = () => { const n = end ? 0 : at + 1; setAt(n); setTiles(deal(SPELL[n].word)); setBad(null); if (end) setSlips(0); board.current.focus({ preventScroll: true }); };
  return (
    <section className="et-spell" id="spell">
      <div className="et-wrap et-two">
        <div ref={board} tabIndex={-1} onKeyDown={type} role="group" aria-label="Spelling game" style={ink(at + 6)}>
          <h2>Spell your way to Grade 11</h2>
          <p className="et-lead">Tap the letters in order. Each word moves the book up a step.</p>
          <p className="et-clue">{before}{full ? <mark>{word}</mark> : <span className="et-gap"><i className="et-sr">missing word</i></span>}{after}</p>
          <div className="et-slots" ref={slots} style={{ '--n': word.length }} aria-hidden="true">{[...word].map((c, i) => <span key={`${at}${i}`} className={i < got ? 'is-in' : ''}>{i < got && c}</span>)}</div>
          {full ? <div className="et-told">{end && <p className="et-top">You reached the top{slips ? ` with ${slips} wrong ${slips === 1 ? 'letter' : 'letters'}.` : ' without one wrong letter.'}</p>}<p className="et-hand">{tip}</p></div> : (
            <div className="et-tiles">
              {tiles.map((t, i) => <button key={`${at}${i}`} type="button" aria-label={t.used ? `${t.c}, used` : t.c} aria-disabled={t.used} className={bad === i ? 'is-bad' : ''} onClick={() => tap(i)}>{t.c}</button>)}
            </div>
          )}
          <div className="et-under">
            <p role="status">{full ? <>Correct<span className="et-sr">. {tip}</span></> : bad !== null ? `Not ${tiles[bad].c} yet. Try another letter.` : `Grade ${at + 6} word, ${got} of ${word.length} letters`}</p>
            <span>
              {'speechSynthesis' in window && <button type="button" className="et-btn is-line" onClick={() => say(word)}>Hear the word</button>}
              {full && <button type="button" className="et-btn" ref={(b) => b?.focus({ preventScroll: true })} onClick={next}>{end ? 'Play again' : 'Next word'}</button>}
            </span>
          </div>
        </div>
        <svg className="et-stairs" viewBox="-14 -34 580 420" role="img" aria-label={up ? `The book is on the Grade ${up + 5} step` : 'The book is at the bottom of the stairs'}>
          {GRADES.map((g, i) => (
            <g key={g.n} className={i < up ? 'is-lit' : ''} style={ink(g.n)}>
              <rect x={70 + i * 80} y={334 - i * 46} width="76" height={46 + i * 46} rx="8" />
              <text x={108 + i * 80} y={367 - i * 46} textAnchor="middle">{g.n}</text>
            </g>
          ))}
          <g className="et-go-x" style={{ transform: `translateX(${28 + up * 80}px)` }}><g className="et-go-y" style={{ transform: `translateY(${380 - up * 46}px)` }}>
            <Pal cap={end} />
          </g></g>
          {end && <g className="et-bits">{GRADES.concat(GRADES).slice(0, 10).map((g, i) => <rect key={i} x={i * 44} y={i % 3 * 26 - 20} width="26" height="9" rx="2" style={{ fill: g.ink, '--r': `${i * 47}deg`, animationDelay: `${i % 4 * 70}ms` }} />)}</g>}
        </svg>
      </div>
    </section>
  );
}

/* Six books, Grade 6 at the bottom: each year stands on the one before it. */
function Books() {
  const x = [0, 18, 6, 30, 14, 36]; const w = [380, 350, 362, 318, 336, 290];
  return (
    <svg className="et-books" viewBox="0 0 420 400" role="img" aria-label="Six books in a pile, from Grade 6 at the bottom to Grade 11 at the top">
      <path d="M0 384h420" stroke="#16205c" strokeWidth="4" strokeLinecap="round" />
      {GRADES.map((g, i) => (
        <g key={g.n} transform={`translate(${20 + x[i]} ${334 - i * 50})`}>
          <rect width={w[i]} height="48" rx="6" fill={g.ink} /><path d={`M${w[i] - 74} 7h74v34h-74a17 17 0 0 1 0-34Z`} fill="#fff" /><path d={`M${w[i] - 70} 16h70M${w[i] - 74} 24h74M${w[i] - 70} 32h70`} stroke="#cfd9f7" strokeWidth="2" /><path d="M16 0v48M24 0v48" stroke="#16205c" strokeWidth="2.500" />
          <text x="44" y="31" fill="#16205c" fontSize="19" fontWeight="600">Grade {g.n}</text>
        </g>
      ))}
      <g fill="none" stroke="#16205c" strokeWidth="6" strokeLinecap="round"><circle cx="164" cy="54" r="25" fill="#fff" fillOpacity=".7" /><circle cx="232" cy="54" r="25" fill="#fff" fillOpacity=".7" /><path d="M189 50q9-9 18 0M139 48l-14-8M257 48l14-8" /></g>
    </svg>
  );
}

function Join({ grade, setGrade }) {
  const [sent, setSent] = useState(false);
  return (
    <section className="et-join" id="join">
      <div className="et-wrap et-two">
        <div>
          <h2>Ask for a place</h2>
          <p className="et-lead">Tell me the grade and a phone number, and I will call you back.</p>
          <div className="et-asked">{ASKED.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
        {/* shortcut: demo form, sends and keeps nothing. Connect it to the backend when this becomes the real site. */}
        <form className="et-form" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
          {sent ? (
            <div role="status"><h3>This is where the request goes out</h3><p>This page is a demo, so nothing was sent or saved. On the real website, the teacher gets the details straight away.</p><button type="button" className="et-btn is-blue" onClick={() => setSent(false)}>Back to the form</button></div>
          ) : <>
            <label>Student’s name<input required maxLength={80} autoComplete="off" /></label>
            <label>Grade<select value={grade} onChange={(e) => setGrade(Number(e.target.value))}>{GRADES.map((g) => <option key={g.n} value={g.n}>Grade {g.n}</option>)}</select></label>
            <label>Parent’s phone number<input required type="tel" inputMode="tel" pattern="[0-9+ ]{9,16}" title="A phone number, for example 077 000 0000" placeholder="077 000 0000" autoComplete="off" /></label>
            <button className="et-btn is-blue">Ask for a place</button>
          </>}
        </form>
      </div>
    </section>
  );
}

export default function DemoEnglish() {
  const [grade, setGrade] = useState(6);
  useEffect(() => {
    const title = document.title; document.title = 'THE English Teacher | English classes, Grade 6 to 11 | WebPoint.lk demo';
    const pad = document.body.style.paddingTop; document.body.style.paddingTop = '0'; // the main site leaves room for its own header
    const id = 'et-font'; if (!document.getElementById(id)) {
      const l = document.createElement('link'); l.id = id; l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Lexend:wght@400..700&family=Playwrite+GB+S:wght@400&display=swap'; document.head.append(l);
    }
    return () => { document.title = title; document.body.style.paddingTop = pad; };
  }, []);
  const links = LINKS.map(([id, t]) => <a key={id} href={`#${id}`} onClick={go}>{t}</a>);
  return (
    <div className="et">
      <header className="et-nav">
        <div className="et-wrap">
          <a href="#top" onClick={go} aria-label="THE English Teacher, top of page"><Logo /></a>
          <nav aria-label="Page">{links}<a className="et-btn is-small" href="#join" onClick={go}>Ask for a place</a></nav>
          <details className="et-menu"><summary>Menu</summary><div>{links}<a href="#join" onClick={go}>Ask for a place</a></div></details>
        </div>
      </header>
      <main>
        <Hero />

        <section className="et-grades" id="grades">
          <div className="et-wrap">
            <h2>What we learn in each grade</h2>
            <p className="et-lead">Lessons follow the school year, and each grade builds on the last one.</p>
            <div className="et-rows">
              <div className="et-row is-head" aria-hidden="true"><span>Grade</span><span>Grammar</span><span>Writing</span><span>Speaking</span></div>
              {GRADES.map((g) => (
                <article className="et-row" key={g.n} style={ink(g.n)}>
                  <h3><span className="et-sr">Grade </span><b>{g.n}</b></h3>
                  {['grammar', 'writing', 'speaking'].map((k) => <p key={k}><small>{k[0].toUpperCase() + k.slice(1)}</small>{g[k]}</p>)}
                </article>
              ))}
            </div>
          </div>
        </section>

        <MarkIt />

        <section className="et-teacher" id="teacher">
          <div className="et-wrap et-two">
            <Books />
            <div>
              <h2>I read every line my students write</h2>
              <p>Nobody learns to write by filling in blanks. In my class, students write in every lesson, and I mark the work by hand and give it back the next week.</p>
              <p>Classes stay small enough for everyone to speak. Parents get a short note each term about what is going well and what needs practice.</p>
            </div>
          </div>
          <div className="et-wrap et-lesson">
            <h3>How 90 minutes are used</h3>
            <ol>{LESSON.map((l) => <li key={l.name} style={{ '--min': l.min }}><b>{l.name}<span>{l.min} min</span></b><p>{l.text}</p></li>)}</ol>
          </div>
        </section>

        <Spell />

        <section className="et-times" id="times">
          <div className="et-wrap">
            <h2>Class times</h2>
            <p className="et-lead">One class a week for each grade.</p>
            <ul>{TIMES.map(([n, day, time, place]) => (
              <li key={n} style={ink(n)}><b>Grade {n}</b><span>{day}</span><span>{time}</span><span>{place}</span><button type="button" aria-label={`Ask for a place in Grade ${n}`} onClick={() => { setGrade(n); jump('join'); }}>Ask for a place</button></li>
            ))}</ul>
          </div>
        </section>

        <Join grade={grade} setGrade={setGrade} />
      </main>
      <footer className="et-end">
        <div className="et-wrap">
          <Logo />
          <p>This is a design demo by <Link to="/webservice">WebPoint.lk</Link>. The class times, lesson plan and teacher’s words are samples.</p>
        </div>
      </footer>
    </div>
  );
}
