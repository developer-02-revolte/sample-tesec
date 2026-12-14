# orders-api

Small Express API for customer orders.

- `POST /login` `{ "user": "asha" }` returns a JWT
- `GET /orders?sort=price&dir=desc` lists your orders
- `GET /orders/receipt` plain-text receipt

```
npm install
npm test
npm start
```
