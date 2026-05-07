const userModel = require("../model/userModel");
const UserModel = require("../model/userModel");
const bcrypt = require("bcryptjs");
const saltround = 10;

const isDuplicateEmailError = (err) =>
  err && err.code === 11000 && err.keyPattern && err.keyPattern.email;

const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existing = await UserModel.findOne({ email });
    if (existing) {
      return res.render("user/register", { message: "Email already registered" });
    }

    const hashedpassword = await bcrypt.hash(password, saltround);

    const newUser = new UserModel({
      username,
      email,
      password: hashedpassword
    });

    await newUser.save();
    return res.redirect("/user/login");
  } catch (error) {
    if (isDuplicateEmailError(error)) {
      return res.render("user/register", { message: "Email already registered" });
    }
    console.log(error);
    return res.status(500).render("user/register", { message: "Something went wrong" });
  }
};

// LOGIN
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await UserModel.findOne({ email });

    if (!user) {
      return res.render("user/register", { message: "User not exist" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.render("user/login", { message: "Incorrect password" });
    }
    req.session.user = {
      id: user._id.toString()
    };
    return res.redirect("/user/home");
  } catch (error) {
    console.log(error);
    res.send("Error");
  }
};



// LOAD PAGES
const loadregister = (req, res) => {
  res.render("user/register", { message: null });
};

const loadlogin = (req, res) => {
  res.render("user/login", { message: null });
};

const loadhome = async (req, res) => {
  try {
    const userId = req.session?.user?.id;
    if (!userId) return res.redirect("/user/login");

    const user = await UserModel.findById(userId).select("username email role");
    if (!user) return res.redirect("/user/login");

    return res.render("user/home", { user }); 
  } catch (error) {
    console.log(error);
    return res.status(500).send("Error loading home");
  }
};


const logout = (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    return res.redirect("/user/login");
  });
};

module.exports = {
  registerUser,
  login,
  loadregister,
  loadlogin,
  loadhome,
  logout
};