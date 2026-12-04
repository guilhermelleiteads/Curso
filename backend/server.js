require("dotenv").config({ path: require("node:path").join(__dirname, ".env") });

const { createApp } = require("./server/index.js");

const app = createApp();
const port = Number(process.env.PORT) || 4000;

Promise.resolve(app.locals.database.initialize())
  .then(() => app.listen(port, () => console.log(`API disponível na porta ${port}`)))
  .catch((error) => {
    console.error("Não foi possível inicializar o banco:", error);
    process.exit(1);
  });
