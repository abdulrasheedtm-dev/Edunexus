const errorhandler = (err, req, res, next) => {
  console.log("Error Occured");
  console.error(err.stack);
  const status = err.statusCode || 500;
  const responsepayload = {
    error: true,
    message: err.message || "Something went wrong",
  };
  if (err.error && err.error.length > 0) {
    responsepayload.details = err.error;
  }
  res.status(status).json(responsepayload);
};
module.exports = errorhandler;
