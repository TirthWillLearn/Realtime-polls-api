require('dotenv').config();
const http = require('http');
const app = require('./app');
const { init } = require('./socket');

const server = http.createServer(app);
init(server);

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
