import { type Component, type JSX } from 'solid-js';
import { For } from 'solid-js';
// images
import InvitationPanel from '@public/ai/pepper-carrot-e08p02-invitation.webp';
// styles
import './AI.css';

/**
 * AI Page Component
 * Applied LLM work: the translation pipeline in production at Mantle, the
 * evaluation research behind it, and the agent tooling the work runs on.
 * Same layout as the DevRel page, with the fuchsia accent of the AI nav link.
 *
 * Every number comes from a result file in a private repository and is one
 * the owner cleared for publishing as an aggregate:
 * - the public repository kyle-park-io/en-ko-mt-llm-judge and its technical
 *   report v1.5 (2026-12-10), exported from translation-pipeline with
 *   aggregate scores only, no production text and no per-post rows
 * - mantle-kr-herald, already public on the DevRel page
 * - agent tooling, public and anonymised rows of kyle-career
 *   profile/projects-2026.md; the handoff scan was re-timed on the laptop on
 *   2026-12-08 (41 repositories, 0.70 s to 0.91 s over three runs)
 */

interface Metric {
  value: string;
  label: string;
  note: string;
}

const metrics: Metric[] = [
  {
    value: '32.3 pp',
    label: 'Day-to-day judge drift',
    note: 'Largest pass-rate change when the same translations were judged on another day',
  },
  {
    value: '84.2%',
    label: 'Pass rate after rewriting',
    note: 'Zero-shot Claude with error estimation and rewriting, up from 72.2-76.7% in three same-day judgments',
  },
  {
    value: '22.5% → 45.0%',
    label: 'Detection of art-contradicting lines',
    note: 'Detection rate over 120 webcomic pages for the one line altered to contradict the art, without and with the page image; a page counts only when the judge left the same line in the official translation unflagged',
  },
  {
    value: '81% → 1%',
    label: 'Agent cost booked outside repositories',
    note: 'Share of Claude Code cost landing on one everyday folder, before and after charging each request to the repositories it touched',
  },
];

