import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import Heading from '@theme/Heading';
import CodeBlock from '@theme/CodeBlock';

import {GUIDE, GUIDE_INTRO} from '@site/src/data/home-guide';
import styles from './HomeGuide.module.css';

/** Text with `backtick` spans rendered as inline code. */
function Inline({text}: {readonly text: string}): ReactNode {
  return text.split('`').map((part, i) => (i % 2 === 1 ? <code key={i}>{part}</code> : part));
}

/** The long part of the front page: the sign-in in the order it happens, one topic per section. */
export default function HomeGuide(): ReactNode {
  return (
    <section className={styles.guide} aria-labelledby="how-sign-in-works">
      <Heading as="h2" id="how-sign-in-works">How a sign-in works, start to finish</Heading>
      <p className={styles.lead}>{GUIDE_INTRO}</p>
      <nav aria-label="Topics on this page" className={styles.toc}>
        <ol>
          {GUIDE.map(({id, heading}) => <li key={id}><a href={`#${id}`}>{heading}</a></li>)}
        </ol>
      </nav>
      {GUIDE.map(({id, heading, paras, code, link}) => (
        <article key={id} className={styles.topic} data-later>
          <Heading as="h3" id={id}>{heading}</Heading>
          {paras.map((p) => <p key={p.slice(0, 40)}><Inline text={p} /></p>)}
          {code ? <CodeBlock language={code.language}>{code.text}</CodeBlock> : null}
          {link ? <p className={styles.more}><Link to={link.to}>{link.label}</Link></p> : null}
        </article>
      ))}
    </section>
  );
}
