import { motion } from 'framer-motion';
import { ExternalLink, Award, Info, Github, Download } from 'lucide-react';
import { lazy, Suspense, useEffect } from 'react';
import Section from './Section';
import ProjectPreview from './ProjectPreview';
import { staggerList, riseIn, headingIn } from '@/lib/motion';
import {
  Modal,
  ModalBody,
  ModalClose,
  ModalContent,
  ModalDeferred,
  ModalFooter,
  ModalTrigger,
} from '@/components/ui/animated-modal';

// Loaders are kept separate from the lazy components so a hover or press can
// warm the chunk (fetch + evaluate) before the modal ever opens.
const visualizerLoaders = {
  'latex-squiggly': () => import('./LatexSquigglyDemo'),
  'garmin-watch': () => import('./GarminWatchDemo'),
  'personal-website': () => import('./RoomLayersDemo'),
  'bayesquiz-sim': () => import('./BayesQuizSimulator'),
  'proofly': () => import('./ProoflyStackTracer'),
  'infinitics-8': () => import('./InfiniticsVisualizer'),
  'imc-prosperity': () => import('./IMCTradingSimulator'),
  'drw-crypto': () => import('./DRWPipelineVisualizer'),
  'diabetes-benchmark': () => import('./DiabetesBenchmarkDashboard'),
};

const visualizerMap = Object.fromEntries(
  Object.entries(visualizerLoaders).map(([id, load]) => [id, lazy(load)]),
);

const warmVisualizer = (id) => {
  const load = visualizerLoaders[id];
  if (load) load().catch(() => {});
};

// Phones have no hover, so a tap gives only ~90ms of warning: not enough for
// the chart bundle to evaluate before the modal wants it, which showed up as
// ~218ms of blocked main thread on a throttled device. Warming during idle
// moves that work off the interaction path entirely.
const warmAllVisualizers = () => {
  const connection = navigator.connection;
  if (connection && (connection.saveData || /2g/.test(connection.effectiveType ?? ''))) {
    return undefined;
  }

  const run = () => Object.keys(visualizerLoaders).forEach(warmVisualizer);

  if (typeof window.requestIdleCallback === 'function') {
    const handle = window.requestIdleCallback(run, { timeout: 2500 });
    return () => window.cancelIdleCallback(handle);
  }
  const timer = window.setTimeout(run, 1200);
  return () => window.clearTimeout(timer);
};

