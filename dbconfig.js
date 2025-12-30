//dbconfig is created to create central connection with database thrn its used in every other parts
//it exists so that we can reuse,it lods .env
////two types of environment one is develop another is production
//develop is for local ur own laptop nd production is live ,server
/*
process.env = {
  DB_USER: "postgres",
  DB_PASSWORD: "1234",
  NODE_ENV: "development"
}
 */




//load .env
require ("dotenv").config();

  //load all the pg library
const {Pool}=require ("pg");

  //check whether its development or production
  //environment variable names are written in ALL CAPITAL LETTERS.

const isproduction=process.env.NODE_ENV==="production";


//connection string-postgresql://postgres:mypassword@localhost:5432/mydatabase
const connectionstring = `postgresql://${process.env.DB_USER}:${process.env.DB_PASSWORD}@${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`;


//tat connectionstring connects locally with laptop containing sll the db local url create connection with pg

const pool = new Pool({
  connectionString: isproduction ? process.env.DATABASE_URL : connectionstring
});


module.exports={pool};









