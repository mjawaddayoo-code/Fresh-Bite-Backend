// CLIENT_ORIGIN may hold several comma separated URLs; trailing slashes and spaces are ignored
module.exports = () =>
  (process.env.CLIENT_ORIGIN || '').split(',').map((s) => s.trim().replace(/\/+$/, '')).filter(Boolean);
