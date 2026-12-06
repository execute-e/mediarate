// * one line for the log. a refused connection has an empty message, only a code
export function describeError(error: Error) {
  const code = (error as { code?: unknown }).code;
  return error.message || (typeof code === 'string' ? code : error.name);
}
