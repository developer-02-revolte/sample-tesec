const express = require('express');
const jwt = require('jsonwebtoken');
const _ = require('lodash');

const SECRET = process.env.JWT_SECRET || 'dev-only-secret';

const orders = [
  { id: 1, user: 'asha', item: 'Keyboard', qty: 1, price: 2499 },
  { id: 2, user: 'asha', item: 'Mouse', qty: 2, price: 799 },
  { id: 3, user: 'ravi', item: 'Monitor', qty: 1, price: 11999 }
];

const receiptTemplate = _.template(
  'Receipt for <%- user %>\n<% _.forEach(lines, function(l) { %>- <%- l.item %> x<%- l.qty %> = Rs <%- l.qty * l.price %>\n<% }); %>Total: Rs <%- total %>'
);

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.replace(/^Bearer /, '');
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: 'invalid token' });
  }
}

function createApp() {
  const app = express();
  app.use(express.json());

  app.post('/login', (req, res) => {
    const { user } = req.body || {};
    if (!user) return res.status(400).json({ error: 'user required' });
    const token = jwt.sign({ user }, SECRET, { expiresIn: '1h' });
    res.json({ token });
  });

  // ?sort=price&dir=desc  (query parsed by express -> qs)
  app.get('/orders', auth, (req, res) => {
    const mine = orders.filter(o => o.user === req.user.user);
    const sorted = _.orderBy(mine, [req.query.sort || 'id'], [req.query.dir || 'asc']);
    res.json(sorted);
  });

  app.get('/orders/receipt', auth, (req, res) => {
    const lines = orders.filter(o => o.user === req.user.user);
    const total = _.sumBy(lines, l => l.qty * l.price);
    res.type('text/plain').send(receiptTemplate({ user: req.user.user, lines, total }));
  });

  return app;
}

module.exports = { createApp, SECRET };
