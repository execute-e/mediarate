// * bullmq takes host, port and password separately, it doesn't read a redis:// url
export function redisConnectionFromUrl(url: string) {
  const { hostname, port, username, password, pathname } = new URL(url);

  return {
    host: hostname,
    port: port ? Number(port) : 6379,
    username: username ? decodeURIComponent(username) : undefined,
    password: password ? decodeURIComponent(password) : undefined,
    db: pathname.length > 1 ? Number(pathname.slice(1)) : undefined,
  };
}
