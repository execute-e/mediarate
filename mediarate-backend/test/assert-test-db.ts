const LOCAL_HOSTS = ['localhost', '127.0.0.1'];

// * the tests delete all data, so never let them run on a real database
export function assertTestDb() {
  const url = new URL(process.env.DB_URL ?? '');
  const name = url.pathname.slice(1);

  // * "?host=" in the url would replace the real host
  const isLocal =
    LOCAL_HOSTS.includes(url.hostname) && !url.searchParams.has('host');

  if (!isLocal || !name.endsWith('_test')) {
    throw new Error(
      `Refusing to run on "${url.hostname}/${name}": only a local database with a name ending in _test is allowed`,
    );
  }
}
