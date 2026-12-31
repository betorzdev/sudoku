// The configuration is app.json. This only adds the folder the web version is served from, which tools/web.sh
// gives: written there, it would end up in the paths of Android and iOS too.
module.exports = ({ config }) => {
  const baseUrl = process.env.WEB_BASE_URL;
  return baseUrl ? { ...config, experiments: { ...config.experiments, baseUrl } } : config;
};
