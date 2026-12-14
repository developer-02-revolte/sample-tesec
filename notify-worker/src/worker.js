const axios = require('axios');
const _ = require('lodash');

const DEFAULTS = { retries: 2, timeoutMs: 3000, channel: 'email' };

function buildConfig(fileConfig, cliArgs) {
  // CLI flags override file config, which overrides defaults
  return _.merge({}, DEFAULTS, fileConfig, _.omit(cliArgs, ['_']));
}

function buildMessage(event) {
  const tpl = _.template('Order #<%- id %> for <%- user %> is now <%- status %>.');
  return tpl(event);
}

async function send(url, event, config, client = axios) {
  const payload = { channel: config.channel, text: buildMessage(event) };
  let lastErr;
  for (let attempt = 0; attempt <= config.retries; attempt++) {
    try {
      const res = await client.post(url, payload, { timeout: config.timeoutMs });
      return { ok: true, status: res.status, attempts: attempt + 1 };
    } catch (e) {
      lastErr = e;
    }
  }
  return { ok: false, error: lastErr && lastErr.message, attempts: config.retries + 1 };
}

module.exports = { buildConfig, buildMessage, send, DEFAULTS };
