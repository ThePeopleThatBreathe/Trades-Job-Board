import express from "express";
import mysql from "mysql2";
import dotenv from "dotenv";
dotenv.config();
import session from "express-session";

const pool = mysql
  .createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
  })
  .promise();

// Create an instance of an express application
const app = express();

// Define a port number for our server to listen on
const PORT = 3004;

// Session Middleware
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 1000 * 60 * 60 },
  }),
);

// Enable static file serving
app.use(express.static("public"));

// set view engine to ejs
app.set("view engine", "ejs");

// Add "middleware" to allow the app to parse form data and JSON
// Access the data through req.body
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Only lets through users with the given role
function requireRole(role) {
  return (req, res, next) => {
    if (req.session.userType === role) {
      return next();
    }
    res.redirect("/");
  };
}

// Function to render the homepage for the login function
async function renderHome(req, res, extra = {}) {
  const [jobs] = await pool.query(
    "SELECT * FROM job_listings ORDER BY `timestamp` DESC, id DESC",
  );
  res.render("home", {
    jobs,
    userType: req.session.userType,
    showLogin: false,
    loginError: null,
    loginUsername: "",
    ...extra,
  });
}

// Define a default route ("/")
app.get("/", async (req, res) => {
  try {
    await renderHome(req, res);
  } catch (err) {
    console.log("Database Error: " + err);
    res.status(500).send("Database Error occurred");
  }
});

// Login route (called by the login modal)
app.post("/login", async (req, res) => {
  const username = (req.body.username || "").trim();
  const password = req.body.password || "";

  const fail = async (status, message) => {
    try {
      res.status(status);
      await renderHome(req, res, {
        showLogin: true,
        loginError: message,
        loginUsername: username,
      });
    } catch (err) {
      res.status(500).send("Database Error occurred");
    }
  };

  if (!username || !password) {
    return fail(400, "Please enter a username and password.");
  }

  if (
    username.toLocaleLowerCase() === process.env.ADMIN_USER.toLocaleLowerCase() &&
    password === process.env.ADMIN_PASSWORD
  ) {
    req.session.userType = "admin";
    return res.redirect("/");
  }

  fail(401, "Check username or password.");
});

// Define a route to logout`
app.post("/logout", (req, res) => {
  req.session.destroy(() => {
    res.clearCookie("connect.sid");
    res.redirect("/");
  });
});

// Define a route to add a job (admins only)
app.get("/add-job", requireRole("admin"), (req, res) => {
  res.render("add-job");
});

// Define a route to submit form data and show confirmation page (admins only)
app.post("/submit-job", requireRole("admin"), async (req, res) => {
  const job = req.body;

  job.internship = req.body.internship == "true" ? true : false;

  try {
    // Prepare statement
    const sql = `
    INSERT INTO job_listings (
      job_title, company_name, trade_area, location, internship, working_hours, 
      post_date, expiration_date, application_url, description
    ) 
    VALUES(
      ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
    )`;

    // Create an array of parameters from job data
    const params = [
      job["job-title"],
      job["company-name"],
      job["trade-area"],
      job["location"],
      job["internship"],
      job["working-hours"],
      job["post-date"] || new Date(),
      job["expiration-date"],
      job["application-url"],
      job["description"],
    ];

    // Execute query
    const [result] = await pool.execute(sql, params);
    const [[saved]] = await pool.execute(
      "SELECT * FROM job_listings WHERE id = ?",
      [result.insertId],
    );

    // Render job
    res.render("confirm", { job: saved });
  } catch (err) {
    console.log("Inserting into db has caused an error: ", err);
    res
      .status(500)
      .send("Sorry. An error has occured. Please try again or try later");
  }
});

// Start the server on the designated port
app.listen(PORT, () => {
  console.log(`Server is running at 
        http://localhost:${PORT}`);
});
