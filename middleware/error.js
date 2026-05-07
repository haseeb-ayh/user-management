const errorHandling = (err,req,res,next) => {
    console.log(err.message);

    res.status(err.status) || 500
.json ({
    success: false,
    message: err.message || "server error"
})    
}

module.exports = {
    errorHandling
}