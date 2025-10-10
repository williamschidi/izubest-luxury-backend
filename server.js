const app = require("./index");
const dbCon = require("./dbconnection");

dbCon();
const PORT = process.env.PORT || 10000;

app.listen(PORT, () => {
  console.log(`App running on port ${PORT}`);
});
