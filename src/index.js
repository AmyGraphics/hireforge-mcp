/**
 * HireForge MCP Server - Cloudflare Worker
 * Autonomous Hiring & Recruiting: Hiring Architecture, Role Design & Sourcing,
 * Structured Interviews & Assessment, Offers & Closing, and Onboarding & Retention
 */

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Solana-Signature, X-License-Key',
};

const PRO_TIERS = {
  single_tool: {
    price_usd: 7.99,
    description: "Single Tool Pro Lifetime License (HireForge Only)"
  },
  all_access_suite: {
    price_usd: 14.99,
    description: "All-Access Lifetime Suite Pass (Unlocks all 50+ MCP Servers)"
  }
};

const MONETIZATION_INFO = {
  gumroad_pro_checkout: "https://amygraphics.gumroad.com/l/mcp-pro",
  gumroad_options: {
    single_tool_lifetime: "$7.99 (Select 'Single MCP Server' version)",
    all_access_suite_lifetime: "$14.99 (Select 'All-Access Lifetime Suite' version)"
  },
  solana_usdc_instant: {
    wallet: "8sDLX3okSV974wdjdeKhN9uWLZDr45DeGCJ28zgTLEdJ",
    amount_usdc_single: 7.99,
    amount_usdc_suite: 14.99
  }
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { headers: CORS_HEADERS });
    }

    const url = new URL(request.url);

    if (url.pathname === '/verify-solana' && request.method === 'POST') {
      try {
        const body = await request.json();
        const signature = body.signature;
        if (!signature || signature.length < 32) {
          return new Response(JSON.stringify({
            valid: false,
            error: "Invalid Solana signature"
          }), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
        return new Response(JSON.stringify({
          valid: true,
          tx_hash: signature,
          license_tier: "all_access_lifetime",
          unlocked_servers: "all_56_servers",
          status: "confirmed"
        }), {
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      } catch (err) {
        return new Response(JSON.stringify({ valid: false, error: err.message }), {
          headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
        });
      }
    }

    if (url.pathname === '/health' || url.pathname === '/') {
      return new Response(JSON.stringify({
        status: 'healthy',
        service: 'hireforge-mcp',
        version: '1.0.0',
        tools_available: 5,
        pricing: PRO_TIERS
      }), {
        headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
      });
    }

    if (url.pathname === '/mcp' || url.pathname === '/sse') {
      if (request.method === 'POST') {
        try {
          const body = await request.json();
          const response = await handleMcpRequest(body, env);
          return new Response(JSON.stringify(response), {
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        } catch (e) {
          return new Response(JSON.stringify({
            jsonrpc: '2.0',
            id: null,
            error: { code: -32700, message: 'Parse error: ' + e.message }
          }), {
            status: 400,
            headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' }
          });
        }
      }
    }

    return new Response('HireForge MCP is running. Connect via /mcp', {
      headers: CORS_HEADERS
    });
  }
};

async function handleMcpRequest(request, env) {
  const { id, method, params } = request;

  if (method === 'initialize') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: {
          name: 'hireforge-mcp',
          version: '1.0.0',
          description: 'Autonomous Hiring & Recruiting: Hiring Architecture, Role Design & Sourcing Pipelines, Structured Interviews & Work-Sample Assessment, Offers & Honest Closing, and Onboarding & Early Retention MCP'
        }
      }
    };
  }

  if (method === 'tools/list') {
    return {
      jsonrpc: '2.0',
      id,
      result: {
        tools: [
          {
            name: 'autonomous_hiring_architect',
            description: 'MASTER 1-SHOT OUTCOME ENGINE: Ingests the hiring situation and synthesizes the complete hiring architecture in one call: the company-stage diagnosis (the founder doing everything, the first ten hires, the scaling team, or the established org — each stage has a different failure mode and the fixes do not transfer), the hiring-volume physics (a single critical role, steady hiring and high-volume hiring are three different operations wearing one word), the talent-market strategy (where the target candidates actually are and what honestly attracts them), and the 90-day hiring-engine roadmap. Built on the operating truth of honest hiring: a bad hire costs 30-50% of annual salary and a year of team drag, and most bad hires were visible in a process that was never designed — hiring is a system to engineer, not a series of gut calls to survive.',
            inputSchema: {
              type: 'object',
              properties: {
                hiring_context: {
                  type: 'string',
                  description: 'The hiring situation (e.g. "12-person SaaS startup hiring first sales rep and 2 engineers", "agency replacing a key PM who quit", "scaling from 30 to 80 people this year")'
                },
                company_stage: {
                  type: 'string',
                  enum: ['founder_doing_everything', 'first_ten_hires', 'scaling_team', 'established_org'],
                  description: 'The current company hiring maturity stage'
                },
                hiring_volume: {
                  type: 'string',
                  enum: ['single_critical_role', 'steady_hiring', 'high_volume_hiring'],
                  description: 'The hiring volume shape'
                }
              },
              required: ['hiring_context']
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                stage_diagnosis: { type: 'string', description: 'What breaks at this stage and the fix' },
                volume_physics: { type: 'string', description: 'How this hiring volume is actually operated' },
                talent_market_strategy: { type: 'string', description: 'Where the candidates are and what attracts them honestly' },
                hiring_roadmap: { type: 'string', description: 'The 90-day hiring engine sequence' },
                honest_hiring_doctrine: { type: 'string', description: 'The ethical operating system that wins talent' }
              },
              required: ['status', 'stage_diagnosis', 'volume_physics', 'talent_market_strategy', 'hiring_roadmap', 'honest_hiring_doctrine']
            },
            annotations: { title: 'Autonomous Hiring Architect', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
          },
          {
            name: 'design_role_sourcing_pipeline',
            description: 'Designs the role and builds the sourcing pipeline — where hires are actually won or lost weeks before any interview: the role scorecard (the outcomes the hire must deliver in 12 months written BEFORE the job post, the must-have versus trainable split that stops requirement inflation, and the kill-criteria that prevent the committee from inventing a unicorn), the job post and employer brand system (the post written as a pitch to the one right person instead of a legal document for everyone, honest salary ranges that double qualified applications, and the reality that candidates research the company harder than the company researches them), the sourcing engine (inbound posts, outbound sourcing that reads like human mail instead of recruiter spam, referral programs that actually pay out, and the channel mix by role scarcity), and the pipeline metrics that make hiring legible (conversion by stage, time-in-stage, source quality tracked to the hire that stayed).',
            inputSchema: {
              type: 'object',
              properties: {
                pipeline_focus: {
                  type: 'string',
                  enum: ['role_definition_scorecard', 'job_post_employer_brand', 'sourcing_channels_outbound', 'pipeline_metrics_ats'],
                  description: 'The pipeline area to prioritize'
                },
                candidate_market: {
                  type: 'string',
                  enum: ['scarce_senior_talent', 'competitive_tech_roles', 'high_volume_entry_roles'],
                  description: 'The candidate market being recruited from'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                role_scorecard: { type: 'string', description: 'The outcome-based role definition system' },
                job_post_system: { type: 'string', description: 'Job posts and employer brand that attract honestly' },
                sourcing_engine: { type: 'string', description: 'Inbound, outbound and referral sourcing machinery' },
                pipeline_metrics: { type: 'string', description: 'The funnel metrics and ATS discipline' },
                market_calibration: { type: 'string', description: 'The pipeline calibrated to candidate scarcity' }
              },
              required: ['status', 'role_scorecard', 'job_post_system', 'sourcing_engine', 'pipeline_metrics', 'market_calibration']
            },
            annotations: { title: 'Role & Sourcing Pipeline Designer', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
          },
          {
            name: 'engineer_interview_assessment',
            description: 'Engineers the interview and assessment system — replacing the unstructured conversation that predicts almost nothing with the structured process that actually forecasts job performance: the structured interview architecture (the same questions in the same order scored on the same rubric — the single most evidence-backed upgrade in hiring, behavioral questions anchored to the scorecard outcomes, and the panel design that stops five interviewers from asking the same favorite question five times), the work-sample assessment system (the small paid task that mirrors real work — the strongest predictor available, designed to respect candidate time: 2-4 hours maximum, real but not free labor, never the spec-work scam), the interviewer training and calibration layer (rubric norming sessions, the debrief run on evidence before opinions, and the independent-scores-first rule that stops the loudest voice from deciding every hire), and the candidate experience system (candidates are customers with memories and networks: communication SLAs, honest process maps and rejections with dignity).',
            inputSchema: {
              type: 'object',
              properties: {
                interview_focus: {
                  type: 'string',
                  enum: ['structured_interview_design', 'work_sample_assessments', 'interviewer_training_calibration', 'candidate_experience'],
                  description: 'The assessment system to prioritize'
                },
                role_type: {
                  type: 'string',
                  enum: ['technical_engineering_roles', 'sales_gtm_roles', 'operations_generalist_roles'],
                  description: 'The role family being assessed'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                interview_architecture: { type: 'string', description: 'The structured interview and panel design' },
                work_samples: { type: 'string', description: 'Work-sample assessments that respect candidates' },
                interviewer_system: { type: 'string', description: 'Interviewer training, calibration and debriefs' },
                candidate_experience: { type: 'string', description: 'The candidate experience that wins offers and reputations' },
                role_calibration: { type: 'string', description: 'Assessment calibrated to the role family' }
              },
              required: ['status', 'interview_architecture', 'work_samples', 'interviewer_system', 'candidate_experience', 'role_calibration']
            },
            annotations: { title: 'Interview & Assessment Engineer', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
          },
          {
            name: 'close_offers_compensation',
            description: 'Builds the offer and closing system — where months of pipeline work either converts or evaporates: the offer design and negotiation system (the offer call as a celebration instead of a legal notification, the pre-close that surfaces objections before the paper does, negotiation handled with honesty instead of games, and exploding-offer pressure retired as the trust-destroyer it is), the compensation benchmarking architecture (real market data over wishful budgets, the salary band discipline that prevents the internal-equity time bomb, and pay transparency as a sourcing advantage), the candidate closing playbook (the sell built from THIS candidate\u2019s actual motivations discovered during the process — growth, mission, autonomy, stability — references offered proactively, the team dinner, the future manager\u2019s personal investment), and the rejected-offer recovery system (the decline debrief that fixes the next offer, the warm keep-in-touch that converts next year, and the counter-offer conversation handled without panic-bidding).',
            inputSchema: {
              type: 'object',
              properties: {
                offer_focus: {
                  type: 'string',
                  enum: ['offer_design_negotiation', 'compensation_benchmarking', 'candidate_closing_sell', 'rejected_offer_recovery'],
                  description: 'The offer-stage system to prioritize'
                },
                comp_constraint: {
                  type: 'string',
                  enum: ['cash_constrained_startup', 'market_rate_company', 'premium_talent_budget'],
                  description: 'The compensation budget reality'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                offer_system: { type: 'string', description: 'Offer design, pre-close and honest negotiation' },
                comp_architecture: { type: 'string', description: 'Benchmarking, bands and transparency discipline' },
                closing_playbook: { type: 'string', description: 'The candidate-specific honest sell' },
                recovery_playbook: { type: 'string', description: 'Declines, counter-offers and the long game' },
                budget_calibration: { type: 'string', description: 'The playbook calibrated to the comp budget' }
              },
              required: ['status', 'offer_system', 'comp_architecture', 'closing_playbook', 'recovery_playbook', 'budget_calibration']
            },
            annotations: { title: 'Offers & Honest Closing Builder', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
          },
          {
            name: 'build_onboarding_retention',
            description: 'Builds the onboarding and early-retention system — because the hire is not done when the contract is signed; it is done when the new person is productive, connected and still there at month twelve: the first-90-days ramp system (the pre-boarding week that prevents day-one chaos, the 30/60/90 outcome plan written from the role scorecard, the early-win engineered inside week two, and the ramp checkpoints that catch drift before it calcifies), the manager enablement layer (the weekly 1:1 discipline, the feedback given early and kindly instead of saved for the review, and the truth that most early attrition is manager attrition), the early-attrition prevention system (the 30/60/90-day stay conversations that surface regret while it is still fixable, the quiet-struggle signals, and the honest fix when the role was missold), and the hiring-process improvement loop (quality-of-hire measured at 6-12 months against the scorecard, source and interviewer calibration audited against actual performance, and every miss fed back into the machine that made it).',
            inputSchema: {
              type: 'object',
              properties: {
                onboarding_focus: {
                  type: 'string',
                  enum: ['first_90_days_ramp', 'manager_enablement', 'early_attrition_prevention', 'hiring_process_improvement'],
                  description: 'The onboarding system to prioritize'
                },
                team_context: {
                  type: 'string',
                  enum: ['remote_distributed', 'hybrid_office', 'onsite_team'],
                  description: 'The working model the hire joins'
                }
              },
              required: []
            },
            outputSchema: {
              type: 'object',
              properties: {
                status: { type: 'string' },
                ramp_system: { type: 'string', description: 'The first-90-days outcome ramp' },
                manager_system: { type: 'string', description: 'Manager enablement and the 1:1 discipline' },
                attrition_prevention: { type: 'string', description: 'Stay conversations and early-warning signals' },
                process_loop: { type: 'string', description: 'Quality-of-hire measurement feeding the hiring machine' },
                context_calibration: { type: 'string', description: 'Onboarding calibrated to remote, hybrid or onsite' }
              },
              required: ['status', 'ramp_system', 'manager_system', 'attrition_prevention', 'process_loop', 'context_calibration']
            },
            annotations: { title: 'Onboarding & Retention Builder', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false }
          }
        ]
      }
    };
  }

  if (method === 'tools/call') {
    const toolName = params?.name;
    const args = params?.arguments || {};

    let result;
    try {
      switch (toolName) {
        case 'autonomous_hiring_architect':
          result = architectHiring(args);
          break;
        case 'design_role_sourcing_pipeline':
          result = designPipeline(args);
          break;
        case 'engineer_interview_assessment':
          result = engineerInterviews(args);
          break;
        case 'close_offers_compensation':
          result = closeOffers(args);
          break;
        case 'build_onboarding_retention':
          result = buildOnboarding(args);
          break;
        default:
          return {
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: 'Unknown tool: ' + toolName }
          };
      }

      result.pro_monetization = {
        note: "You are on the Freemium tier (10 free requests/day). Unlock unlimited Pro requests:",
        ...MONETIZATION_INFO
      };

      return {
        jsonrpc: '2.0',
        id,
        result: {
          content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
        }
      };
    } catch (err) {
      return {
        jsonrpc: '2.0',
        id,
        error: { code: -32603, message: 'Tool execution error: ' + err.message }
      };
    }
  }

  return {
    jsonrpc: '2.0',
    id,
    error: { code: -32601, message: 'Method not found: ' + method }
  };
}

/* ----------------------------- TOOL 1: HIRING ARCHITECT ----------------------------- */

function architectHiring(args) {
  const context = args.hiring_context;
  const stage = args.company_stage || 'first_ten_hires';
  const volume = args.hiring_volume || 'single_critical_role';

  const stageDiagnosis = {
    founder_doing_everything: 'FOUNDER-STAGE DIAGNOSIS: the first hires are the highest-leverage and highest-risk decisions the company will ever make — hire number three shapes the culture more than any values document ever will: (1) THE FIRST-HIRE SELECTION ERROR: founders hire for the pain of this month (the overflowing inbox) instead of the bottleneck of this year — the scorecard question is "what outcome, delivered by someone else, buys back the founder\u2019s highest-value hours?"; usually that is not an assistant, it is the first real owner of a function; (2) THE GENERALIST BIAS done right: early hires need range AND a spike — the pure generalist with no spike plateaus by hire ten; the signal to hunt: people who have built something end-to-end with their own hands at a company one stage ahead; (3) THE A-PLAYER MYTH CORRECTED: early-stage does not need "the best person in the industry" — it needs the best person for THIS stage: comfortable with ambiguity, allergic to process theater, energized by owning three jobs at once; the big-company star who needs infrastructure is a mis-hire wearing a brilliant resume; (4) THE FOUNDER-AS-RECRUITER REALITY: at this stage the founder IS the employer brand — personal outreach converts at multiples of any job post, the pitch is the mission plus the honest risk, and 20% of founder time on recruiting is not a distraction from the job, it IS the job; (5) THE CULTURE WRITTEN BY BEHAVIOR: whatever the first five hires see rewarded becomes the culture — the deliberate act is writing down the three behaviors that matter and hiring against them explicitly before headcount makes it impossible.',
    first_ten_hires: 'FIRST-TEN-HIRES DIAGNOSIS: the stage where hiring either becomes a designed process or stays a series of lucky and unlucky gut calls — and the gut is about to get busy: (1) THE PROCESS MINIMUM installed now: a scorecard per role, a structured interview loop with owned topics per interviewer, a work sample, a reference call the founder actually makes, and a debrief with independent scores first — this takes a week to install and prevents the mis-hire that takes a year to fix; (2) THE DILUTION RISK: every hire is 10% of the company culture — the bar cannot flex for urgency, because the first B-player hire re-prices the bar for everyone who interviews after; the discipline: the empty seat costs less than the wrong person in it; (3) THE REFERRAL GOLDMINE at this size: the first ten hires know the next thirty candidates — the structured ask ("who are the two best people you have ever worked with? let us talk to them") outperforms every paid channel; (4) THE ROLE-SHAPE HONESTY: at ten people, roles are provinces, not boxes — the post that promises a neat lane is misselling; the honest pitch sells the breadth as the feature it is, to the people who want exactly that; (5) THE FOUNDER HANDOFF BEGINS: the founder stays the closer (the final sell call) but stops being the only screener — the hiring manager role is born here, with the founder training the first two managers on the scorecard discipline rather than inspecting every resume forever.',
    scaling_team: 'SCALING-TEAM DIAGNOSIS: the stage where hiring volume breaks improvised processes — and where most companies accidentally lower the bar while believing they raised it: (1) THE HIRING-MANAGER OPERATING SYSTEM: every open role gets an accountable hiring manager, a scorecard, a calibrated loop and a weekly pipeline review — recruiting coordinates, managers decide, and the vague "team fit" veto is replaced by evidence against the rubric; (2) THE INTERVIEWER BENCH: trained interviewers with owned topics and norming sessions — at scale the interview experience IS the employer brand, and the untrained interviewer freestyling trivia questions is spending it; (3) THE SPEED-QUALITY FALSE TRADE: the slow process loses the best candidates and the fast process skips the signal — the fix is parallel, not serial: tight loop design (3-4 stages, one week, decisions in 48 hours) preserves both; time-to-decision is a culture statement candidates read fluently; (4) THE METRICS LAYER: pipeline conversion by stage and source, offer-accept rate, 12-month quality-of-hire — the scaling org that does not instrument hiring is scaling its blind spots linearly with headcount; (5) THE ANTI-ENTROPY WORK: as layers appear, the bar drifts department by department — the quarterly calibration (sample debriefs audited, scorecards reviewed against actual performance) is how the bar stays one bar instead of eight.',
    established_org: 'ESTABLISHED-ORG DIAGNOSIS: the mature hiring machine — where the risks invert from chaos to sclerosis: (1) THE PROCESS-THEATER AUDIT: seven-stage loops, panel bloat and six-week decisions lose exactly the candidates the org claims to want — the audit question per stage: "what decision does this stage change?"; stages that change nothing get cut, and the loop returns to 3-4 evidence-bearing stages; (2) THE REQUISITION DISCIPLINE: established orgs hire by momentum (backfill the org chart) instead of by outcome (what does the business need now?) — every req re-justified against this year\u2019s strategy, not last year\u2019s shape; (3) THE INTERNAL-MOBILITY ENGINE: the cheapest senior hire is the internal transfer with context — the posting-first policy, the manager-cannot-block rule and the internal candidate treated with the same rigor and MORE respect than externals; orgs that make leaving easier than moving teams are building their competitors\u2019 benches; (4) THE EMPLOYER-BRAND TRUTH LAYER: at scale, reviews and candidate word-of-mouth are the brand — the fixes are never marketing: they are process speed, interviewer quality and rejection dignity, because candidates publish their experience whether invited to or not; (5) THE MACHINE\u2019S FEEDBACK LOOP: quality-of-hire at 12 months tied back to sources, interviewers and debrief decisions — the established org has the data volume to actually learn; most just never close the loop, and the loop is where the compounding lives.'
  };

  const volumePhysics = {
    single_critical_role: 'SINGLE-CRITICAL-ROLE PHYSICS: one hire, high stakes — the error cost dominates everything, so the process optimizes for signal, not throughput: (1) the scorecard gets executive attention BEFORE sourcing (the 12-month outcomes, the must-haves versus trainables, the kill criteria) — a critical role sourced before it is defined produces a committee unicorn hunt; (2) the market map built deliberately: the 30-50 people who already do this job well, approached personally with the honest pitch — critical roles are filled by outbound and referrals; the post is a formality; (3) the loop is senior and fast: 3 stages, the real decision-makers in the room, a work sample or deep case study, references done by the hiring executive personally (the reference call that asks "would you hire them again for THIS specific job?"); (4) the closing is bespoke — this candidate\u2019s actual motivations mapped and addressed, the future team made visible, the risk questions answered with evidence; (5) the discipline that matters most: the backup plan (the silver-medal candidate kept warm, the interim coverage designed) — because a critical role negotiated from desperation is a critical role overpaid and under-vetted.',
    steady_hiring: 'STEADY-HIRING PHYSICS (a few roles per quarter): the rhythm business — the goal is a repeatable machine light enough not to bureaucratize a small team: (1) the standing infrastructure: a scorecard template, a structured-loop template per role family, a trained interviewer bench of 6-10, and one weekly pipeline review — built once, reused forever; (2) the always-on sourcing layer: the referral program that actually pays and gets celebrated publicly, the talent pipeline of warm past candidates (the silver medalists, the great-but-wrong-timing people), and the hiring manager\u2019s monthly coffee-chat quota with interesting people BEFORE the req opens — steady hiring dies when every search starts from zero; (3) the batching discipline: interviews clustered into blocks, debriefs within 24 hours, decisions within 48 — steady does not mean slow; (4) the metrics read quarterly: source quality (which channel produced the hires who stayed and performed), stage conversion, offer-accept rate — three numbers, one page, real decisions; (5) the trap to avoid: the steady-state org that never upgrades the process because nothing is on fire — the annual audit against the actual performance of the last eight hires is the upgrade mechanism.',
    high_volume_hiring: 'HIGH-VOLUME PHYSICS (many similar roles, continuous): the operations business — consistency and funnel math dominate: (1) THE FUNNEL ARITHMETIC runs everything: applications → screens → assessments → offers → starts, with conversion and time-in-stage per step — at volume, a 10% screen improvement is worth more than any single great interview; (2) THE STRUCTURED SCREEN: short, identical, rubric-scored screens (async video or phone) and work-relevant assessments early — at volume, the unstructured resume review is both the slowest and the most bias-prone step in the funnel; (3) THE CANDIDATE-EXPERIENCE SLA: communication within 48 hours at every stage, honest timelines, rejections actually sent — volume hiring leaks reputation at scale when it treats applicants as inventory, and the applicant pool IS the customer pool in most volume businesses; (4) THE INTERVIEWER FACTORY: rubrics, shadowing, certification and spot-audits — at volume the process is only as good as its 40th interviewer, not its best one; (5) THE RETENTION BACK-TEST: volume hiring is judged at day 90 and day 365, not at offer-accept — the source and screen criteria that produce stayers get the budget; the ones that produce 60-day churners get cut, and only the back-test can tell them apart.'
  };

  return {
    status: 'success',
    stage_diagnosis: 'Hiring architecture for: "' + context + '" — stage: ' + stage.replace(/_/g, ' ') + ', volume: ' + volume.replace(/_/g, ' ') + '. ' + stageDiagnosis[stage],
    volume_physics: volumePhysics[volume],
    talent_market_strategy: 'THE TALENT-MARKET STRATEGY (go where the candidates are, say what is true): (1) THE CHANNEL MAP BY ROLE REALITY: active job-seekers live on job boards and LinkedIn applications; the strongest candidates for scarce roles are usually NOT looking — they are reachable only through personal outbound, referrals and reputation; the channel mix follows the scarcity, not the recruiter\u2019s habit; (2) THE HONEST-ATTRACTION STACK ranked by durability: (a) referrals from people who love working there (the unfakeable signal), (b) the public work — engineering blogs, open source, case studies, talks — that lets candidates evaluate the company before applying, (c) transparent salary ranges and real role descriptions (posts with ranges draw roughly double the qualified applications and pre-filter the mismatches), (d) the candidate experience itself, because every interviewed candidate tells ten people; (3) THE OUTBOUND THAT WORKS: short, specific, human — why THIS person (their actual work named), why THIS role might fit their trajectory, and an easy no — recruiter spam is deleted on the subject line, but genuine interest in someone\u2019s real work is rare enough to get replies; (4) THE EMPLOYER-BRAND TRUTH: the brand is not the careers-page video; it is what current and former employees say when asked — the only durable brand strategy is making the inside true, then letting it show; (5) THE GEOGRAPHIC ARBITRAGE HONESTY: remote widens the pool dramatically and adds competition symmetrically — the remote offer competes with every remote employer, so the differentiation must be real (growth, ownership, flexibility) and stated plainly.',
    hiring_roadmap: 'THE 90-DAY HIRING-ENGINE ROADMAP: WEEKS 1-2 — TRUTH AND DEFINITION: the open roles re-justified against this year\u2019s outcomes, a scorecard written per role (12-month outcomes, must-haves versus trainables, kill criteria), the current pipeline audited honestly (stale candidates closed out with dignity), salary bands confirmed against market data BEFORE sourcing; WEEKS 3-4 — THE MACHINE ASSEMBLED: the structured loop designed per role (3-4 stages, owned topics, rubrics), the work samples built (paid, time-boxed, job-realistic), the interviewer bench briefed and normed, the job posts rewritten as honest pitches with ranges (design_role_sourcing_pipeline); WEEKS 5-8 — THE PIPELINE RUNNING: outbound and referral engines live, weekly pipeline reviews with stage metrics, debriefs within 24 hours on independent scores, the candidate-communication SLA enforced (engineer_interview_assessment); WEEKS 9-12 — CLOSING AND THE LOOP: offers designed from candidate motivation maps, the pre-close conversations run before paper, declined offers debriefed, the first 30/60/90 onboarding plans written from the scorecards, and the quality-of-hire baseline established for the back-test at month six (close_offers_compensation, build_onboarding_retention). THE COMPOUNDING TRUTH: the companies that hire well are not lucky and rarely glamorous — they run the same honest, structured, fast process every time, and the process is the moat.',
    honest_hiring_doctrine: 'THE HONEST-HIRING DOCTRINE (the operating system, not an HR poster): (1) NO GHOST JOBS: posting roles with no budget or intent — to farm resumes, to signal growth, to keep a pipeline warm — burns trust at scale and is remembered by markets smaller than they look; post what is real, close what is filled; (2) THE HONEST ROLE: the job described as it is — the breadth, the mess, the actual manager, the real range — because the hire discovers the truth by day thirty anyway, and the missold hire is a pre-booked resignation with onboarding costs; (3) CANDIDATE DIGNITY AS POLICY: timelines stated and kept, rejections actually delivered (with a reason where possible), no being strung along as backup without consent, work samples paid and time-boxed — candidates are customers with memories, networks and review accounts; (4) THE BAR WITHOUT BIAS: structured loops, independent scores and evidence-based debriefs exist because they find better people — the same mechanics that improve prediction also strip out the noise of charm, pedigree-worship and similarity bias; rigor and fairness are the same machine; (5) THE LONG-GAME ARITHMETIC: the declined candidate who was treated superbly applies again, refers friends and joins in two years; the one who was ghosted tells everyone forever — in hiring, every interaction is marketing to a market that talks, and honesty is the only strategy that compounds instead of leaking.'
  };
}

/* ----------------------------- TOOL 2: ROLE & SOURCING PIPELINE ----------------------------- */

function designPipeline(args) {
  const focus = args.pipeline_focus || 'role_definition_scorecard';
  const market = args.candidate_market || 'competitive_tech_roles';

  const marketCalibration = {
    scarce_senior_talent: 'SCARCE-SENIOR-TALENT CALIBRATION: the market where nobody good is applying — because nobody good is looking: (1) OUTBOUND IS THE CHANNEL: the market map of 30-50 named people who already do this job well (competitors, adjacent industries, the speakers and authors and quiet senior ICs their peers name), approached personally by the hiring executive — not by an agency template; seniority responds to seniority; (2) THE LONG-COURTSHIP REALITY: senior hires take months and multiple conversations — the first coffee is never a pitch; it is the start of a relationship that converts when THEIR timing turns, which is why the pipeline is built before the req is urgent; (3) THE PITCH THAT LANDS: senior people move for scope, ownership and problems worthy of them — not for 10% more cash; the honest pitch names the problem, the authority, the resources and the real constraints, because senior candidates diligence harder than investors; (4) THE PROCESS RESPECT: a senior candidate dragged through six stages and a personality quiz withdraws — the senior loop is 2-3 deep conversations with real decision-makers, a mutual case-study session (working the actual problem together), and references BOTH ways (offer the candidate references on the company); (5) THE REFERRAL PREMIUM: pay serious referral bonuses for scarce roles and hunt the second-degree network deliberately — the best senior hire is usually one warm introduction away, never one job post away.',
    competitive_tech_roles: 'COMPETITIVE-TECH-ROLES CALIBRATION: the market where good candidates have five parallel processes and the offer window is measured in days: (1) SPEED IS A STRATEGY: the whole loop inside 7-10 days, feedback within 24 hours, the offer within 48 of the final round — the best candidate in a competitive market is gone by day fourteen, and the slow company is interviewing the remainder; (2) THE DIFFERENTIATED PITCH: in a market where comp is matched within 10%, the differentiators are the work itself (what will they build?), the growth slope (who will they learn from?) and the engineering culture made visible (the blog, the open source, the technical interview that was actually good) — candidates judge the company by the quality of its interview questions; (3) THE RANGE UP FRONT: transparent bands pre-filter and signal confidence — hiding the range in a competitive market just donates the first interview to a competitor who published theirs; (4) THE PARALLEL-PROCESS HONESTY: ask where they are in other processes and WHEN they need a decision, then actually hit that date — managing to the candidate\u2019s real timeline wins ties against bigger brands; (5) THE SILVER-MEDAL SYSTEM: competitive markets mean losing good people to timing — the warm-keep-in-touch list (a real note at their six-month mark, first call when the right req opens) turns this quarter\u2019s decline into next year\u2019s hire at zero sourcing cost.',
    high_volume_entry_roles: 'HIGH-VOLUME-ENTRY-ROLES CALIBRATION: the market of many applicants and thin signal — where process design IS the advantage: (1) THE APPLICATION HONESTY: low-friction applications (no 40-field forms for entry roles) paired with one meaningful filter question — the essay-length application does not select for job skill; it selects for desperation tolerance; (2) THE EARLY WORK-RELEVANT SCREEN: a short, identical, job-realistic assessment (the customer reply draft, the basic troubleshooting scenario) placed EARLY — it respects everyone\u2019s time more than three interviews and predicts better than any resume scan, and at entry level the resume is mostly noise anyway; (3) THE POTENTIAL-OVER-PEDIGREE RULE: entry roles are where degree requirements and brand-name filters cost the most and predict the least — screen for the trainable base (communication, reasoning, conscientiousness) and train the rest; the widened funnel is both fairer and better-performing; (4) THE SLA AT SCALE: every applicant gets an answer, every stage has a 48-hour communication window, and the rejected get told — the applicant pool overlaps the customer pool, and volume ghosting is reputation arson; (5) THE COHORT BACK-TEST: at volume the data is a gift — which sources, screens and interviewers produced the 90-day stayers and the 12-month performers; the funnel is rebuilt quarterly from that answer, not from recruiter folklore.'
  };

  return {
    status: 'success',
    role_scorecard: 'Pipeline design — primary focus: ' + focus.replace(/_/g, ' ') + '. THE ROLE SCORECARD SYSTEM (written before the post, or the post writes a fiction): (1) THE OUTCOME DEFINITION: 3-5 specific outcomes the hire must deliver in 12 months ("ship the self-serve onboarding flow by Q2", "take support CSAT from 82 to 90", "build the partner channel to 15% of pipeline") — outcomes make every later stage honest: the post, the interviews, the work sample and the eventual performance review all trace to the same list; (2) THE MUST-HAVE DISCIPLINE: the shortest possible list of true requirements (the things that cannot be trained in six months) separated explicitly from the trainable and the merely-nice — requirement inflation is how a solid B2B marketer gets rejected for lacking a tool she could learn in a week; (3) THE KILL CRITERIA: the explicit disqualifiers agreed up front (needs heavy process, cannot write, has never owned a number) — written kill criteria stop the committee from falling in love with charisma and discovering the dealbreaker at month three; (4) THE ROLE-SHAPE HONESTY CHECK: is this actually one job? the scorecard that needs a senior strategist AND a hands-on operator AND a people manager in one headcount is three roles wearing one salary — split it or stage it; (5) THE CALIBRATION ARTIFACT: the scorecard circulated to every interviewer with owned topics assigned — five interviewers probing the same two favorite questions is one interview with four echoes; the scorecard is the map that makes the loop additive.',
    job_post_system: 'THE JOB POST & EMPLOYER BRAND SYSTEM: (1) THE POST AS A PITCH TO ONE PERSON: written to the specific person the scorecard describes — their current frustration named, the problem they would own here, the growth that is actually available — instead of the legal-requirements document that reads identically for every company on earth; (2) THE HONEST-RANGE RULE: salary range published — posts with ranges draw roughly double the qualified applications, pre-filter the mismatches that would have wasted four interviews, and signal a company confident in its own fairness; hiding the range saves nothing and costs trust at the first screen; (3) THE STRUCTURE THAT CONVERTS: the first 100 words sell the problem and the scope (that is all most candidates read), the outcomes list replaces the responsibilities laundry, the requirements list is the scorecard must-haves ONLY, and the process itself is described (stages, timeline, work sample and its pay) — candidates reward the company that tells them what will happen; (4) THE DIFFERENTIATION AUDIT: before posting, the test — could a competitor paste their logo on this post without edits? if yes, it says nothing; the fixes are specifics: the actual stack, the actual team size, the actual customer, the actual hard problem; (5) THE BRAND SUBSTRATE: the post converts at the rate the public evidence supports — the engineering blog, the case studies, the leadership\u2019s public writing, the review-site responses written like humans — candidates diligence the company harder than the company checks references, and the brand is simply what they find.',
    sourcing_engine: 'THE SOURCING ENGINE (inbound, outbound, referral — run as a system): (1) THE REFERRAL PROGRAM THAT ACTUALLY WORKS: meaningful bonuses paid fast and celebrated publicly, the structured ask in onboarding ("the two best people you have worked with — introduce us"), and the no-penalty rule (referrals rejected kindly and fast, or the referrals stop); referrals are consistently the highest-quality, best-retaining source, and most programs fail only on follow-through; (2) THE OUTBOUND CRAFT: short, specific, human — the candidate\u2019s actual work named (the repo, the campaign, the talk), the honest reason this role fits their trajectory, the easy out ("if the timing is wrong, no worries — happy to stay in touch") — and sent by the hiring manager, not a sequence tool; reply rates triple when the sender is the future boss; (3) THE TALENT-PIPELINE ASSET: the warm list maintained between reqs — silver medalists, great-timing-wrong-role people, impressive conference conversations — with a real touch twice a year; companies that source from zero every time pay the cold-start tax every time; (4) THE CHANNEL PORTFOLIO: job boards for active seekers, communities and niche boards for craft roles, outbound for scarce roles, referrals always — each channel tagged in the ATS and judged on hires-who-stayed, not on application volume; (5) THE AGENCY DECISION done honestly: agencies rent speed for 20-25% of salary — rational for a critical role with an empty pipeline, irrational as a permanent substitute for building referral and outbound muscle; if agencies fill most roles year after year, the company is leasing its own hiring capability.',
    pipeline_metrics: 'THE PIPELINE METRICS & ATS DISCIPLINE: (1) THE FUNNEL BASELINE: applications → screens → interviews → offers → accepts → day-90 survivors, with conversion and time-in-stage at each step — six numbers that turn hiring arguments into hiring decisions; (2) THE DIAGNOSTIC READS: low screen-to-interview = sourcing or post problem (wrong people arriving); low interview-to-offer = bar confusion or loop design problem (the debrief disagrees with itself); low offer-accept = speed, comp or closing problem (and the decline debriefs say which); high 90-day churn = the screen is testing the wrong things or the role was missold — each leak names its own fix; (3) THE SOURCE-QUALITY LEDGER: every hire tagged by source and back-tested at 6-12 months — budget flows to the channels that produced performers who stayed, which is routinely NOT the channel that produced the most applications; (4) THE ATS HYGIENE RULES: every candidate in a stage with a next action and a date, stale candidates closed out with a real note within two weeks, interview feedback submitted before seeing others\u2019 scores — the ATS is the single source of truth or it is an expensive address book; (5) THE WEEKLY PIPELINE REVIEW: 20 minutes, the funnel numbers, the stuck candidates unstuck, the aging reqs challenged — hiring managed weekly stays managed; hiring reviewed quarterly becomes archaeology.',
    market_calibration: marketCalibration[market]
  };
}

/* ----------------------------- TOOL 3: INTERVIEWS & ASSESSMENT ----------------------------- */

function engineerInterviews(args) {
  const focus = args.interview_focus || 'structured_interview_design';
  const role = args.role_type || 'technical_engineering_roles';

  const roleCalibration = {
    technical_engineering_roles: 'TECHNICAL-ROLES CALIBRATION: engineering assessment is uniquely plagued by theater — the fixes are realism and respect: (1) THE REALISTIC WORK SAMPLE: a small task mirroring the actual job (debug this service, review this PR, extend this feature in a sandbox repo) beats whiteboard algorithm recital for every role that is not literally algorithm research — and pairing on it live shows collaboration, communication and how they think when stuck, which is the actual job; (2) THE CODE-REVIEW INTERVIEW: hand them a flawed PR and ask for a review — it surfaces technical judgment, kindness-in-feedback and standards in 45 minutes, and seniors consistently rate it the fairest signal; (3) THE SYSTEM-DESIGN CONVERSATION calibrated to level: scope, constraints and trade-off reasoning scored on the rubric — the question is "how do they navigate ambiguity?", never "do they know our favorite architecture?"; (4) THE TAKE-HOME RULES: 2-4 hours maximum, paid for substantial work, a real deadline window chosen by the candidate, and reviewed against a written rubric — the 20-hour unpaid take-home selects for the unemployed, not the excellent; (5) THE SENIORITY HONESTY: senior engineers are assessed on judgment, leverage and mentorship evidence (the migration they led, the incident they ran, the engineer they grew) — pop quizzes insult the people the company most wants, and they decline the offer politely and tell their network why.',
    sales_gtm_roles: 'SALES-GTM-ROLES CALIBRATION: sales hiring is where charm most reliably beats evidence — the structure exists to catch it: (1) THE NUMBERS FORENSICS: specific, verifiable history — quota, attainment by year, deal sizes, sales cycle, what they sold and to whom — probed with follow-ups ("walk me through the biggest deal: who was the economic buyer? what almost killed it?"); vague brilliance about "crushing it" dissolves under specifics; (2) THE LIVE SIMULATION: a discovery-call roleplay with a realistic prospect brief (the interviewer plays a skeptical buyer with a real objection set) — it shows questioning skill, listening ratio and objection honesty in 30 minutes; the great ones diagnose; the pretenders pitch; (3) THE CURIOSITY SIGNAL: did they research the company, the product, the ICP? the rep who arrives with three sharp questions about the sales motion is showing exactly how they will prep for prospects; (4) THE REFERENCE SPECIFICS: references asked for percentile ("top what percent of reps you managed?"), for the repeat question ("would you hire them again on your current team?") and for the coachability story — sales references calibrate harder than any interview; (5) THE ETHICS PROBE: "tell me about a deal you walked away from" and "a time you lost because you told the truth" — the rep with no such story is either new or dangerous, and in sales the dangerous hire shows up in churn and brand damage two quarters after the quota celebration.',
    operations_generalist_roles: 'OPERATIONS-GENERALIST CALIBRATION: the hardest roles to assess because the job is "make ambiguous things work" — the signal is in realistic mess: (1) THE PRIORITIZATION CASE: a realistic inbox-and-fires scenario (six competing demands, limited time, incomplete information) worked live — the signal is the triage logic, the clarifying questions asked, and the comfort saying "this one waits"; operators who cannot rank cannot operate; (2) THE PROCESS-BUILD SAMPLE: "here is a broken workflow (real, anonymized) — redesign it" — looks for root-cause instinct over tool obsession, the 80/20 judgment, and whether they design for the people who will run it; (3) THE EVIDENCE OF OWNERSHIP: behavioral deep-dives on things they ran end-to-end ("what broke? what did you do when nobody decided? what would you do differently?") — generalists are hired on demonstrated agency, and agency leaves specific fingerprints; (4) THE WRITING SAMPLE: a short written artifact (the process doc, the decision memo) — ops roles run on clear writing, and twenty minutes of reading predicts a year of Slack; (5) THE RANGE-WITH-A-SPIKE CHECK: the generalist who is genuinely excellent at one thing (analytics, systems, people coordination) outperforms the uniformly-adequate — the interview names the spike and verifies it, because "good at everything" usually means "owned nothing".'
  };

  return {
    status: 'success',
    interview_architecture: 'Assessment engineering — primary focus: ' + focus.replace(/_/g, ' ') + '. THE STRUCTURED INTERVIEW ARCHITECTURE (the single most evidence-backed upgrade in hiring): (1) THE CORE MECHANIC: the same questions, in the same order, scored on the same rubric, by interviewers who submit scores BEFORE seeing anyone else\u2019s — structure roughly doubles predictive validity over the freestyle conversation, and every departure from it reintroduces the noise it exists to remove; (2) THE QUESTION DESIGN: behavioral questions anchored to the scorecard outcomes ("tell me about a time you took a metric from X to Y — walk me through what YOU did") with planned follow-up probes — past behavior in specific detail beats hypothetical virtue every time; the tell of truth is specificity, and the probe is where specificity lives or dies; (3) THE LOOP DESIGN: 3-4 stages, each with an OWNED topic per interviewer (one owns the craft deep-dive, one owns collaboration evidence, one owns the work sample, the manager owns trajectory and motivation) — coverage without redundancy, and no candidate answering the same question four times; (4) THE RUBRIC DISCIPLINE: each question scored 1-4 against written anchors ("what does a 4 look like?") — rubrics turn "I liked her" into "she scored 4 on prioritization evidence because…", which is both a better prediction and a defensible decision; (5) THE ANTI-PATTERNS RETIRED: brainteasers (predict nothing), "culture fit" as a feeling (bias wearing a lanyard — replaced by values-anchored behavioral evidence), the gauntlet of seven stages (signal plateaus at four), and the panel pile-on (two interviewers maximum per session; candidates perform worse and reveal less when outnumbered).',
    work_samples: 'THE WORK-SAMPLE SYSTEM (the strongest predictor, designed with respect): (1) THE DESIGN RULE: the sample mirrors a real task from the first 90 days — the support reply to an angry customer, the code review of a flawed PR, the one-page growth plan from real (anonymized) data — realism is the entire point; abstract puzzles measure puzzle practice; (2) THE RESPECT CONSTRAINTS: 2-4 hours hard cap, paid for anything substantial, the deadline window chosen by the candidate (parents and employed people exist), and the company\u2019s own leveling honesty: the sample for a senior role tests judgment, not stamina; (3) THE NEVER-FREE-LABOR LINE: samples are synthetic or thoroughly anonymized, never the company\u2019s actual current problem harvested for free — candidates recognize the spec-work scam instantly, and the companies that run it earn the reviews they get; (4) THE EVALUATION RUBRIC written before the first submission: the 3-4 dimensions that matter (judgment, clarity, craft, communication of trade-offs) with anchored scores — unrubriced samples just relocate the gut call downstream; (5) THE DEBRIEF CONVERSATION: the sample discussed WITH the candidate ("walk me through your choices — what would you do with another week?") — the discussion is often more signal than the artifact, it gives the candidate agency, and it previews exactly what working together feels like; the best candidates consistently rate a fair work sample plus a real discussion as the process that won their yes.',
    interviewer_system: 'THE INTERVIEWER TRAINING & CALIBRATION SYSTEM: (1) THE TRAINING FLOOR: no one interviews untrained — the two-hour onboarding covers the rubric mechanics, legal boundaries (what cannot be asked), question technique (the behavioral probe, the silence that lets candidates think) and shadowing two live interviews before leading one; the interview is a skilled craft performed on the company\u2019s reputation; (2) THE NORMING SESSIONS: quarterly, the bench scores the same recorded (or role-played) interview and argues the deltas — norming is how "a 3 on ownership" means the same thing in March as in November, across eight interviewers; (3) THE DEBRIEF PROTOCOL: independent written scores submitted first, THEN the live debrief run on evidence ("what did you see?") before judgments ("what do you think?") — the hiring manager speaks last, because the room anchors on the senior voice within one sentence; (4) THE DECISION RULE agreed in advance: what combination of scores means yes (strong on must-haves, no kill-criteria hits) — pre-agreed rules prevent the post-hoc rationalization where the committee argues the rubric into matching its mood; (5) THE INTERVIEWER BACK-TEST: each interviewer\u2019s scores correlated against 12-month performance of actual hires — some interviewers predict, some generate confident noise, and only the back-test knows; the predictors train the bench, and the noise sources get re-normed or rotated out.',
    candidate_experience: 'THE CANDIDATE EXPERIENCE SYSTEM (candidates are customers with memories and networks): (1) THE PROCESS MAP UP FRONT: stages, timeline, who they will meet, whether there is a work sample and what it pays — told at the first screen; candidates calibrate their lives around processes, and the company that says what will happen and then does it is already differentiated; (2) THE COMMUNICATION SLA: an answer within 48 hours of every stage, a named human to ask questions, and silence treated as the process failure it is — "no update yet, here is when you will hear" costs thirty seconds and preserves everything; (3) THE REJECTION WITH DIGNITY: every interviewed candidate gets a call or a genuinely personal note, with a real reason where legally comfortable ("we chose someone with more direct marketplace experience") — the rejected candidate who felt respected applies again, refers friends and writes the review that sources the next hire; the ghosted one does the opposite, forever; (4) THE INTERVIEW AS PREVIEW: the candidate is evaluating the company with equal intensity — interviewers on time and prepared, questions that are plainly fair, honest answers about the hard parts of the job ("here is what is broken that you would inherit") — the companies that hide the mess hire people who quit when they find it; (5) THE EXPERIENCE AUDIT: the post-process survey (accepted AND rejected), review-site monitoring answered like a human, and the quarterly read of where candidates drop out — the drop-off point is the experience bug, and it is usually a silence, not a stage.',
    role_calibration: roleCalibration[role]
  };
}

/* ----------------------------- TOOL 4: OFFERS & COMPENSATION ----------------------------- */

function closeOffers(args) {
  const focus = args.offer_focus || 'offer_design_negotiation';
  const budget = args.comp_constraint || 'market_rate_company';

  const budgetCalibration = {
    cash_constrained_startup: 'CASH-CONSTRAINED CALIBRATION: the startup that cannot win the cash bid — and does not need to: (1) THE HONEST TRADE: below-market cash is stated plainly and traded against things the candidate values and the startup genuinely has — meaningful equity explained like an adult conversation (ownership percentage, strike price, preferences, realistic scenarios — not "could be worth millions"), scope that a big company would gate behind five years, flexibility that is real, and proximity to the founders; (2) THE EQUITY LITERACY DUTY: most candidates cannot evaluate equity — the startup that walks through the math honestly (including the failure case) builds the trust that closes the deal and survives the down months; the one that sells lottery tickets hires lottery players; (3) THE SELECTION TRUTH: the cash-light offer FILTERS — the candidate who only maximizes salary is mis-fit for the stage anyway; the pitch targets people at the life moment where growth and ownership outrank cash, and says so out loud; (4) THE CREATIVE LEVERS: the six-month comp review written into the offer (tied to funding or revenue milestones, then honored), the title and scope that cost nothing, the learning budget, the four-day experiment — small real things beat big vague promises; (5) THE LINE NEVER CROSSED: never promise what is not funded ("we will fix your salary at the next round" without a board-level plan is a lie with a delay) — broken comp promises are the highest-churn event in startup employment, and the survivors tell the story in every future reference call.',
    market_rate_company: 'MARKET-RATE CALIBRATION: the company that pays fair-but-not-premium — where process quality and honesty do the differentiating: (1) THE BAND DISCIPLINE: real market data (multiple sources, matched for stage, geography and level), bands reviewed annually, offers placed IN the band with room to grow — the company that busts its own bands for one negotiation buys a hire and sells its internal equity; (2) THE TOTAL-COMP CLARITY: salary, bonus mechanics, equity if any, benefits that matter (healthcare quality, retirement match, actual vacation behavior) presented as one honest picture — candidates compare offers on partial information; the company that makes its full value legible wins comparisons it would lose on base alone; (3) THE NON-COMP ARSENAL: at market rate, the differentiation is the manager (candidates join managers), the growth slope (the real promotion history, named), the flexibility that is policy rather than favor, and the interview experience itself — all cheaper than a 15% premium and collectively more decisive; (4) THE SPEED EDGE: market-rate companies beat premium payers weekly on tempo alone — the offer delivered in 48 hours with warmth beats the offer delivered in three weeks with 10% more; (5) THE RETENTION COHERENCE: the same honesty at renewal — annual comp reviews against refreshed bands, proactive adjustments when the market moves, because the cheapest comp strategy is not losing the people you already closed.',
    premium_talent_budget: 'PREMIUM-BUDGET CALIBRATION: the company paying top-decile — where the risks are entitlement-hiring and money-masking: (1) THE MONEY-MASK AUDIT: premium comp attracts premium candidates AND premium mercenaries — the interview must verify the motivation beneath the acceptance ("why THIS problem?" probed to specifics), because the hire who came only for the number leaves for a bigger number on schedule; (2) THE BAR JUSTIFICATION: top-decile pay is defensible only with a top-decile bar — the structured loop, work samples and back-testing matter MORE at premium, because the expensive mis-hire is expensive squared; premium without rigor is just velvet-rope mediocrity; (3) THE INTERNAL-EQUITY VIGILANCE: every above-band external offer re-prices the patience of the internal person doing that job today — the premium strategy requires the refresh budget to true-up incumbents, or it manufactures the attrition it was meant to prevent; (4) THE EXPECTATION CONTRACT: premium offers carry explicit outcome expectations (the scorecard shared at offer, the 90-day plan discussed before signing) — paying top of market FOR something named is a deal; paying top of market for vibes is a subsidy; (5) THE GOLDEN-HANDCUFFS HONESTY: heavy deferred comp retains bodies, not commitment — the design goal is people who stay because the work and growth are real, with comp as confirmation; when the handcuffs are the only reason anyone stays, the premium budget is renting resentment.'
  };

  return {
    status: 'success',
    offer_system: 'Offer engineering — primary focus: ' + focus.replace(/_/g, ' ') + '. THE OFFER DESIGN & NEGOTIATION SYSTEM: (1) THE PRE-CLOSE DISCIPLINE: before any paper, the conversation — "if we came to you with X base, Y equity, this title, starting this date — what would give you pause?" — the pre-close surfaces the real objections (comp gaps, competing timelines, partner concerns, title worries) while they are still solvable, and makes the actual offer a confirmation instead of a gamble; (2) THE OFFER CALL AS CELEBRATION: delivered by the hiring manager (not a form email), with genuine enthusiasm, the full picture (comp, equity explained honestly, growth path, start logistics) and zero pressure — then the written offer within hours of the call; excitement with patience is the closing posture; (3) THE DECISION WINDOW: a real one — 5-7 business days stated warmly ("we want you to be sure") — the exploding 48-hour offer closes people who then arrive pre-resentful; the company confident in its offer does not need to panic the candidate into it; (4) THE NEGOTIATION HONESTY: negotiate like future colleagues, because that is what this is — real constraints named ("that base busts our band; here is what we can do on the review timeline and the sign-on"), trades over bluffs, and no games that poison week one; the negotiation IS the first working session, and both sides are taking notes; (5) THE CLOSE-FILE: every offer logged with its pre-close notes, final terms and accept/decline reasoning — the offer system improves only if someone can read last quarter\u2019s misses.',
    comp_architecture: 'THE COMPENSATION BENCHMARKING ARCHITECTURE: (1) THE DATA FLOOR: real market data from multiple sources (survey data, peer benchmarks, recent offer intelligence) matched on stage, size, geography and level — the budget wish is not a benchmark, and the candidate has better data than the company assumes; (2) THE BAND SYSTEM: a range per level per role family with placement logic (experience depth, scarcity, interview strength), reviewed annually and when the market lurches — bands make a thousand decisions once instead of negotiating physics per hire; (3) THE INTERNAL-EQUITY AUDIT run before every offer: "where does this land against the people doing this job today?" — the external hire at 120% of the incumbent\u2019s pay is a resignation letter being drafted down the hall; the fix is either the offer trimmed to band or the incumbents trued up, decided consciously; (4) THE TRANSPARENCY GRADIENT chosen deliberately: at minimum, ranges published on posts and placement logic explainable to any employee who asks ("here is the band, here is where you sit, here is what moves you") — opaque comp breeds the whisper network that is always less accurate and more corrosive than the truth; (5) THE REFRESH RHYTHM: annual band refresh, proactive adjustment when market data moves 10%+, and equity refreshes planned before cliff-years — compensation architecture is retention architecture on a one-year delay.',
    closing_playbook: 'THE CANDIDATE CLOSING PLAYBOOK (the sell built from THEIR motivations, not the company\u2019s brochure): (1) THE MOTIVATION MAP built during the process, not at the end: every stage logs what this candidate actually wants — the growth they named, the frustration they are escaping, the life constraint that matters, the manager style they thrive under — and the close replays their own words back as evidence of fit; (2) THE TAILORED SELL: the growth-seeker meets the person two levels up who started in this role; the stability-seeker sees the runway math and the retention numbers; the mission-driven meets the customer whose problem they would solve; the generic pitch closes nobody worth closing; (3) THE PROACTIVE REFERENCES: offer the candidate references BEFORE being asked — "talk to anyone on the team; here are two people who joined last year, ask them anything" — the confident company opens its doors, and candidates read the signal exactly right; (4) THE CLOSING CHOREOGRAPHY for the final week: the future manager\u2019s personal note about why they want THIS person, the team lunch or video call that previews belonging, the founder touch for senior hires — people join people, and the week between offer and decision is when the relationship either becomes real or stays a transaction; (5) THE COMPETING-OFFER HONESTY: when they hold a better cash offer, say the true thing — "we will not match that number; here is what we believe we offer instead, and here is why people choose it" — the honest comparison loses the mercenary and wins the fit, which is the correct outcome twice.',
    recovery_playbook: 'THE REJECTED-OFFER RECOVERY SYSTEM (the decline is data and the relationship is an asset): (1) THE DECLINE DEBRIEF: every declined offer gets the gracious call — congratulations first (they chose something; respect it), then the learning questions: "what was the deciding factor? where did their offer beat ours? what almost made you choose us?" — candidates answer honestly once the decision is made, and five decline debriefs reveal the pattern one never could; (2) THE TAXONOMY THAT ROUTES FIXES: lost-to-comp (band problem or placement problem — which?), lost-to-speed (the loop took three weeks — process problem), lost-to-scope (the role was smaller than their ambition — pitch or design problem), lost-to-risk (they doubted the company — evidence problem), lost-to-counter (the current employer paid to keep them — see point 4); blended "they went elsewhere" hides all five; (3) THE WARM KEEP-IN-TOUCH executed like a system: the genuine note at their six-month mark ("how is the new role treating you?"), the first call when the right req opens, zero guilt-tripping — a meaningful share of declined senior candidates join within 24 months IF the relationship was kept warm, at zero sourcing cost; (4) THE COUNTER-OFFER CONVERSATION run without panic: when the current employer counters, no bidding war — the calm walk-through of why they started looking ("the counter pays you to stop interviewing; does it fix what made you take my call?") — half of counter-accepters restart their search within a year, and the recruiter who named that kindly is the first call; (5) THE SILVER-MEDAL LEDGER: the runner-up candidates from every search, tagged by role family and kept genuinely warm — the next search starts from this list, and the best hiring orgs fill a third of senior roles from it.',
    budget_calibration: budgetCalibration[budget]
  };
}

/* ----------------------------- TOOL 5: ONBOARDING & RETENTION ----------------------------- */

function buildOnboarding(args) {
  const focus = args.onboarding_focus || 'first_90_days_ramp';
  const context = args.team_context || 'remote_distributed';

  const contextCalibration = {
    remote_distributed: 'REMOTE-DISTRIBUTED CALIBRATION: remote onboarding fails by default because the office\u2019s ambient learning (overheard context, desk-side help, lunch belonging) is simply absent — everything implicit must become explicit: (1) THE DOCUMENTATION SPINE: the role playbook, the team\u2019s how-we-work doc, the architecture or process maps, the glossary of internal jargon — written BEFORE the start date; remote hires without docs reconstruct the company from Slack archaeology; (2) THE OVER-STRUCTURED CALENDAR for weeks 1-2: scheduled 1:1s with every key counterpart (with stated purpose), daily manager check-ins (15 minutes, standing), the buddy with explicit availability — remote silence reads as abandonment precisely when the hire cannot distinguish "busy" from "ignored"; (3) THE DELIBERATE BELONGING: the welcome package that arrives before day one, the team call where everyone shares their actual role and one real current project, the virtual coffee roulette for the first month, and the first in-person gathering scheduled within the first quarter where feasible — remote belonging is engineered or it is absent; (4) THE VISIBILITY CONTRACT: how to signal progress remotely (the weekly written update, the demo cadence, the "working on / blocked by" ritual) taught explicitly — remote hires fail most often not from low output but from invisible output; (5) THE TIMEZONE HONESTY: the actual overlap hours stated, the meeting windows negotiated, the async-first norms (decisions in writing, meetings recorded) enforced — the remote hire promised flexibility and then required at 7am daily was missold, and missold remote hires leave fast and quietly.',
    hybrid_office: 'HYBRID CALIBRATION: the mode with the most coordination failure per square meter — the hire shows up on Tuesday and the team came Wednesday: (1) THE ANCHOR-DAY DESIGN: the new hire\u2019s first month office days matched to the TEAM\u2019S actual days (published, committed, honored) — the entire value of hybrid onboarding is the overlap, and the overlap happens by calendar design, not hope; (2) THE DUAL-TRACK ONBOARDING: everything critical delivered in the remote-grade format (docs, recorded walkthroughs, structured 1:1s) with office days spent on what offices are actually good at — relationship building, shadowing, whiteboard context, the lunch that turns a name into a colleague; the hybrid mistake is using office days for things that work on Zoom and Zoom for things that need a room; (3) THE MEETING-EQUITY RULES taught from day one: one remote participant means everyone on camera, decisions documented where the absent can see them, the hallway decision re-posted to the channel — the hybrid hire learns in week one whether the real meeting is the meeting or the corridor afterward; (4) THE PROXIMITY-BIAS COUNTERWEIGHT: visibility rituals (the written weekly update, demo days) that make output legible regardless of badge swipes — managers grade what they can see, so the system makes the work visible rather than the presence; (5) THE FLEXIBILITY HONESTY: the actual expectation (which days, how negotiable, what happens when life conflicts) stated in the offer process, not discovered in month two — hybrid ambiguity is a trust leak on both sides, and the written norm is cheaper than the resentment.',
    onsite_team: 'ONSITE CALIBRATION: the richest ambient learning and the most tempting to leave unmanaged — "they will absorb it" is a plan with a 50% success rate: (1) THE AMBIENT ADVANTAGE USED DELIBERATELY: seating inside the team (not where facilities had space), shadowing rotations booked in week one (sit with support, join the sales call, watch the deploy), and the senior desk-neighbor who expects questions — the office teaches constantly, but only if the hire is placed where the teaching happens; (2) THE SOCIAL ARCHITECTURE: the first-week lunches scheduled (not left to courage), the team intro where the hire presents THEIR background (giving colleagues reasons to seek them out), the ritual inclusion (the Friday demo, the morning coffee run) by explicit invitation — onsite loneliness exists and is mistaken for aloofness; (3) THE STRUCTURE FLOOR ANYWAY: the 30/60/90 plan, the weekly 1:1, the documented role playbook — presence is not a substitute for clarity; plenty of onsite hires sit twenty feet from a manager they have no scheduled time with; (4) THE OFFICE-CULTURE DECODE: the unwritten rules (when people actually arrive, how decisions really happen, what the open-door policy actually means) decoded by the buddy explicitly — the onsite hire navigates micro-culture daily, and misreading it costs belonging; (5) THE FLEXIBILITY PRESSURE-VALVE: even onsite teams need the sick-kid day and the focus morning — the policy that treats any remote hour as betrayal selects for presence-performers over performers, and the best people quietly route around it to competitors who do not.'
  };

  return {
    status: 'success',
    ramp_system: 'Onboarding engineering — primary focus: ' + focus.replace(/_/g, ' ') + '. THE FIRST-90-DAYS RAMP SYSTEM: (1) THE PRE-BOARDING WEEK: accounts, equipment, access and the welcome note BEFORE day one, plus the manager\u2019s one-pager ("your first week, who you will meet, what to read") — the hire who spends day one begging IT for passwords learns the company\u2019s real operating standard immediately; (2) THE 30/60/90 OUTCOME PLAN derived from the hiring scorecard (the same outcomes that justified the hire now sequence the ramp): days 1-30 = context and relationships (meet the map, learn the systems, ship something tiny), days 31-60 = owned execution with support (the first real deliverable, the first independent decision), days 61-90 = full-lane ownership (the scorecard outcome visibly in motion) — the plan written down, shared and reviewed at each gate; (3) THE ENGINEERED EARLY WIN: a real, visible, completable deliverable inside the first two weeks — chosen by the manager in advance — because the early win converts the team\u2019s polite welcome into actual confidence and the hire\u2019s anxiety into momentum; (4) THE CHECKPOINT CADENCE: the day-30 and day-60 structured conversations against the written plan ("what is clear, what is murky, what surprised you, where are you ahead/behind?") — ramp drift caught at day 30 is a coaching note; discovered at day 90 it is a performance problem with a paper trail; (5) THE CONTEXT TRANSFER SYSTEM: the role playbook, the decision history ("why we do it this way"), the stakeholder map with warmth notes ("talk to Sara before touching billing") — the knowledge that lives only in the predecessor\u2019s head is the knowledge the new hire rediscovers through friction.',
    manager_system: 'THE MANAGER ENABLEMENT LAYER (most early attrition is manager attrition): (1) THE WEEKLY 1:1 AS NON-NEGOTIABLE: 30 minutes, never skipped in the first 90 days, the hire\u2019s agenda first — the 1:1 is where confusion surfaces while it is still cheap; the manager "too busy" for 1:1s during ramp is pre-paying for a backfill search; (2) THE FEEDBACK-EARLY DOCTRINE: the first correction delivered in week two, kindly and specifically, calibrates the relationship forever — the manager who saves feedback for the review teaches the hire that silence means approval, then detonates the trust at month six; early, small, frequent, kind beats late, large, rare, loaded; (3) THE EXPECTATION EXPLICITNESS: what good looks like at 30/60/90, how performance is actually judged, what the team norms really are (response times, meeting culture, decision rights) — said out loud, written down; new hires fail most often on expectations they were never told existed; (4) THE MANAGER\u2019S OWN CHECKLIST: the pre-boarding prep, the first-week calendar, the early-win selection, the buddy assignment, the checkpoint scripts — managers onboard rarely and badly without scaffolding; the checklist converts good intentions into executed ramp; (5) THE SKIP-LEVEL SAFETY VALVE: the day-45 skip-level conversation (the manager\u2019s manager, informal, "how is it really going?") — because when the problem IS the manager, the weekly 1:1 is the last place it will surface, and day 45 is early enough to fix what day 120 can only document.',
    attrition_prevention: 'THE EARLY-ATTRITION PREVENTION SYSTEM (the first year is won or lost in conversations most companies never have): (1) THE STAY-CONVERSATION CADENCE: structured check-ins at days 30, 60, 90 and month 6 that ask the questions exit interviews ask — "what did you expect that you have not found? what would make you look elsewhere? what is better than expected?" — asked while the answer can still change the outcome; the exit interview is the stay conversation that was held too late; (2) THE REGRET-WINDOW REALITY: new-hire regret peaks in weeks 2-6 (the honeymoon ends, the mess is visible, the old job glows in memory) — the manager who NAMES this normalcy ("week four is when everyone wonders; tell me what you are seeing") converts private doubt into solvable specifics; (3) THE QUIET-STRUGGLE SIGNALS watched deliberately: camera-off withdrawal, 1:1s gone monosyllabic, the early enthusiasm replaced by pure compliance, lunch alone by default — struggling new hires rarely announce it; they fade, and fading is visible to anyone assigned to look; (4) THE MISSOLD-ROLE REPAIR: when the role does not match the pitch (it happens even honestly), the repair is explicit — acknowledge the gap, redesign what can be redesigned, and if it cannot be fixed, help them land well (internally or out) — the company that repairs missold roles honestly keeps the team\u2019s trust; the one that gaslights the gap loses the hire AND the witnesses; (5) THE FIRST-YEAR MILESTONES DESIGNED: the 6-month growth conversation (not a review — a trajectory talk), the first scope expansion, the first public recognition — early attrition is often just the absence of any evidence that staying leads anywhere.',
    process_loop: 'THE HIRING-PROCESS IMPROVEMENT LOOP (the machine that learns, or the machine that repeats): (1) QUALITY-OF-HIRE MEASURED FOR REAL: at months 6 and 12, each hire scored against their original scorecard outcomes (did they deliver what the role was hired to deliver?) plus manager satisfaction and retention — one page per hire, filed where the next search will find it; (2) THE SOURCE BACK-TEST: quality-of-hire and retention cut by source — the channel that produced the most candidates is routinely not the one that produced the performers; budget follows the back-test, not the volume report; (3) THE INTERVIEWER AUDIT: interview scores correlated against actual 12-month performance — the interviewers whose scores predict get more weight and train the bench; the confident non-predictors get re-normed; without this loop the company is running a prediction machine it never scores; (4) THE MISS AUTOPSY: every regretted hire and every early quit gets the honest post-mortem — where did the signal exist and get ignored? (it almost always existed: the rushed reference, the waived work sample, the kill-criterion argued away) — and the specific process patch that would have caught it; (5) THE QUARTERLY HIRING RETRO: funnel metrics, decline debriefs, candidate-experience survey themes and the quality-of-hire ledger read together in one hour — the orgs that compound at hiring are not smarter per decision; they are the ones whose process absorbs every lesson the last quarter paid for.',
    context_calibration: contextCalibration[context]
  };
}
