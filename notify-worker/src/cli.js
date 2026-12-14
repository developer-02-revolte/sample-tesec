#!/usr/bin/env node
const parseArgs = require('minimist');
const { buildConfig, send } = require('./worker');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const url = args.url;
  if (!url) {
    console.error('usage: notify-worker --url <webhook> --id 1 --user asha --status shipped');
    process.exit(1);
  }
  const config = buildConfig({}, { retries: args.retries, channel: args.channel });
  const event = { id: args.id, user: args.user, status: args.status };
  const result = await send(url, event, config);
  console.log(JSON.stringify(result));
  process.exit(result.ok ? 0 : 2);
}

main();
