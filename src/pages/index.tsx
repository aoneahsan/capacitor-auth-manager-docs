import type {ReactNode} from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import CodeBlock from '@theme/CodeBlock';

import {HOME_UPDATED, POPULAR_GUIDES, QUESTIONS, START_HERE} from '@site/src/data/home';
import {PRIMARY_PLATFORM} from '@site/src/data/platforms';
import HomeGuide from '@site/src/components/HomeGuide';
import styles from './index.module.css';

const faq = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: QUESTIONS.map(({question, answer}) => ({
    '@type': 'Question',
    name: question,
    acceptedAnswer: {'@type': 'Answer', text: answer},
  })),
};

const FIRST_CALL = `import { auth, AuthProvider } from 'capacitor-auth-manager';

await auth.initialize({
  providers: {
    [AuthProvider.GOOGLE]: {
      clientId: 'YOUR_WEB_OAUTH_CLIENT_ID',
      serverClientId: 'YOUR_WEB_OAUTH_CLIENT_ID', // Android
      iosClientId: 'YOUR_IOS_OAUTH_CLIENT_ID',
    },
  },
});

const { user, credential } = await auth.signIn(AuthProvider.GOOGLE);`;

/** The front page: what the package is, the first steps, the guides people open most, and the usual questions. */
export default function Home(): ReactNode {
  const updated = new Date(`${HOME_UPDATED}T00:00:00Z`).toLocaleDateString('en-GB', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
  return (
    <Layout
      title="Capacitor Google sign-in"
      description="Guides and API reference for capacitor-auth-manager: one Google sign-in call for web, Android and iOS, with React, Vue and Angular adapters. No Firebase needed.">
      <Head><script type="application/ld+json">{JSON.stringify(faq)}</script></Head>
      <header className={styles.hero}>
        <div className={`container ${styles.heroGrid}`}>
          <div>
            <Heading as="h1" className={styles.title}>Capacitor Auth Manager</Heading>
            <p className={styles.tagline}>One Google sign-in call for your web app and its Android and iOS builds.</p>
            <div className={styles.buttons}>
              <Link className="button button--primary button--lg" to="/getting-started/quick-start">Quick start</Link>
              <Link className="button button--secondary button--lg" to="/getting-started/installation">Install</Link>
            </div>
            <p className={styles.also}>
              <Link href={PRIMARY_PLATFORM.href}>View on npm</Link>
              <Link to="/apps">All apps</Link>
            </p>
          </div>
          <div className={styles.code}><CodeBlock language="typescript">{FIRST_CALL}</CodeBlock></div>
        </div>
      </header>
      <main className={`container ${styles.body}`}>
        <section>
          <Heading as="h2" id="what-it-does">What it does</Heading>
          <p>
            A Capacitor app meets Google in three different ways: Google Identity Services in a browser, GoogleSignIn on iOS,
            and GoogleSignIn or Credential Manager on Android. <code>capacitor-auth-manager</code> puts one call in front of
            them. Your code says <code>auth.signIn(AuthProvider.GOOGLE)</code> and gets the same shape back everywhere: a user
            and a credential.
          </p>
          <p>
            It stops there on purpose. It does not install Firebase, and it does not check a token's signature, because a
            check in the browser proves nothing. You pass the token to Firebase or to your own server, which can check it.
            It also keeps tokens out of storage: only the profile is saved between visits.
          </p>
          <p>
            Google is the only provider switched on in version 4. Fourteen more are written and waiting, and each is turned on
            after it has been tried on real devices. Their pages say "not yet available" at the top. If you need Apple or
            Facebook sign-in this month, this package is not enough by itself.
          </p>
        </section>
        <section>
          <Heading as="h2" id="start-here">Start here</Heading>
          <ol className={styles.steps}>
            {START_HERE.map(({to, label, text}) => <li key={to}><Link to={to}>{label}</Link>. {text}</li>)}
          </ol>
        </section>
        <section data-later>
          <Heading as="h2" id="popular-guides">Popular guides</Heading>
          <ul className={styles.guides}>
            {POPULAR_GUIDES.map(({to, label, text}) => <li key={to}><Link to={to}>{label}</Link>: {text}</li>)}
          </ul>
        </section>
        <HomeGuide />
        <section data-later>
          <Heading as="h2" id="faq">Questions people ask first</Heading>
          {QUESTIONS.map(({question, answer}) => (
            <div key={question}>
              <Heading as="h3" id={question.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')} className={styles.question}>{question}</Heading>
              <p>{answer}</p>
            </div>
          ))}
          <p>More answers are in the <Link to="/faq">FAQ</Link>, and every release is in the <Link to="/changelog">changelog</Link>.</p>
        </section>
        <p className={styles.updated}>Last updated <time dateTime={HOME_UPDATED}>{updated}</time>.</p>
      </main>
    </Layout>
  );
}
