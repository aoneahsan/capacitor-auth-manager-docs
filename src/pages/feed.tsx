import type {ReactNode} from 'react';
import Link from '@docusaurus/Link';
import {usePluginData} from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import type {SiteEntry} from '@site/plugins/site-pages';
import styles from './lists.module.css';

const month = (date: string): string => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-GB', {month: 'long', year: 'numeric', timeZone: 'UTC'});

/** `/feed`: the same entries as `/feed.xml`, for a person, month by month. */
export default function Feed(): ReactNode {
  const {entries} = usePluginData('site-pages') as {entries: SiteEntry[]};
  const months = [...new Set(entries.map((entry) => month(entry.date)))];
  return (
    <Layout title="Releases and guide updates" description="What changed in capacitor-auth-manager and in its guides, newest first: package releases and documentation updates, with an RSS feed for any reader.">
      <main className={`container ${styles.page}`}>
        <Heading as="h1">Releases and guide updates</Heading>
        <p>
          New versions of the package and the guides that changed. To hear about the next one, add{' '}
          <a href="/feed.xml">the RSS feed</a> to your reader. A release that needs work from you says so in the{' '}
          <Link to="/changelog">changelog</Link>.
        </p>
        {months.map((name) => (
          <section key={name}>
            <Heading as="h2">{name}</Heading>
            <ul className={styles.list}>
              {entries.filter((entry) => month(entry.date) === name).map((entry) => (
                <li key={entry.to}>
                  <time dateTime={entry.date}>{entry.date}</time>
                  <div><Link to={entry.to}>{entry.title}</Link><p>{entry.description}</p></div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
    </Layout>
  );
}
