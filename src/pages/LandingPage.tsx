
import { motion, useReducedMotion, type Variants } from 'motion/react';
import {
  ArrowDown,
  ArrowUpRight,
  Dna,
  Scissors,
  FileCode,
  Cpu,
} from 'lucide-react';

import { useHashRouter } from '@/hooks/useHashRouter';
import { useAnalysis } from '@/context/AnalysisContext';
import LandingExperienceScene from '@/components/LandingExperienceScene';

import CircularFeatureCarousel from '@/components/CircularFeatureCarousel';
import './LandingPage.css';

const CAROUSEL_CARDS = [
  {
    number: '01',
    icon: Dna,
    title: 'Biology is complex. Analysis should be clear.',
    subtitle: 'THE WORKSPACE',
    description:
      'Bring sequence information, restriction sites and fragment behaviour into one connected environment. Every coordinate has a purpose. Every cut tells a story.',
    detail: 'OVERVIEW Â· CONNECTED WORKFLOW',
    route: '/workspace/overview',
  },
  {
    number: '02',
    icon: Scissors,
    title: 'Precision is not an aesthetic choice.',
    subtitle: 'RESTRICTION ANALYSIS',
    description:
      'Map restriction sites with strand-aware coordinates, IUPAC motif support and circular origin-wrapping recognition. Explore fragment sizes and precise cleavage architecture.',
    detail: '141 PASSING TESTS Â· 35 ENZYME TYPES',
    route: '/workspace/restriction',
  },
  {
    number: '03',
    icon: FileCode,
    title: 'Start with the sequence.',
    subtitle: 'SEQUENCE VIEWER',
    description:
      'Move from raw DNA sequence to recognition motifs, inspect coordinates and explore the architecture of your DNA construct.',
    detail: 'SEQUENCE Â· GENBANK Â· MOTIF INSPECTION',
    route: '/workspace/sequence',
  },
];

const reveal: Variants = {
  hidden: { opacity: 0, y: 36 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
};

export default function LandingPage() {
  const { navigate } = useHashRouter();
  const { handleLoadSample } = useAnalysis();
  const reduceMotion = useReducedMotion();

  const handleLaunchWithSample = () => {
    handleLoadSample();
    navigate('/workspace/restriction');
  };

  return (
    <main className="editorial-landing" data-theme="ink">
      <LandingExperienceScene />

      <header className="editorial-header">
        <a className="editorial-brand" href="#" onClick={(e) => e.preventDefault()}>
          <span className="editorial-brand-mark"><Dna size={19} /></span>
          <span>PLASMID<span className="brand-divider">/</span>LAB</span>
        </a>

        <div className="editorial-header-meta">
          <span>MOLECULAR ANALYSIS PLATFORM</span>
          <span className="editorial-status"><i /> ENGINE ONLINE</span>
        </div>

        <button
          className="editorial-header-link"
          onClick={() => navigate('/workspace/overview')}
        >
          ENTER WORKSPACE <ArrowUpRight size={15} />
        </button>
      </header>

      <section className="editorial-hero">
        <div className="editorial-hero-grid" />

        <div className="editorial-hero-copy">
          <motion.div
            className="editorial-eyebrow"
            initial="hidden"
            animate="visible"
            variants={reveal}
          >
            <span className="eyebrow-line" />
            A PRECISION INSTRUMENT FOR MOLECULAR BIOLOGY
          </motion.div>

          <motion.h1
            className="editorial-title"
            initial="hidden"
            animate="visible"
            variants={reveal}
            transition={{ delay: 0.12 }}
          >
            Read the
            <br />
            architecture
            <br />
            <span>of DNA.</span>
          </motion.h1>

          <motion.div
            className="editorial-hero-bottom"
            initial="hidden"
            animate="visible"
            variants={reveal}
            transition={{ delay: 0.28 }}
          >
            <p>
              A precise environment for plasmid restriction analysis.
              From nucleotide coordinates to cleavage architecture,
              understand every cut.
            </p>

            <div className="editorial-actions">
              <button
                className="editorial-button editorial-button-primary"
                onClick={() => navigate('/workspace/overview')}
              >
                Explore the workspace <ArrowUpRight size={17} />
              </button>

              <button
                className="editorial-button editorial-button-secondary"
                onClick={handleLaunchWithSample}
                title="Load the pPCP1 plasmid sample"
              >
                <Cpu size={16} /> Load sample
              </button>
            </div>
          </motion.div>
        </div>

        <div className="editorial-hero-foot">
          <span>SCROLL TO EXPLORE</span>
          <motion.div
            animate={reduceMotion ? undefined : { y: [0, 7, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ArrowDown size={17} />
          </motion.div>
          <span>BUILT FOR SCIENTIFIC PRECISION</span>
        </div>
      </section>

      <section className="editorial-story" aria-label="How plasmid analysis works">
        <motion.div
          className="editorial-story-beat"
          initial={reduceMotion ? false : { opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="editorial-story-index">01 / THE SEQUENCE</span>
          <h2>Every analysis begins with a sequence.</h2>
          <p>Start with the nucleotide coordinates that define your DNA construct.</p>
        </motion.div>

        <motion.div
          className="editorial-story-beat editorial-story-offset"
          initial={reduceMotion ? false : { opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="editorial-story-index">02 / RECOGNITION</span>
          <h2>Find where enzymes recognise.</h2>
          <p>Explore restriction sites and understand where each recognition motif occurs.</p>
        </motion.div>

        <motion.div
          className="editorial-story-beat"
          initial={reduceMotion ? false : { opacity: 0, y: 45 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
          <span className="editorial-story-index">03 / CLEAVAGE</span>
          <h2>From cleavage to fragments.</h2>
          <p>Move from cleavage coordinates to fragment sizes in one connected workflow.</p>
        </motion.div>
      </section>

      <CircularFeatureCarousel items={CAROUSEL_CARDS} onNavigate={navigate} />

      <footer className="editorial-footer">
        <div className="editorial-footer-top">
          <span>PLASMID / LAB</span>
          <span>MOLECULAR BIOLOGY · COMPUTATIONAL ANALYSIS</span>
        </div>

        <div className="editorial-footer-bottom">
          <span>DESIGNED FOR DISCOVERY.</span>
          <span>PLASMID ANALYSIS ARCHITECTURE © 2026</span>
        </div>
      </footer>
    </main>
  );
}

