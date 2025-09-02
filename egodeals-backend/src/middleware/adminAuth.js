import jwt from "jsonwebtoken";

export default function authenticateAdminToken(req, res, next) {
  const token = req.cookies.adminToken;
  console.log(
    "Using token from:",
    req.cookies.adminToken ? "adminToken" : "token"
  );
  if (!token) {
    return res.sendStatus(401);
  }

  console.log("JWT SECRET : ", process.env.JWT_SECRET);
  console.log("TOKEN", token);

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) {
      console.log(err);
      if (err.name === "TokenExpiredError") {
        return res.status(401).json({ error: "Token expired" });
      }
      return res.sendStatus(403);
    }
    req.user = user;
    console.log(user);
    next();
  });
}
