const express = require("express")
const router = express.Router()
const adminController = require("../controller/adminController")
const  authAdmin  = require("../middleware/adminAuth")

router.get("/login",authAdmin.blockLoggedUsers,adminController.loadLogin)
router.post("/login",adminController.login)
router.get("/dashboard",authAdmin.checksession,adminController.loadDashboard)
router.post("/edit-user",authAdmin.checksession,adminController.editUser)
router.post("/delete-user/:id",authAdmin.checksession,adminController.deleteUser)
router.post("/add-user",authAdmin.checksession,adminController.addUser)
router.get("/logout",authAdmin.checksession,adminController.logout)



module.exports =router