const projects = [
  {
    id: 'latex-squiggly',
    title: 'LaTeX Squiggly',
    logo: '/images/latex-squiggly-mark.png',
    description: 'A macOS, Windows and Chrome tool that turns LaTeX into Unicode as you type. Type \\alpha, press space, and it becomes α in any app, as real text rather than an image. Covers 202 symbols plus superscripts, subscripts, fractions, roots and binomials.',
    impact: 'Published on the Chrome Web Store with 750+ installs. One Swift engine ported to C# and JavaScript, checked against the same 2,030 test fragments.',
    tags: ['Swift', 'C# / .NET', 'Chrome Extension', 'Cross-Platform'],
    github: 'https://github.com/SuperWalrus01/LaTeX-Squiggly',
    download: 'https://github.com/SuperWalrus01/LaTeX-Squiggly/releases',
    installs: '750+ installs',
    store: { name: 'Chrome Web Store', url: 'https://chromewebstore.google.com/detail/ojpadebobipacpolocdfolelplfinanb' },
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          <strong>Published on the Chrome Web Store, with 750+ installs.</strong> It is open source and made for
          maths students who want to type maths inline. You can't paste LaTeX into Slack, an email subject or a comment box. LaTeX Squiggly lets
          you type it anyway: type <code>\alpha</code> and press space, and the letters you just
          typed become α, right where you typed them. <code>$x^2$</code> becomes x²,{' '}
          <code>\frac{'{3}{7}'}</code> becomes ³⁄₇, and <code>\mathbb{'{R}'}</code> becomes ℝ. The
          result is ordinary Unicode, so it survives copy and paste into anything. It runs as a
          menu bar app on macOS, a tray app on Windows and a Chrome extension.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Design principles</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Never corrupt text. In a .tex file or on Overleaf, <code>\alpha</code> has to stay{' '}
            <code>\alpha</code>, so it stays quiet in TeX editors, code editors, terminals and
            LaTeX websites, and on ordinary typing that happens to contain a backslash, like a
            Windows file path.
          </li>
          <li>
            Be honest. When something has no exact Unicode form, it either uses a clearly flagged
            approximation or leaves the text as typed and explains why. It never produces a
            half-converted result.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Engineering</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            One engine, three platforms, checked to agree. The conversion engine is written in
            Swift; the Windows (C#) and Chrome (JavaScript) versions are ports whose symbol tables
            are generated from the Swift engine. All three must give identical answers on the same
            2,030 test fragments, down to how many characters to delete.
          </li>
          <li>
            System-level text replacement: an event tap and the Accessibility API on macOS, and a
            low-level keyboard hook on a dedicated thread on Windows, so it can never slow down
            typing across the system.
          </li>
          <li>
            Safe replacement in the browser. The extension confirms the text in front of the cursor
            matches what was typed before deleting anything, and works in plain text boxes and in
            rich editors built on ProseMirror, Lexical and Quill.
          </li>
          <li>
            Private by design. It keeps only the last few keystrokes, in memory, and clears them on
            every click. None of the three versions makes a network request.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">In use</h4>
        <video
          className="w-full aspect-video rounded-xl bg-gray-900 shadow-sm"
          src="/videos/latex-squiggly-demo.mp4"
          poster="/videos/latex-squiggly-demo-poster.jpg"
          controls
          playsInline
          preload="metadata"
        >
          Your browser can't play this video.{' '}
          <a href="/videos/latex-squiggly-demo.mp4">Download it instead</a>.
        </video>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Try it</h4>
        <p>
          The{' '}
          <a
            href="https://superwalrus01.github.io/LaTeX-Squiggly/#try"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            project website
          </a>{' '}
          has a live demo that behaves exactly like the app, with nothing to install. Downloads for
          macOS and Windows are on the{' '}
          <a
            href="https://github.com/SuperWalrus01/LaTeX-Squiggly/releases"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            GitHub releases page
          </a>
          , and the Chrome extension is on the{' '}
          <a
            href="https://chromewebstore.google.com/detail/ojpadebobipacpolocdfolelplfinanb"
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-700 underline underline-offset-2 hover:text-primary-800"
          >
            Chrome Web Store
          </a>
          .
        </p>
      </>
    ),
  },
  {
    id: 'garmin-watch',
    title: 'Garmin Watch Face',
    description: 'A watch face for my Garmin fēnix 7 Pro that shows live buses between Coventry and the University of Warwick next to my calendar. One look tells me how long until the bus, when it gets me there, and what I have on next.',
    impact: 'Published on the Connect IQ Store. Its server cuts a live feed of over a megabyte down to fit in 8 KB, with 145 automated tests.',
    tags: ['Monkey C', 'Python', 'Garmin Connect IQ', 'Vercel'],
    store: { name: 'Connect IQ Store' }, // add url when there is a link to the listing
    github: null, // the repository is private
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          <strong>Published on the Connect IQ Store.</strong> Checking a bus app means taking out a phone. This puts the answer on my wrist: a coloured bar
          with the route, the minutes to go and the time I would arrive, and under it the next event in
          my calendar with a countdown. A second app, Bus Board, lists every stop and route I use on one
          screen.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Design principles</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Be honest about the data. A live prediction fills the bar, a timetabled bus only outlines it, and
            old data turns it grey and says how many minutes old it is.
          </li>
          <li>
            Readable in a glance. Each main route has its own colour, and the watch picks whichever bus gets me
            there first unless I choose one myself.
          </li>
          <li>
            Easy on the battery. The screen redraws once a minute, and the watch only asks for new times often
            when I am likely to be travelling.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Engineering</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            The live feed from Transport for West Midlands is over a megabyte, and a watch face can only take in
            about 8 KB. A Python server on Vercel reads the feed, keeps the few buses that matter, and sends
            the watch a tiny summary.
          </li>
          <li>
            The feed doesn't say which direction a bus is going, so the server works it out from the published
            timetable, which a daily job keeps up to date.
          </li>
          <li>
            Changes are planned too: if I need two buses, the first one only appears if it arrives in time to
            catch the second.
          </li>
          <li>
            My university timetable lists a lecture twice when it has an overflow room. The server merges the
            copies, flags real clashes, and combines the result with my personal calendar.
          </li>
          <li>
            If the live feed goes down, the server falls back to its last good answer or the timetable, and
            marks it. A daily check emails me if something breaks.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Try it</h4>
        <p>The demo below follows the watch face's real layout, with made-up times.</p>
      </>
    ),
  },
  {
    id: 'personal-website',
    title: 'Personal Website',
    description: 'A portfolio you walk through. It is a 3D model of my actual room: you come in through the door, my projects run on the monitor, my skills are in the wardrobe and I wave back from the mirror. If you got here through the door, you are looking at it right now.',
    impact: 'About 500,000 triangles in a download of about 4 MB, running in an ordinary browser with nothing to install.',
    tags: ['Three.js', 'TypeScript', 'Astro', 'React', 'GLSL'],
    github: null, // no public repository
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          Most portfolios are a page you scroll. I wanted one you visit, so I modelled my room and put each part
          of my work where it belongs: books for my studies, trophies for my results, and working screens for my
          projects and clubs. Press an object to pick it up and turn it around.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Take the tour</h4>
        <video
          className="w-full aspect-video rounded-xl bg-gray-900 shadow-sm"
          src="/videos/room-tour.mp4"
          poster="/videos/room-tour-poster.jpg"
          controls
          playsInline
          preload="metadata"
        >
          Your browser can't play this video.{' '}
          <a href="/videos/room-tour.mp4">Download it instead</a>.
        </video>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Design principles</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            The room should help you find things, not hide them. The menu is always there, and every stop has its
            own link.
          </li>
          <li>
            Nobody is forced into 3D. There is a plain version of the whole site, and phones open it first, with a button into the room.
          </li>
          <li>Keep the real room private. The view, papers and anything personal are left out of the model.</li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Engineering</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            The light is worked out in advance. A script follows rays from the lamps around the room and saves the
            result, so your computer only has to draw it.
          </li>
          <li>
            The screens are real. The monitor and the laptop show live pages of this site, lined up with the
            glass, so you can scroll and press them.
          </li>
          <li>
            The mirror draws the room a second time from the other side, with a character who stands where you
            stand.
          </li>
          <li>
            Every walk between stops is tested automatically, so the camera never goes through the furniture. On a
            slow computer the picture gets simpler to stay smooth.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Look underneath</h4>
        <p>Drag the slider to see the triangles behind the finished room.</p>
      </>
    ),
  },
  {
    id: 'bayesquiz-sim',
    title: 'BayesQuiz - by TigaData',
    description: 'Educational quiz platform using Bayesian inference to update question difficulty assessments. Built with Firebase and React, facilitating 70+ quizzes with 400+ user accounts.',
    impact: '70+ quizzes and 400+ student accounts used by teachers to target revision.',
    tags: ['React', 'Firebase', 'Bayesian Statistics'],
    github: '#',
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          BayesQuiz is an educational platform that helps teachers understand how difficult their
          questions really are. It uses Bayesian inference to continuously update difficulty
          estimates as more students answer each question.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Approach</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Model question difficulty with priors that are updated using student response data,
            giving a posterior difficulty distribution for every item.
          </li>
          <li>
            Built the web app with React, using Firebase for authentication, real‑time updates,
            and cloud data storage.
          </li>
          <li>
            Designed dashboards so educators can quickly see which topics or questions need
            revision based on posterior difficulty and performance statistics.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Impact</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>Supported 70+ quizzes and more than 400 active user accounts.</li>
          <li>
            Helped teachers target revision time on genuinely hard topics instead of relying on
            intuition alone.
          </li>
          <li>Demonstrated how Bayesian thinking can be packaged into a practical classroom tool.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'proofly',
    title: 'Proofly - by TigaData',
    description: 'Full-stack TMUA exam-prep platform built solo end to end: a React and Vite frontend, Supabase for the backend and authentication, and Stripe for subscription billing. Owned authentication, subscriptions, and deployment.',
    impact: 'Shipped a complete subscription product single-handedly, from auth to billing to deployment.',
    tags: ['React', 'Supabase', 'Stripe', 'Full-Stack'],
    github: '#',
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          Proofly is an exam-preparation platform for the Test of Mathematics for University
          Admission, built under TigaData. I owned the entire build: frontend, backend, payments,
          and deployment.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Stack</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>React with Vite for the frontend, giving fast builds and a responsive practice interface.</li>
          <li>
            Supabase for the database, row-level security, and authentication, so accounts and
            progress are stored and protected without running a bespoke server.
          </li>
          <li>
            Stripe for subscription billing, including checkout, plan management, and webhook
            handling to keep entitlements in sync with payment state.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Outcome</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>Delivered a working subscription product solo, rather than a prototype.</li>
          <li>
            Handled the parts that usually need a team: auth flows, payment state, and deployment.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'infinitics-8',
    title: 'Infinitics 8 Competition - Cyber Insurance Pricing',
    description: '1st Place. Modelled computer transitions (Susceptible, Infected, Quarantined, Damaged) as CTMC for cyber insurance pricing using stochastic modelling and Monte Carlo simulation. Offered scholarship to study actuarial mathematics at Universitas Pelita Harapan (Indonesia).',
    impact: '1st place plus scholarship offer to study actuarial mathematics.',
    tags: ['Winner', 'Stochastic Modelling', 'Actuarial'],
    github: '#',
    award: true,
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          Winner of the Infinitics 8 Competition on cyber insurance pricing. I built a
          stochastic model that treats computer networks like an epidemic, tracking how
          machines move between vulnerable, infected, quarantined, and damaged states to
          quantify cyber risk.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Approach</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Modelled system health with a continuous‑time Markov chain (CTMC) using states
            Susceptible, Infected, Quarantined, and Damaged.
          </li>
          <li>
            Adapted the epidemiological SIR framework to computer systems, defining transition
            rates that capture infection, isolation, and permanent damage.
          </li>
          <li>
            Used Monte Carlo simulation to generate loss distributions under different security
            postures and estimate expected cyber losses over time.
          </li>
          <li>
            Linked CTMC outputs to actuarial pricing formulas, producing premiums that respond
            to time‑dependent cyber‑attack dynamics instead of static assumptions.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Impact</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Gave insurers a principled framework for pricing cyber insurance based on
            underlying attack dynamics.
          </li>
          <li>
            Illustrated how stochastic processes and actuarial science can be combined for
            modern cyber‑risk problems.
          </li>
          <li>
            As a result of this work, I was offered a scholarship to study actuarial
            mathematics at Universitas Pelita Harapan (Indonesia).
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'imc-prosperity',
    title: 'IMC Prosperity 4 - Algorithmic Trading',
    description: 'Top 10% of 18,800 teams, entered solo. Built algorithmic trading models across a 50-product simulated market, combining linear regression and EMA-based fair value forecasting with mean-reversion and market-making logic, and pricing options positions with Black-Scholes.',
    impact: 'Top 10% of 18,800 teams as a solo entrant.',
    tags: ['Top 10%', 'Algorithmic Trading', 'Black-Scholes'],
    github: '#',
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          IMC Prosperity 4 is a global algorithmic trading competition run over a simulated market of
          50 products. I entered solo and finished in the top 10% of 18,800 teams.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Approach</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Estimated fair value per product using linear regression and exponential moving averages,
            then traded the gap between quoted price and that estimate.
          </li>
          <li>
            Layered mean-reversion and market-making logic on top: quoting a spread around fair value
            and taking positions when price broke out of the band.
          </li>
          <li>
            Priced options positions with the Black-Scholes model to trade volatility rather than
            direction alone.
          </li>
          <li>
            Applied game-theoretic bid optimisation in the manual auction rounds, reasoning about how
            other teams would bid rather than bidding on private value alone.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Outcome</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>Placed in the top 10% of 18,800 teams without a team to split the work across.</li>
          <li>
            Practical experience with the full loop: signal construction, execution logic, inventory
            risk, and derivatives pricing under time pressure.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'diabetes-benchmark',
    title: 'Diabetes Prediction',
    description: 'Benchmarking study of supervised learning algorithms for predicting diabetes onset from clinical measurements. Compared logistic regression, trees, random forests, SVMs, and gradient boosting under cross-validation, then used feature importance to identify the strongest risk drivers.',
    impact: 'Benchmarked multiple model families and clarified trade-offs between accuracy and interpretability.',
    tags: ['Machine Learning', 'Python'],
    github: '#',
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          A benchmarking study of supervised learning algorithms for predicting diabetes onset
          from clinical measurements. The goal was to compare models fairly and understand which
          features drive predictions.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Approach</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Cleaned and preprocessed a medical dataset, handling missing values and scaling
            features where appropriate.
          </li>
          <li>
            Trained logistic regression, decision trees, random forests, support vector
            machines, and gradient‑boosting models.
          </li>
          <li>
            Evaluated each model using cross‑validation with metrics such as accuracy,
            precision, recall, and F1‑score.
          </li>
          <li>
            Used feature importance and coefficient analysis to identify the strongest
            predictors of diabetes risk.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Findings</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Tree‑based ensemble methods generally offered the best balance between accuracy and
            robustness.
          </li>
          <li>
            Certain clinical measures (such as glucose levels and BMI) consistently appeared as
            key drivers of predictions.
          </li>
          <li>
            Highlighted trade‑offs between model interpretability and performance, which is
            crucial in healthcare settings.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'drw-crypto',
    title: 'DRW Crypto Forecasting Competition',
    description: 'Short-horizon crypto price forecasting on a noisy, high-dimensional feature set. Used PCA and feature selection to cut dimensionality, engineered momentum and mean-reversion signals, and tuned LightGBM and XGBoost models against regime shifts and heavy tails.',
    impact: 'Built a resilient forecasting pipeline for noisy crypto time series using gradient-boosted models.',
    tags: ['Forecasting', 'Competition'],
    github: '#',
    details: (
      <>
        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mb-1">Overview</h4>
        <p>
          Entry for the DRW Crypto Forecasting Competition, focused on predicting short‑term
          cryptocurrency price movements using a mix of statistical techniques and gradient‑
          boosted models.
        </p>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Approach</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Performed extensive exploratory data analysis (EDA) to understand volatility,
            seasonality, and correlations between assets and features.
          </li>
          <li>
            Applied Principal Component Analysis (PCA) to reduce dimensionality and highlight
            major latent factors driving price movements.
          </li>
          <li>
            Engineered features including technical indicators, rolling statistics, and lagged
            returns to capture momentum and mean‑reversion patterns.
          </li>
          <li>
            Trained LightGBM and XGBoost models, tuning hyperparameters to handle noisy,
            highly non‑linear relationships.
          </li>
        </ul>

        <h4 className="text-sm sm:text-base font-semibold text-gray-900 mt-3 mb-1">Outcome</h4>
        <ul className="list-disc pl-4 space-y-1">
          <li>
            Built a forecasting pipeline that generalised reasonably well across different
            time periods and coins.
          </li>
          <li>
            Gained practical experience dealing with regime shifts, heavy tails, and
            overfitting risks in financial time series.
          </li>
        </ul>
      </>
    ),
  },
];

