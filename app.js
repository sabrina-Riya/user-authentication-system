const express=require ("express");
const app=express();
const {pool}=require("./dbconfig");
const bcrypt=require ("bcrypt");
const session=require("express-session");
const flash=require("express-flash");
const passport=require("passport");
const initializePassport=require("./passportconfig")
const port=process.env.port || 4000; 

initializePassport(passport);

app.set("view engine","ejs");
app.use(express.urlencoded({extended:false}));  
app.use(session({
  secret:"secret",
  resave:false,
  saveUninitialized:false
}))
app.use(passport.initialize());
app.use(passport.session());

app.use(flash());




app.get("/",(req,res)=>{
  res.render("index")

});
app.get("/login",redirectAuthenticated,(req,res)=>{
  res.render("login");
});

app.get("/dashboard",(req,res)=>{
  if(req.isAuthenticated()){
    return res.render("dashboard",{user: req.user.name});

  }
  res.redirect("/login");
  
});
app.get("/register",redirectAuthenticated,(req,res)=>{
  res.render("register",{error:[]});
});
app.post("/register",async(req,res)=>{

  let { name, email, password, conpass } = req.body;
  let error = [];

  if (!name || !email || !password || !conpass) {
    error.push({ message: "please fill up all the fields" });
  }
  if (password.length < 6) {
    error.push({ message: "password should be at least 6 characters" });
  }
  if (password !== conpass) {
    error.push({ message: "password does not match" });
  }
  if (error.length > 0) {
    return res.render("register", { error });
  }

  const hashpass=await bcrypt.hash(password,10);
  try{
    const result=await pool.query("select * from users where email=$1",[email]);

    if(result.rows.length>0){
      error.push({message:"email already exists please log in"});
      return res.render("register",{error}); //if something is wrong we stay iin the register page 


    }
    await pool.query("insert into users  (name,email,password) values ($1,$2,$3)",[name,email,hashpass]);
    req.flash("success_msg","successfully registered");
    return res.redirect("/login");

    

  }catch(err){
    console.log("error occured");
    return res.send(err.message); 
  }
})
app.post("/login",passport.authenticate("local",{
  successRedirect:"/dashboard",
  failureRedirect:"/login",
  failureMessage:true

}));
app.get("/logout",ensureAuthenticated,(req,res,next)=>{
  req.logout(err=>{
    if(err)return next(err);
    res.redirect("/login");
  });
}
  

//function callback(err, result) { ... }
)
//authenticated
function ensureAuthenticated(req,res,next){
  if(req.isAuthenticated()){
    return next();
  }
  res.redirect("login")
}
function redirectAuthenticated(req,res,next){
  if(req.isAuthenticated()){
    return res.redirect("/dashboard");
  }
  next();
}






//npm i dotenv pg to conncet with express with postgresql

app.listen(port,()=> console.log("server is connected!"));




