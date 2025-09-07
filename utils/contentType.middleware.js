// Enforce proper Content‑Type for unsafe HTTP methods. Allows JSON only.
const contentTypeGuard = () => (req, res, next) => {
  const unsafe = ["POST", "PUT", "PATCH", "DELETE"];
  if (!unsafe.includes(req.method)) return next();

  const ct = req.headers["content-type"] || "";
  if (!ct.includes("application/json")) {
    return res
      .type("application/json")
      .status(415)
      .json({
        error: true,
        message: "Unsupported Media Type: use application/json",
      });
  }
  return next();
};

export default contentTypeGuard;