const outlineButton =
  'inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 bg-white/70 rounded-full text-sm font-medium hover:bg-white hover:border-gray-400 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white';

function VisualizerSkeleton() {
  return (
    <div
      className="h-56 sm:h-64 rounded-2xl bg-gray-100 animate-pulse"
      aria-hidden="true"
    />
  );
}

export default function Projects() {
  useEffect(warmAllVisualizers, []);

  return (
    <Section className="max-w-6xl mx-auto px-4">
      <motion.h2
        variants={headingIn}
        initial="hidden"
        animate="show"
        className="text-3xl sm:text-4xl font-bold mb-6 sm:mb-8"
      >
        Projects
      </motion.h2>

      <motion.div
        className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6"
        variants={staggerList}
        initial="hidden"
        animate="show"
      >
        {projects.map((project) => {
          const Visualizer = visualizerMap[project.id];
          return (
            <motion.div
              key={project.id}
              variants={riseIn}
              whileHover={{ y: -8, scale: 1.02 }}
              className="surface rounded-2xl sm:rounded-3xl p-5 sm:p-6 shadow-lg hover:shadow-2xl transition-shadow relative overflow-hidden group flex flex-col"
            >
              <div className="-mx-5 sm:-mx-6 -mt-5 sm:-mt-6 mb-4 rounded-t-2xl sm:rounded-t-3xl overflow-hidden bg-gradient-to-b from-primary-50/70 to-transparent">
                <ProjectPreview id={project.id} />
              </div>

              <div className="flex items-start justify-between gap-3 mb-1.5 sm:mb-2.5">
                <h3 className="text-lg sm:text-xl font-semibold">{project.title}</h3>
                {project.award && (
                  <span className="shrink-0 mt-0.5 inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 bg-yellow-400 text-yellow-900 rounded-full text-[0.7rem] font-bold shadow-sm">
                    <Award className="w-3.5 h-3.5" aria-hidden="true" />
                    1st Place
                  </span>
                )}
              </div>
              {project.store && (
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  {project.installs && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-700 text-white rounded-full text-sm font-bold shadow-sm">
                      <Download className="w-4 h-4" aria-hidden="true" />
                      {project.installs}
                    </span>
                  )}
                  {project.store.url ? (
                    <a
                      href={project.store.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1 border border-emerald-600/40 text-emerald-800 bg-emerald-50 rounded-full text-xs font-semibold hover:bg-white hover:border-emerald-600 transition-colors"
                    >
                      Published on the {project.store.name}
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <span className="inline-flex items-center px-3 py-1 border border-emerald-600/40 text-emerald-800 bg-emerald-50 rounded-full text-xs font-semibold">
                      Published on the {project.store.name}
                    </span>
                  )}
                </div>
              )}
              <p className="text-gray-600 text-sm mb-3 leading-relaxed">
                {project.description}
              </p>

              {project.impact && (
                <p className="text-[0.7rem] sm:text-xs text-gray-500 mb-3">
                  <span className="font-semibold text-gray-700">Impact: </span>
                  {project.impact}
                </p>
              )}

              <div className="flex flex-wrap gap-2 mb-4">
                {project.tags.map((tag, tagIndex) => (
                  <span
                    key={tagIndex}
                    className="px-3 py-1 bg-primary-50 text-primary-700 rounded-full text-xs font-medium"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <div className="mt-auto flex flex-wrap gap-2">
                {/* More Details modal */}
                <Modal>
                  <ModalTrigger
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-700 text-white rounded-full text-sm font-medium shadow-sm hover:bg-primary-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white"
                    onPointerEnter={() => warmVisualizer(project.id)}
                    onPointerDown={() => warmVisualizer(project.id)}
                    onFocus={() => warmVisualizer(project.id)}
                  >
                    <Info className="w-4 h-4" aria-hidden="true" />
                    More Details
                  </ModalTrigger>
                  <ModalBody className="md:max-w-[65%] max-h-[85%]">
                    <ModalContent className="overflow-y-auto">
                      <h3 className="flex items-center gap-3 text-xl sm:text-2xl font-bold text-gray-900 mb-4">
                        {project.logo && (
                          <img src={project.logo} alt="" width="32" height="32" className="w-8 h-8 shrink-0" />
                        )}
                        {project.title}
                      </h3>
                      <div className="text-sm sm:text-base text-gray-700 leading-relaxed">
                        {project.details}
                      </div>
                      {Visualizer && (
                        <div className="mt-6">
                          {/* Mounts after the open animation lands, so the chart
                              never competes with the transition for the main thread. */}
                          <ModalDeferred fallback={<VisualizerSkeleton />}>
                            <Suspense fallback={<VisualizerSkeleton />}>
                              <Visualizer />
                            </Suspense>
                          </ModalDeferred>
                        </div>
                      )}
                    </ModalContent>
                    <ModalFooter>
                      <ModalClose className="px-4 py-2 bg-gray-200 text-black dark:bg-neutral-800 dark:text-white rounded-md text-sm hover:bg-gray-300 transition-colors w-28">
                        Close
                      </ModalClose>
                    </ModalFooter>
                  </ModalBody>
                </Modal>

                {project.github === null ? null : project.github !== '#' ? (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={outlineButton}
                  >
                    GitHub
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </a>
                ) : (
                /* GitHub modal */
                <Modal>
                  <ModalTrigger className={outlineButton}>
                    GitHub
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  </ModalTrigger>
                  <ModalBody>
                    <ModalContent>
                      <div className="flex flex-col items-center gap-4 text-center">
                        <div className="w-14 h-14 bg-gray-900 rounded-full flex items-center justify-center shrink-0">
                          <Github className="w-7 h-7 text-white" />
                        </div>
                        <h4 className="text-xl font-bold text-gray-900 dark:text-neutral-100">GitHub</h4>
                        <p className="text-sm text-gray-600 dark:text-neutral-400 max-w-xs">
                          My GitHub profile is currently being set up. Check back soon to see my latest projects and contributions!
                        </p>
                      </div>
                    </ModalContent>
                    <ModalFooter>
                      <ModalClose className="px-4 py-2 bg-gray-200 text-black dark:bg-neutral-800 dark:text-white rounded-md text-sm hover:bg-gray-300 transition-colors w-28">
                        Close
                      </ModalClose>
                    </ModalFooter>
                  </ModalBody>
                </Modal>
                )}

                {project.download && (
                  <a
                    href={project.download}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={outlineButton}
                  >
                    <Download className="w-4 h-4" aria-hidden="true" />
                    Download
                  </a>
                )}

              </div>

              {/* Gradient overlay on hover */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary-500/0 to-primary-600/0 group-hover:from-primary-500/5 group-hover:to-primary-600/5 transition-all duration-300 rounded-3xl pointer-events-none" />
            </motion.div>
          );
        })}
      </motion.div>
    </Section>
  );
}
