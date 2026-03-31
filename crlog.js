// =============================
// LOGIN AUTH FUNCTION (WORKS WITH CURRENT HTML)
// =============================
async function crAuth(e) {

  // -------------------------------------
  // Prevent default form submission
  // -------------------------------------
  if(!e) e = window.event;            // fallback if event is undefined
  if(e.preventDefault) e.preventDefault();
  else e.returnValue = false;         // for older browsers

  // -------------------------------------
  // DOM OBJECTS
  // -------------------------------------
  const emailInput = document.getElementById("email");
  const passwordInput = document.getElementById("password");
  const errorMsg = document.getElementById("errorMsg");

  const email = emailInput.value.trim();
  const uniqueID = passwordInput.value.trim();

  // Hide error by default
  errorMsg.style.display = "none";

  // -------------------------------------
  // GOOGLE SHEETS CSV URL
  // -------------------------------------
  const sheetURL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR0yi16jYSxGy7u6WTwhHAvzzwh2tnaR_HL6uZYoiw-wvfvMEFk1xgItd2lE3H6NQ/pub?gid=626539236&single=true&output=csv";

  try {
    // Fetch the CSV
    const response = await fetch(sheetURL);
    const csvText = await response.text();

    // Convert CSV into rows
    const rows = csvText.trim().split("\n").map(row => row.split(","));

    // Extract headers
    const headers = rows.shift().map(h => h.trim());

    // Convert to array of objects
    const users = rows.map(row => {
      let obj = {};
      headers.forEach((h, i) => obj[h] = row[i].trim());
      return obj;
    });

    // Verify credentials
    const user = users.find(u => u.Email === email && u.UniqueID === uniqueID);

    if(user){
      // -----------------------------
      // CREATE SESSION COOKIE
      // -----------------------------
      document.cookie = `crUser=${uniqueID}; path=/; max-age=86400`; // 24 hours

      // Redirect to dashboard
      window.location.href = "/crindex.html";
    } else {
      // Show error
      errorMsg.style.display = "block";
      errorMsg.textContent = "Invalid email or Unique ID.";
    }

  } catch(err){
    console.error(err);
    errorMsg.style.display = "block";
    errorMsg.textContent = "Login service temporarily unavailable";
  }
}