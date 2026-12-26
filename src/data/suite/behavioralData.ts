import type { BehavioralTopic } from '../../shared/suiteTypes';

export const BEHAVIORAL_TOPICS: BehavioralTopic[] = [
  {
    id: 'beh-star-architecture',
    title: 'STAR Response Architecture',
    category: 'Storytelling & Structure',
    durationLabel: '18 min',
    summary:
      'Structure concise, high-signal behavioral stories using Situation, Task, Action, and Result (plus Reflection) while keeping 60% of airtime on your specific engineering decisions.',
    frameworkSteps: [
      'Situation (15%): Set the exact technical scale, team context, and business stakes in 2 to 3 crisp sentences without rambling background.',
      'Task (10%): Clarify your personal ownership, constraints (deadline, headcount, SLA), and why the problem was non-trivial.',
      'Action (55%): Walk through the specific options you evaluated, the trade-off you chose, how you aligned peers, and what you personally built or led using "I" rather than vague "we".',
      'Result & Reflection (20%): Quantify the outcome (latency, revenue, reliability, velocity) and share one candid lesson you applied to future projects.'
    ],
    samplePrompts: [
      'Tell me about the most technically complex project you shipped end to end.',
      'Describe a time you had to deliver an important feature under a tight deadline.',
      'Share an example of a project where you took ownership beyond your formal role.'
    ],
    strongSignals: [
      'Maintains a 2 to 3 minute initial answer and pauses naturally for interviewer deep-dives.',
      'Separates personal contributions clearly from team contributions without diminishing collaborators.',
      'Anchors results in concrete before/after metrics (e.g., cut p99 latency from 420 ms to 85 ms) rather than vague adjectives.'
    ]
  },
  {
    id: 'beh-technical-ambiguity',
    title: 'Leading Through Technical Ambiguity',
    category: 'Scope & Ownership',
    durationLabel: '20 min',
    summary:
      'Demonstrate senior and staff-level judgment when requirements are vague, legacy systems are undocumented, or product goals shift mid-flight.',
    frameworkSteps: [
      'Decompose the unknown: List explicit assumptions, unknowns, and riskiest technical hypotheses first.',
      'Timebox discovery: Run a focused 2 to 3 day spike, RFC, or load benchmark to convert guesswork into empirical evidence.',
      'Define incremental milestones: Propose a reversible Phase 1 that delivers immediate user value while preserving optionality for Phase 2.',
      'Lock alignment in writing: Publish a concise 1-page design doc summarizing non-goals, open risks, and success criteria.'
    ],
    samplePrompts: [
      'Tell me about a time you were handed an ambiguous problem with no clear specification.',
      'Describe a situation where requirements changed halfway through implementation and how you adapted.',
      'How have you driven clarity on a legacy system where the original authors had left?'
    ],
    strongSignals: [
      'Proactively reduces risk through lightweight prototypes or data analysis instead of waiting for perfect specs.',
      'Distinguishes one-way doors (hard to reverse, like data schemas) from two-way doors (easy to iterate).',
      'Brings product, design, and sibling engineering teams into a shared written decision record.'
    ]
  },
  {
    id: 'beh-incident-postmortem',
    title: 'Production Incident & Postmortem Leadership',
    category: 'Reliability & Execution',
    durationLabel: '20 min',
    summary:
      'Show composure under pressure during high-severity outages and prove you convert failures into durable systemic improvements.',
    frameworkSteps: [
      'Stabilize first: Describe how you established incident roles, prioritized fast customer mitigation (rollback, traffic drain, feature flag) over deep forensics.',
      'Communicate clearly: Highlight concise, regular stakeholder updates with known impact, current hypothesis, and next checkpoint time.',
      'Run a blameless root-cause analysis: Trace the chain of contributing technical and process gaps rather than blaming an individual commit.',
      'Close the loop: Detail the highest-leverage preventive guardrails (canary gates, load tests, circuit breakers) you shipped afterward.'
    ],
    samplePrompts: [
      'Tell me about the worst production outage you were involved in and your role in resolving it.',
      'Describe a major engineering mistake you made that reached production and what changed afterward.',
      'Share an example of how you improved operational reliability for a brittle service.'
    ],
    strongSignals: [
      'Owns personal mistakes candidly without deflecting blame onto teammates or QA.',
      'Balances urgency to restore service with disciplined verification so mitigation does not worsen the outage.',
      'Follows through past the postmortem doc to ensure systemic action items actually shipped and prevented recurrence.'
    ]
  },
  {
    id: 'beh-cross-team-conflict',
    title: 'Cross-Team Conflict & Alignment',
    category: 'Collaboration & Influence',
    durationLabel: '18 min',
    summary:
      'Navigate disagreements over architecture, API contracts, or roadmap priorities with empathy, objective data, and durable trust.',
    frameworkSteps: [
      'Seek to understand first: Articulate the other team constraints, incentives, and fears accurately before pitching your solution.',
      'Shift from opinions to shared goals: Anchor the debate on customer impact, SLOs, delivery timeline, and maintenance cost.',
      'Co-create a comparison matrix: Put concrete alternatives side by side with measurable criteria and run a small benchmark if needed.',
      'Commit cleanly: Either converge on a hybrid solution, escalate neutrally with both viewpoints represented, or disagree and commit fully once decided.'
    ],
    samplePrompts: [
      'Tell me about a time you strongly disagreed with a senior engineer or tech lead on a technical direction.',
      'Describe a conflict between your team and a partner team over priorities or ownership.',
      'Share a time you had to influence a decision without formal authority.'
    ],
    strongSignals: [
      'Describes the opposing viewpoint respectfully and fairly, never painting peers as unreasonable.',
      'Uses data, customer pain, or prototypes to depersonalize heated architectural debates.',
      'Leaves the working relationship stronger after the disagreement than before.'
    ]
  },
  {
    id: 'beh-architectural-tradeoffs',
    title: 'Communicating Architectural Trade-offs',
    category: 'Technical Leadership',
    durationLabel: '19 min',
    summary:
      'Translate deep engineering constraints like tech debt, migration risk, and scaling limits into clear business terms for product and executive partners.',
    frameworkSteps: [
      'Frame in user and business outcomes: Translate latency, coupling, or schema debt into concrete delivery speed, outage risk, or cloud cost.',
      'Present 2 to 3 crisp options: Include a tactical short-term option, a strategic long-term option, and the explicit cost of doing nothing.',
      'State your recommendation clearly: Take a principled stance backed by timeline, risk, and ROI rather than dumping raw pros/cons on stakeholders.',
      'Define measurable checkpoints: Agree on trigger thresholds (e.g., QPS, error rate, cost) that tell everyone when to invest in the next phase.'
    ],
    samplePrompts: [
      'Tell me about a time you convinced product or leadership to prioritize a technical debt or infrastructure investment.',
      'Describe a situation where you intentionally chose a simpler, less-ideal technical solution to meet a business goal.',
      'How do you explain complex system trade-offs to non-technical stakeholders?'
    ],
    strongSignals: [
      'Avoids dogmatism and demonstrates pragmatic judgment between engineering perfection and business velocity.',
      'Quantifies both engineering effort and business risk transparently.',
      'Tailors technical depth dynamically to the audience without jargon overload.'
    ]
  },
  {
    id: 'beh-executive-hiring-manager',
    title: 'Executive & Hiring Manager Questions',
    category: 'Career & Mutual Fit',
    durationLabel: '16 min',
    summary:
      'Deliver a compelling career narrative, articulate why this role fits your trajectory, and ask high-signal questions that reveal team health and expectations.',
    frameworkSteps: [
      'Craft a 90-second career arc: Connect your past impact, core technical strengths, and the exact problem space you want to tackle next.',
      'Demonstrate genuine preparation: Reference the company product, engineering blog, or architectural challenges thoughtfully.',
      'Ask targeted reverse-interview questions: Probe 90-day success criteria, highest technical risks, engineering autonomy, and how feedback/promotions work.',
      'Close with clarity: Summarize what excites you about the team and ask if there are any remaining areas they want to explore.'
    ],
    samplePrompts: [
      'Walk me through your background and what you are looking for in your next role.',
      'What does a great engineering culture look like to you, and what frustrates you most?',
      'What questions do you have for me about the team, roadmap, or company?'
    ],
    strongSignals: [
      'Shows self-awareness about strengths, growth edges, and the environment where they do their best work.',
      'Asks incisive questions about team bottlenecks, incident load, and technical strategy rather than generic perks.',
      'Evaluates mutual fit like a peer partner rather than reciting memorized answers.'
    ]
  }
];
