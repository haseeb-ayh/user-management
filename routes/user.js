const express = require("express")
const router = express.Router()
const userController = require("../controller/userController")
const auth = require("../middleware/auth")


router.get("/login", auth.blockLoggedUsers, userController.loadlogin);
router.post("/login",userController.login)
router.get("/register", auth.isLogin,userController.loadregister);
router.post("/register", userController.registerUser);
router.get("/home",auth.authUser,userController.loadhome)
router.post("/logout",auth.authUser,userController.logout)

module.exports =router