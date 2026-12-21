const ApiError = require("../utils/ApiError");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
function validateObjectId(req, res, next) {
  const { id } = req.params;

  if (!OBJECT_ID_REGEX.test(id)) {
    return next(new ApiError(400, `invalid: ${id}`));
  }
  next();


}

module.exports= validateObjectId
