import { type Component, type JSX } from 'solid-js';
import { For } from 'solid-js';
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
 * - translation-pipeline docs/public-export.md (aggregate scores only, no
 *   production text and no per-post rows), results in
 *   studies/translation-quality-evaluation/results/engine-comparison.md,
 *   production-drafts-grading.md and rules-layer.md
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
    value: '79.7%',
    label: 'MQM pass rate',
    note: 'Production Claude drafts on 133 posts; a one-line prompt scored 44.4%, opus-mt 2.3%',
  },
  {
    value: '0.9232',
    label: 'COMET',
    note: 'Production drafts, against 0.7644 for opus-mt on the same posts',
  },
  {
    value: '51 → 14',
    label: 'Posts breaking the channel standard',
    note: 'Of 133, before and after the rules-and-code layer',
  },
  {
    value: '178',
    label: 'Glossary terms',
    note: 'Feed the translation prompt and a term check in production',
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
              approves every draft before it is sent. Every model call there
              has a reviewer's decision and a cost attached to it.
            </p>
            <p>
              The independent work measures that system instead of judging it
              by eye. The same 133 published posts are graded with chrF, COMET
              and an MQM judge, against a one-line-prompt Claude and a dedicated
              translation model as baselines, and a rules-and-code layer is
              measured on human edits it was not built from. The agent tooling
              I use every day gets the same treatment: a rule that keeps being
              broken becomes a hook with tests.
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
                <h3 class="ai-work__title">Translation quality evaluation</h3>
                <span class="ai-work__tag">Evaluation</span>
              </div>
              <p class="ai-work__desc">
                An evaluation set of 133 posts the Korea team published through
                the content pipeline, used to compare translation engines on the
                same metrics. The references are the posts people published,
                with the channel standard applied, so a reference does not mark
                down output that already follows the standard.
              </p>
              <ul class="ai-work__list">
                <li>
                  <strong>Engines on one set</strong>: the production Claude
                  drafts (glossary, translation memory, approved examples),
                  Claude with a one-line prompt and nothing else, and the open
                  model opus-mt (Helsinki-NLP opus-mt-tc-big-en-ko) on a local
                  GPU
                </li>
                <li>
                  <strong>Metrics</strong>: chrF, COMET (Unbabel
                  wmt22-comet-da), and MQM grading with the GEMBA-MQM prompt by
                  a different model (Claude Sonnet) from the one that wrote the
                  drafts. A post passes when it has no critical or major error
                </li>
                <li>
                  <strong>Rules-and-code layer</strong>: a link map, glossary
                  terms and fixed phrases, written from the first half of the
                  human edits and measured on the second half and on untouched
                  posts. Term rules learned from edits changed accepted posts
                  more often than they helped, because people spelled the same
                  term differently from post to post. Once a channel standard
                  was set, the layer cut standard-breaking posts from 51 to 14
                  of 133
                </li>
                <li>
                  <strong>Checking the judge</strong>: the MQM judge did not
                  separate drafts people edited from drafts they accepted as
                  they were (73.2% against 82.6% pass, Fisher exact p = 0.25)
                </li>
              </ul>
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
                  overlapping tags, and a 178-term glossary feeds the prompt and
                  a term check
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
