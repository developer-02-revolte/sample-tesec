# notify-worker

CLI that posts order status notifications to a webhook, with retries.

```
npm install
npm test
node src/cli.js --url https://example.test/hook --id 1 --user asha --status shipped
```