const AI: Component = (): JSX.Element => {
  return (
    <div class="ai-page">
      <div class="ai-container">
        {/* Hero */}
        <header class="ai-hero">
          <div class="ai-hero__text">
            <span class="ai-hero__label">Mantle and independent research</span>
            <h1 class="ai-hero__title">AI Engineering</h1>
            <p class="ai-hero__desc">
              LLM applications in production and research: machine translation
              pipelines, translation quality evaluation (MQM, COMET), model
              comparison, and agent harnesses with evals and cost tracking.
            </p>
            <span class="ai-hero__period">Jul 2026 to present</span>
          </div>
        </header>

        {/* Overview Section */}
        <section class="ai-section">
          <h2 class="ai-section__title">Overview</h2>
          <div class="ai-section__content">
            <p>
              My AI work started inside a production system. At Mantle I built
              the Korea team's content pipeline, where a coding agent drafts
              Korean translations of the global account's posts and a person
              approves every draft before it is sent. Every model call there has
              a reviewer's decision and a cost attached to it.
            </p>
            <p>
              The independent work measures that system instead of judging it by
              eye. The posts the pipeline published and a webcomic with an
              official Korean edition are graded with chrF, COMET and an LLM
              judge, and the judge itself is checked against human review. The
              agent tooling I use every day gets the same treatment: a rule that
              keeps being broken becomes a hook with tests.
            </p>
          </div>
        </section>

        {/* Impact Section */}
        <section class="ai-section">
          <h2 class="ai-section__title">Impact</h2>
          <div class="ai-section__content">
            <div class="ai-metrics">
              <For each={metrics}>
                {(metric) => (
                  <div class="ai-metric">
                    <span class="ai-metric__value">{metric.value}</span>
                    <span class="ai-metric__label">{metric.label}</span>
                    <span class="ai-metric__note">{metric.note}</span>
                  </div>
                )}
              </For>
            </div>
          </div>
        </section>

        {/* Work Section */}
        <section class="ai-section">
          <h2 class="ai-section__title">Work</h2>
          <div class="ai-section__content">
            {/* Translation quality evaluation */}
            <div class="ai-work">
              <div class="ai-work__header">
                <h3 class="ai-work__title">en-ko-mt-llm-judge</h3>
                <span class="ai-work__tag">Evaluation</span>
              </div>
              <p class="ai-work__desc">
                Research on how far an LLM judge that marks translation errors
                (GEMBA-MQM) can stand in for people when English is translated
                into Korean. It uses the social posts the content pipeline
                published, with the reviewers' decisions on record, and the
                webcomic Pepper&amp;Carrot, which has an official Korean
                edition.
              </p>
              <ul class="ai-work__list">
                <li>
                  <strong>Judge drift</strong>: judging the same translations on
                  another day moved the pass rate by up to 32.3 points and
                  flipped the order of two Claude translations. An engine
                  difference is read only when three same-day judgments do not
                  overlap, which separates the open model opus-mt from Claude
                </li>
                <li>
                  <strong>Pipeline steps</strong>: a step in which Claude finds
                  the errors in its own translation and rewrites it raised the
                  pass rate from 72.2-76.7% to 84.2% in all three same-day
                  judgments. A rules-and-code layer cut posts breaking the
                  channel standard but left the pass rate unchanged
                </li>
                <li>
                  <strong>Webcomic art</strong>: giving the translator the page
                  image raised the webcomic pass rate from 75.8-78.3% to
                  94.2-96.7%, and, with one line per page altered to contradict
                  the art across 120 pages, giving it to the judge raised its
                  detection rate for that line from 22.5% to 45.0%, counting a
                  page only when the judge did not also flag the same line in
                  the official translation.
                  Both pointed the same way from Korean into English
                </li>
                <li>
                  <strong>Against human review</strong>: the judge did not
                  separate drafts the reviewer rewrote from drafts approved as
                  they were (Fisher exact p = 0.135), so it can choose engines
                  and steps but cannot decide whether a single post needs review
                </li>
              </ul>
              <figure class="ai-work__figure">
                <img
                  src={InvitationPanel}
                  alt="The cat Carrot holds a sealed envelope labelled Invitation while the witch Pepper writes with a quill"
                  width="848"
                  height="280"
                  loading="lazy"
                  class="ai-work__figure-img"
                />
                <figcaption class="ai-work__caption">
                  <span class="ai-work__caption-text">
                    One of the lines altered to contradict the art. The official
                    Korean edition labels this envelope 초대장 (invitation); the
                    test changed it to 초대 엽서 (invitation postcard), which
                    reads as a correct translation of the English word alone.
                    Judging the lines alone, Claude Sonnet 5.5 did not mark it
                    as a major or critical error; given the page image, it did.
                  </span>
                  <span class="ai-work__credit">
                    Pepper&amp;Carrot episode 8, page 2, second panel (cropped),
                    by David Revoy, CC BY 4.0. Korean edition by Jihoon Kim and
                    Shikamaru “initbar” Yamamoto.
                  </span>
                </figcaption>
              </figure>
              <div class="ai-work__links">
                <a
                  href="https://github.com/kyle-park-io/en-ko-mt-llm-judge"
                  class="ai-work__link"
                >
                  Repository and technical report
                </a>
                <a
                  href="https://kyle-park-io.github.io/en-ko-mt-llm-judge/"
                  class="ai-work__link"
                >
                  Webcomic results, page by page
                </a>
              </div>
            </div>

            {/* mantle-kr-herald, the LLM side */}
            <div class="ai-work">
              <div class="ai-work__header">
                <h3 class="ai-work__title">mantle-kr-herald</h3>
                <span class="ai-work__tag">LLM in production</span>
              </div>
              <p class="ai-work__desc">
                The Korea team's content pipeline at Mantle, seen from the model
                side. A coding agent (Claude Code) fills a translation
                worksheet, a person edits and approves it in the browser, and
                only approved text moves on to channel versions and delivery.
              </p>
              <ul class="ai-work__list">
                <li>
                  <strong>Context from past approvals</strong>: approved
                  translations become few-shot examples, a translation memory of
                  paired official English and Korean posts adds precedents with
                  overlapping tags, and a glossary feeds the prompt and a term
                  check
                </li>
                <li>
                  <strong>Glossary from human edits</strong>: weekly mining of
                  reviewer edits proposes glossary terms and drops one-off
                  corrections the Korean account never uses
                </li>
                <li>
                  <strong>Per-call cost</strong>: every model call records its
                  input, cache write, cache read and output tokens with its cost
                </li>
              </ul>
              <div class="ai-work__links">
                <a href="/devrel" class="ai-work__link">
                  Full write-up on the DevRel page
                </a>
              </div>
            </div>

            {/* Agent harness */}
            <div class="ai-work">
              <div class="ai-work__header">
                <h3 class="ai-work__title">Agent harness</h3>
                <span class="ai-work__tag">Agent tooling</span>
              </div>
              <p class="ai-work__desc">
                The rules, hooks and tools my coding agents (Claude Code and
                Codex) run under, across two computers and 41 repositories. A
                rule the agents keep breaking becomes a hook with tests rather
                than another line of instructions.
              </p>
              <ul class="ai-work__list">
                <li>
                  <strong>Glossary gate</strong>: re-reading 65 sessions from 14
                  days showed that 23 of the 29 sessions that wrote Korean
                  interface labels never searched the glossary. A hook now stops
                  such a write until the glossary has been searched (15 tests)
                </li>
                <li>
                  <strong>Handoffs between computers</strong>: a request file
                  names the receiving computer, an A2A 1.0.0 task state and the
                  steps to stop before. A session-start hook scans 41
                  repositories for requests to take and replies to read in 0.7
                  to 0.9 seconds (14 tests)
                </li>
                <li>
                  <strong>Token usage by repository</strong>: a collector reads
                  the repository, tools, skills and model of each request from
                  Claude Code logs. Charged by the folder a session opened in,
                  81% of total cost landed on one everyday non-repository
                  folder; charged to the repositories each request touched, that
                  share fell to 1%. Its per-repository totals add up to the
                  ccusage total for the same logs
                </li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default AI;
