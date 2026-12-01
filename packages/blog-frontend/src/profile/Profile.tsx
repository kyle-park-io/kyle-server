import { type Component, type JSX } from 'solid-js';
// image
import Kyle from '@public/kyle/kyle-bg.webp';
import Linkedin from '@public/linkedin-icon.png';
import XIcon from '@public/x-icon.svg';
import MantleIcon from '@public/mantle-icon.png';
import KhuIcon from '@public/khu-icon.png';
import QuantIcon from '@public/quant-icon.svg';
// styles
import './Profile.css';

/**
 * Profile Page Component
 * New York Times inspired elegant profile/resume design
 * Clean typography with professional layout
 */
const Profile: Component = (): JSX.Element => {
  return (
    <div class="profile-page">
      <div class="profile-container">
        {/* Profile Header with Photo */}
        <header class="profile-header">
          <div class="profile-header__photo-wrapper">
            <img src={Kyle} alt="Kyle Park" class="profile-header__photo" />
          </div>
          <div class="profile-header__info">
            <h1 class="profile-header__name">Kyle Park</h1>
            <p class="profile-header__title">
              Blockchain · Quant · Software Engineer
            </p>
            <div class="profile-header__badges">
              <span class="profile-header__mbti">ENTJ</span>
              <a
                href="https://www.linkedin.com/in/kyle-park-io"
                target="_blank"
                rel="noopener noreferrer"
                class="profile-header__social-link"
              >
                <img
                  src={Linkedin}
                  alt="LinkedIn"
                  class="profile-header__social-icon"
                />
              </a>
              <a
                href="https://x.com/bcd_kyle"
                target="_blank"
                rel="noopener noreferrer"
                class="profile-header__social-link"
                title="X — @bcd_kyle"
              >
                <img src={XIcon} alt="X" class="profile-header__social-icon" />
              </a>
              <a
                href="https://kyle-quant.xyz/"
                target="_blank"
                rel="noopener noreferrer"
                class="profile-header__social-link"
                title="Quant Portfolio"
              >
                <img
                  src={QuantIcon}
                  alt="Quant Portfolio"
                  class="profile-header__social-icon"
                />
              </a>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <div class="profile-content">
          {/* Education Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Education</h2>
            <div class="profile-section__content">
              <div class="profile-item profile-item--education">
                <img
                  src={KhuIcon}
                  alt="Kyung Hee University"
                  class="profile-item__icon"
                />
                <div class="profile-item__info">
                  <h3 class="profile-item__title">Kyung Hee University</h3>
                  <p class="profile-item__subtitle">
                    Bachelor of Engineering in Mechanical Engineering
                  </p>
                  <p class="profile-item__subtitle">Mar 2014 — Aug 2022</p>
                </div>
              </div>
            </div>
          </section>

          {/* Experience Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Experience</h2>
            <div class="profile-section__content">
              <div class="profile-item profile-item--experience profile-item--devrel">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">Mantle</h3>
                  <span class="profile-item__period">Apr 2026 — Oct 2026</span>
                </div>
                <p class="profile-item__role">Developer Relations Engineer</p>
                <p class="profile-item__desc">
                  Korea developer relations at Mantle, the institutional
                  infrastructure connecting real-world assets to on-chain
                  capital markets. Led Korean builder onboarding for The Turing
                  Test Hackathon 2026, ran a mainnet payment workshop, and built
                  and shipped the Korea team's content operations pipeline.
                </p>
                <a href="/devrel" class="profile-item__link">
                  See the DevRel work →
                </a>
                <span class="profile-item__duration">7 months</span>
              </div>

              <div class="profile-item profile-item--experience profile-item--quant">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">Kronon Labs Co., Ltd.</h3>
                  <span class="profile-item__period">Apr 2025 — Nov 2025</span>
                </div>
                <p class="profile-item__role">
                  Trading System Backend Engineer
                </p>
                <p class="profile-item__desc">
                  In a cross-exchange arbitrage system built with the team,
                  owned the console backend for orders, balances, PnL, and delta
                  management across 8 exchanges plus Solana DEX. Built Solana
                  DEX on-chain trading bots.
                </p>
                <a href="/quant" class="profile-item__link">
                  See the quant work →
                </a>
                <span class="profile-item__duration">8 months</span>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">Orakle</h3>
                  <span class="profile-item__period">Mar 2025 — Present</span>
                </div>
                <p class="profile-item__role">
                  Vice President (8th Cohort, Mar 2026 — Present) · Team Leader,
                  ODA Team (7th Cohort, Sep 2025 — Feb 2026)
                </p>
                <p class="profile-item__desc">
                  KAIST-based blockchain research society. Wrote the 7th
                  cohort's five published DeFi research papers (CC BY 4.0),
                  covering a stablecoin depeg survey across CEX and on-chain
                  venues, Solana searcher/solver strategy design, and a
                  17-category DeFi ecosystem taxonomy. Built a Solana depeg
                  searcher in Go that sorts depegs by cause, arbitrages the
                  recoverable ones, and never trades a structural collapse.
                </p>
                <a
                  href="https://github.com/orakle-7th-sda/conference-pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-item__link"
                >
                  Read the papers →
                </a>
                <span class="profile-item__duration">Current</span>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">Medium Inc.</h3>
                  <span class="profile-item__period">Sep 2022 — Feb 2024</span>
                </div>
                <p class="profile-item__role">
                  Core Team · Backend Developer (2nd Year)
                </p>
                <p class="profile-item__desc">Blockchain Development</p>
                <span class="profile-item__duration">18 months</span>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">BF Labs Inc.</h3>
                  <span class="profile-item__period">Aug 2022 — Sep 2022</span>
                </div>
                <p class="profile-item__role">
                  Development Team · Backend Developer (1st Year)
                </p>
                <p class="profile-item__desc">
                  REST API server for a government-funded research project
                </p>
                <span class="profile-item__duration">2 months</span>
              </div>
            </div>
          </section>

          {/* Projects Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Projects</h2>
            <div class="profile-section__content">
              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">skills</h3>
                  <span class="profile-item__period">Since Sep 2026</span>
                </div>
                <p class="profile-item__role">
                  Agent skill marketplace and guardrail hooks for Claude Code
                  and Codex
                </p>
                <p class="profile-item__desc">
                  Repeated engineering decisions turned into skills, packaged as
                  seven domain plugins that each repository switches on as
                  needed. Trigger evals check that a skill fires when it should,
                  and PreToolUse guardrail hooks stop nested subagents, runaway
                  fan-out, and secret output before they run.
                </p>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">writing-guides</h3>
                  <span class="profile-item__period">Since Sep 2026</span>
                </div>
                <p class="profile-item__role">
                  Instructions for agent-written copy
                </p>
                <p class="profile-item__desc">
                  Guides for Korean copy, translation, talk scripts, and
                  documents, with each rule tagged by the feedback, published
                  post, or measurement behind it. A checker runs before every
                  commit, and one master file builds a talk's slides, script,
                  and PDF.
                </p>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">muster</h3>
                  <span class="profile-item__period">Sep 2026</span>
                </div>
                <p class="profile-item__role">
                  Local dashboard for scheduled jobs · React, Fastify
                </p>
                <p class="profile-item__desc">
                  Windows Task Scheduler, systemd timers, cron, and Codex and
                  Claude schedules on one screen, across Windows, WSL, macOS,
                  and Linux. Every change shows the exact command before it
                  runs.
                </p>
                <a
                  href="https://github.com/kyle-park-io/muster"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-item__link"
                >
                  View on GitHub →
                </a>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">kyle-dev-portal</h3>
                  <span class="profile-item__period">Nov 2026</span>
                </div>
                <p class="profile-item__role">
                  Personal developer portal · Rust, TypeScript
                </p>
                <p class="profile-item__desc">
                  Repos, services, and scheduled jobs from a laptop and a
                  desktop in one Backstage-format catalog, reachable only over a
                  Tailscale private network. Its token usage collector found
                  that, charged by the folder a session opened in, 81% of total
                  cost landed on daily, the non-repo folder where sessions open
                  each day; charged to the repo paths in the files and commands
                  each request used, split evenly when a request touched several
                  repos, daily's share fell to 1%, and its per-repo token totals
                  add up to the ccusage total for the same logs. Measured in
                  November 2026 on 31 days of laptop logs.
                </p>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">matching-ledger</h3>
                  <span class="profile-item__period">Nov 2026</span>
                </div>
                <p class="profile-item__role">
                  Exchange matching engine and settlement ledger · Rust
                </p>
                <p class="profile-item__desc">
                  For matching-engine consistency and crash recovery, a
                  single-writer engine matches orders on one thread in input-log
                  order, so every rerun yields the same fills. 320 replays of 10
                  synthetic order logs reached the same state every time,
                  truncating or corrupting a log tail at 2,000 positions still
                  recovered everything before the damage, and 400 forced process
                  kills lost 0 acknowledged orders. Starting from a snapshot cut
                  recovery of a 10.2-million-record log from a median 5.43 s of
                  full replay to 1.65 s, even when the crash left the most log
                  to replay. Measured in November 2026 on a desktop.
                </p>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">judgment-pipeline</h3>
                  <span class="profile-item__period">Nov 2026</span>
                </div>
                <p class="profile-item__role">
                  Article-judgment messaging pipeline and fault tests on 4
                  brokers · Rust, Python, Kafka
                </p>
                <p class="profile-item__desc">
                  To confirm that judgments land exactly once when a consumer
                  dies mid-processing, killed message consumers 86 times per
                  broker: acking after processing lost 0 messages on Redis
                  Streams, NATS JetStream, and Kafka, and the result table keyed
                  on the article ID took 0 duplicates, while a table without the
                  key took duplicates on all three. Because a DB write and a
                  publish can fail separately, a transactional outbox was tested
                  too and kept 0 mismatched rows on all 4 brokers across 40
                  producer and relay kills. Measured in November 2026 with a
                  fake judge and synthetic articles.
                </p>
              </div>

              <div class="profile-item profile-item--experience">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">jungho.dev</h3>
                  <span class="profile-item__period">Since Oct 2023</span>
                </div>
                <p class="profile-item__role">
                  This site · SolidJS, Astro, Go, GKE
                </p>
                <p class="profile-item__desc">
                  A SolidJS app and an Astro blog served as one site by a Go
                  reverse proxy, with a test that holds their layouts together
                  at six viewport widths and a live count of who is reading.
                </p>
                <a
                  href="https://github.com/kyle-park-io/kyle-server"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-item__link"
                >
                  View on GitHub →
                </a>
              </div>
            </div>
          </section>

          {/* Awards Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Awards</h2>
            <div class="profile-section__content">
              <div class="profile-item profile-item--experience profile-item--award">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">
                    🏆 Track 1st Place — Mantle Global Hackathon 2025
                  </h3>
                  <span class="profile-item__period">Feb 2026</span>
                </div>
                <p class="profile-item__role">
                  DeFi &amp; Composability Track winner, Mantle Incubation Grant
                  recipient
                </p>
                <p class="profile-item__desc">
                  DOOR Protocol — a Decentralized Offered Rate protocol for
                  fixed income
                </p>
              </div>

              <div class="profile-item profile-item--experience profile-item--award">
                <div class="profile-item__header">
                  <h3 class="profile-item__title">
                    🥉 Track 3rd Place — Seoulana Hackathon 2025
                  </h3>
                  <span class="profile-item__period">Apr 2025</span>
                </div>
                <p class="profile-item__role">
                  Bitcoin on Solana Track (Zeus Network), Solana blockchain
                  development competition
                </p>
              </div>
            </div>
          </section>

          {/* Documents Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Documents</h2>
            <div class="profile-section__content">
              <p class="profile-section__note">
                📌 You can also check my resume on Wanted profile.
              </p>
              <div class="profile-links">
                <div class="profile-doc">
                  <span class="profile-link__icon">📋</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">Resume</span>
                    <span class="profile-link__desc">
                      Three pages, the version to send with an application
                    </span>
                  </span>
                  <span class="profile-doc__files">
                    <a
                      href="/cv/jungho_park_cv_latest.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="profile-doc__file"
                    >
                      English PDF
                    </a>
                    <a
                      href="/cv/jungho_park_cv_latest_ko.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      hreflang="ko"
                      class="profile-doc__file"
                    >
                      한국어 PDF
                    </a>
                  </span>
                </div>

                <div class="profile-doc">
                  <span class="profile-link__icon">📚</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">Full CV</span>
                    <span class="profile-link__desc">
                      Every role, project, and figure in full, with no page
                      limit
                    </span>
                  </span>
                  <span class="profile-doc__files">
                    <a
                      href="/cv/jungho_park_cv_full.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="profile-doc__file"
                    >
                      English PDF
                    </a>
                    <a
                      href="/cv/jungho_park_cv_full_ko.pdf"
                      target="_blank"
                      rel="noopener noreferrer"
                      hreflang="ko"
                      class="profile-doc__file"
                    >
                      한국어 PDF
                    </a>
                  </span>
                </div>

                <a
                  href="https://kyle-park.notion.site/CV-10c5e2b1051680319fe4f8e1713993b4"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link profile-link--archived"
                >
                  <span class="profile-link__icon">📄</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">
                      CV / Resume (Archived)
                    </span>
                    <span class="profile-link__desc">
                      Career history and skills
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>

                <a
                  href="https://kyle-park.notion.site/Cover-Letter-f3ea582e4db84ad3b256b4f153349d02"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link profile-link--archived"
                >
                  <span class="profile-link__icon">✉️</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">
                      Cover Letter (Archived)
                    </span>
                    <span class="profile-link__desc">
                      Personal introduction
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>
              </div>
            </div>
          </section>

          {/* Portfolio Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Portfolio</h2>
            <div class="profile-section__content">
              <div class="profile-links">
                <a
                  href="https://kyle-quant.xyz/"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link profile-link--highlight"
                >
                  <img
                    src={QuantIcon}
                    alt="Quant"
                    class="profile-link__icon-img profile-link__icon-img--invert"
                  />
                  <span class="profile-link__text">
                    <span class="profile-link__label">Quant Portfolio</span>
                    <span class="profile-link__desc">
                      Trading strategies and quantitative analysis
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>

                <a href="/devrel" class="profile-link">
                  <img
                    src={MantleIcon}
                    alt="Mantle"
                    class="profile-link__icon-img"
                  />
                  <span class="profile-link__text">
                    <span class="profile-link__label">DevRel</span>
                    <span class="profile-link__desc">
                      Developer relations work at Mantle
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>

                <a
                  href="https://kyle-park.notion.site/HI-I-m-KYLE-c52ac7c7e75c41dd92792f9db8cee895"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link"
                >
                  <span class="profile-link__icon">📊</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">Dashboard</span>
                    <span class="profile-link__desc">
                      Overview of all works
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>

                <a
                  href="https://kyle-park.notion.site/Portfolio-a69711e7a8484ec08821c84199900e37"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link"
                >
                  <span class="profile-link__icon">💻</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">Personal Projects</span>
                    <span class="profile-link__desc">
                      Side projects and experiments
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>

                <a
                  href="https://kyle-park.notion.site/Technical-Document-c92ee6d25f1f48fe8fa54ef5fa79790c"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="profile-link"
                >
                  <span class="profile-link__icon">📚</span>
                  <span class="profile-link__text">
                    <span class="profile-link__label">Technical Documents</span>
                    <span class="profile-link__desc">
                      In-depth technical writings
                    </span>
                  </span>
                  <span class="profile-link__arrow">→</span>
                </a>
              </div>
            </div>
          </section>

          {/* Certifications Section */}
          <section class="profile-section">
            <h2 class="profile-section__title">Certifications</h2>
            <div class="profile-section__content">
              <div class="profile-certs">
                <div class="profile-cert">
                  <span class="profile-cert__year">2021</span>
                  <span class="profile-cert__name">
                    Engineer Air-Conditioning Refrigerating Machinery
                  </span>
                </div>
                <div class="profile-cert">
                  <span class="profile-cert__year">2021</span>
                  <span class="profile-cert__name">
                    TOEIC Speaking — 150 (Intermediate High)
                  </span>
                </div>
                <div class="profile-cert">
                  <span class="profile-cert__year">2020</span>
                  <span class="profile-cert__name">
                    Engineer General Machinery
                  </span>
                </div>
                <div class="profile-cert">
                  <span class="profile-cert__year">2019</span>
                  <span class="profile-cert__name">
                    Computer Literacy Level 1
                  </span>
                </div>
                <div class="profile-cert">
                  <span class="profile-cert__year">2015</span>
                  <span class="profile-cert__name">
                    Driver's License (Class 1)
                  </span>
                </div>
                <div class="profile-cert">
                  <span class="profile-cert__year">2005</span>
                  <span class="profile-cert__name">Word Processor Level 1</span>
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default Profile;
