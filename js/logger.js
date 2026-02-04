export function logAction(action, user) {
  console.log(`[LOG] ${new Date().toISOString()} | ${user} | ${action}`);
}
