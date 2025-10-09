const app = require("./index");
const dbCon = require("./dbconnection");

dbCon();

app.listen(process.env.PORT, () => {
  console.log(`App running on port ${process.env.PORT}`);
});
