const localstrategy=require("passport-local").Strategy;
const {pool}=require("./dbconfig");
const bcrypt=require("bcrypt");

function initialize(passport){
  const authu=(email,password,done)=>{
    pool.query("select * from users where email=$1",[email],(err,result)=>{
      if(err){
        throw err;
      }
      if(result.rows.length>0){
        const user=result.rows[0];
        bcrypt.compare(password,user.password,(err,isMatch)=>{
          if(err){
            throw err;

          }
          if(isMatch){
            return done(null,user);//message is used for failure
          }
          else{
            return done(null,false,{message:"enter you actual password"})
          }
        })

      }else{
        return done(null,false,{message:"no user found"})

      }


    })



  }

passport.use(new localstrategy({
  usernameField:"email",
  passwordField:"password"
},authu));




passport.serializeUser((user,done)=>{
  done(null,user.id);
})
passport.deserializeUser((id,done)=>{
  pool.query("select * from users where id=$1",[id],(err,result)=>{
    if (err){
      throw err;
    }else{
      return done(null,result.rows[0]);
    }
  })
})



}
module.exports=initialize;


//only passport calls done no other library bcrypt or hash or pg
//passport.use=instruction first read then call then trust 
//everything commandin passport to execute something

/*passport.use =Read req.body.email

Read req.body.password

Call this function (authu)

Wait for done(...) */
//passport is a framework mot logic
//it askks question,runs logic 
//strategy = rule book used to answer one question =hoiw do i verify the identity in this situation
//localstrategy=email+password


/************************************* 
 * 
 * 
 * Passport is an authentication framework.
It uses strategies to decide how identity should be verified.
LocalStrategy verifies users using email and password.
Passport calls my verify function with email, password, and done.
I check the database and bcrypt-compare the password.
I report the result using done().
After success, serializeUser stores only the user ID in the session.
On every future request, deserializeUser uses that ID to fetch the full user and attach it to req.user.
 * 
 * 
 * 
 * 
*/