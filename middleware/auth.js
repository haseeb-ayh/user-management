const userModel = require("../model/userModel");

const authUser = async (req, res, next) => {
  try {
    const userId = req.session?.user?.id;
    if (!userId) return res.redirect("/user/login");

    const exists = await userModel.exists({ _id: userId });
    if (!exists) {
      req.session.destroy(() => {});
      res.clearCookie("connect.sid");
      return res.redirect("/user/login");
    }

    return next();
  } catch (err) {
    console.log(err);
    return res.redirect("/user/login");
  }
};


const isLogin = (req,res,next) => {
    if(req.session.user){
       return res.redirect("/user/home")
    }
      return  next()
    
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
authUser,
isLogin,
blockLoggedUsers
}