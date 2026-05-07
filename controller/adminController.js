const adminModel = require("../model/adminModel");
const bcrypt = require("bcrypt");
const userModel = require("../model/userModel");

const isDuplicateEmailError = (err) =>
  err && err.code === 11000 && err.keyPattern && err.keyPattern.email;

const loadLogin = async (req, res) => {
  return res.render("admin/login", { message: null });
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const admin = await adminModel.findOne({ email });
    if (!admin) {
      return res.render("admin/login", { message: "Invalid Credentials" });
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.render("admin/login", { message: "Incorrect password" });
    }

    req.session.admin = true;
    return res.redirect("/admin/dashboard");
  } catch (error) {
    console.log(error);
    return res.status(500).send("Error");
  }
};

const loadDashboard = async (req, res) => {
  try {
    if (!req.session.admin) return res.redirect("/admin/login");

    const q = (req.query.q || "").trim();
    let filter = {};

    if (q) {
      filter = {
        $or: [
          { username: { $regex: q, $options: "i" } },
          { email: { $regex: q, $options: "i" } },
          { role: { $regex: q, $options: "i" } }
        ]
      };
    }

    const users = await userModel.find(filter).sort({ username: -1 });
    return res.render("admin/dashboard", { users, q, message: null });
  } catch (error) {
    console.log(error);
    return res.status(500).send("Dashboard load failed");
  }
};


const editUser = async (req, res) => {
  try {
    const { id, username, email, role } = req.body;
    const q = (req.query.q || "").trim();

    // pre-check: same email used by another user
    const existing = await userModel.findOne({
      email,
      _id: { $ne: id }
    });

    if (existing) {
      const users = await userModel.find({}).sort({ username: -1 });
      return res.render("admin/dashboard", {
        users,
        q,
        message: "Email already exists"
      });
    }

    await userModel.findByIdAndUpdate(
      id,
      {
        $set: {
          username,
          email,
          role: role === "Admin" ? "Admin" : "User"
        }
      },
      { runValidators: true }
    );

    return res.redirect("/admin/dashboard");
  } catch (error) {
    const q = (req.query.q || "").trim();

    if (isDuplicateEmailError(error)) {
      const users = await userModel.find({}).sort({ username: -1 });
      return res.render("admin/dashboard", {
        users,
        q,
        message: "Email already exists"
      });
    }

    console.log(error);
    return res.status(500).send("update failed");
  }
};


const deleteUser = async (req, res) => {
  try {
    const id = req.params.id;
    await userModel.findByIdAndDelete(id);
    return res.redirect("/admin/dashboard");
  } catch (error) {
    console.log(error);
    return res.status(500).send("delete failed");
  }
};

const addUser = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const q = (req.query.q || "").trim();

    const existing = await userModel.findOne({ email });
    if (existing) {
      const users = await userModel.find({}).sort({ username: 1 });
      return res.render("admin/dashboard", {
        users,
        q,
        message: "Email already exists"
      });
    }

    const hashedpassword = await bcrypt.hash(password, 10);

    const newUser = new userModel({
      username,
      email,
      password: hashedpassword,
      role: role === "Admin" ? "Admin" : "User"
    });

    await newUser.save();
    return res.redirect("/admin/dashboard");
  } catch (error) {
    const q = (req.query.q || "").trim();

if (isDuplicateEmailError(error)) {
  const users = await userModel.find({}).sort({ username: -1 });
  return res.render("admin/dashboard", {
    users,
    q,
    message: "Email already exists"
  });
}


    console.log(error);
    return res.status(500).send("add user failed");
  }
};

const logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) console.log(err);
    res.clearCookie("connect.sid");
    return res.redirect("/admin/login");
  });
};

module.exports = {
  loadLogin,
  login,
  loadDashboard,
  editUser,
  deleteUser,
  addUser,
  logout
};
