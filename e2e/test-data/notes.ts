/** Builds unique test data so parallel tests never clash. */
export function buildNote(prefix = 'Note') {
  const id = `${Date.now()}-${Math.floor(Math.random() * 10000)}`;
  return {
    title: `${prefix} ${id}`,
    body: `Created by Playwright at ${new Date().toISOString()}`,
  };
}
