// src/middlewares/validate.js — Week 12
// schema-аар req.body / req.query / req.params-ийг шалгаад, зөв бол req.valid-д хадгална
export const validate = (schema, source = "body") =>
  (req, res, next) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      const issue = result.error.issues[0];
      return res.status(400).json({
        message: issue.message,
        field: issue.path.join("."),
      });
    }
    req.valid = { ...req.valid, [source]: result.data };
    next();
  };
