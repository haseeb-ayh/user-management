const checksession= (req,res,next) => {
    if(req.session.admin){
        return next()
    }
       return res.redirect("/admin/login")
    
}

const isLogin = (req,res,next) => {
    if(req.session.admin){
        return res.redirect("/admin/dashboard")
    }
       return next()
}

const blockLoggedUsers = (req,res,next) => {

  if (req.session.admin) {
    return res.redirect("/admin/dashboard");
  }

  if (req.session.user) {
    return res.redirect("/user/home");
  }

  return next();
};


module.exports = 
{
checksession,
isLogin,
blockLoggedUsers
}