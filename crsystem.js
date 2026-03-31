const SHEET_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR0yi16jYSxGy7u6WTwhHAvzzwh2tnaR_HL6uZYoiw-wvfvMEFk1xgItd2lE3H6NQ/pub?gid=626539236&single=true&output=csv";

// 🔹 Get cookie
function getCookie(name) {
    const cookies = document.cookie.split("; ");
    for (let c of cookies) {
        let [key, value] = c.split("=");
        if (key === name) return value;
    }
    return null;
}

// 🔹 Parse CSV safely
function parseCSV(text) {
    const rows = text.trim().split("\n");
    const headers = rows[0].split(",");

    return rows.slice(1).map(row => {
        const values = row.split(",");
        let obj = {};
        headers.forEach((h, i) => {
            obj[h.trim()] = values[i]?.trim();
        });
        return obj;
    });
}

// 🔹 Format money
function formatMoney(value) {
    if (!value) return "₦0";
    return "₦" + Number(value).toLocaleString();
}


//* Load ordersTable



// 🔥 Load Orders
  
const ORDERS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR0yi16jYSxGy7u6WTwhHAvzzwh2tnaR_HL6uZYoiw-wvfvMEFk1xgItd2lE3H6NQ/pub?gid=272195729&single=true&output=csv";
  
  async function loadOrders() {
  
    const userId = getCookie("crUser");

    try {
        const res = await fetch(ORDERS_URL);
        const text = await res.text();
        const data = parseCSV(text);

        // 🔥 filter only this user
        const userOrders = data.filter(o => o.Marketer_ID === userId);
        
        console.log(userOrders);

        const table = document.getElementById("ordersTable");
        table.innerHTML = "";

        if (userOrders.length === 0) {
            table.innerHTML = `<tr><td colspan="6" style="padding:20px;text-align:center;color:#94a3b8">No orders found</td></tr>`;
            return;
        }

        userOrders.reverse().forEach(o => {

            const statusClass =
                o.Order_Status.toLowerCase() === "delivered" ? "green" : "yellow";

            const row = `
                <tr style="border-bottom:1px solid #e5e7eb">
                    <td style="padding:14px">${o.Order_ID}</td>
                    <td>${o.Product_Name}</td>
                    <td>₦${Number(o.Original_Price).toLocaleString()}</td>
                    <td>${o.Order_Date}</td>
                    <td>
                        <span class="badge ${statusClass}">
                            ${o.Order_Status}
                        </span>
                    </td>
                    <td>₦${Number(o.Commission).toLocaleString()}</td>
                </tr>
            `;

            table.innerHTML += row;
        });

    } catch (err) {
        console.error("Orders error:", err);
        alert("Failed to load orders");
    }
}

//End Orders

//load withdrawalsTable

const WITHDRAWALS_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vR0yi16jYSxGy7u6WTwhHAvzzwh2tnaR_HL6uZYoiw-wvfvMEFk1xgItd2lE3H6NQ/pub?gid=1930627466&single=true&output=csv";

// 🔥 Load Withdrawals
async function loadWithdrawals() {
    const userId = getCookie("crUser");

    try {
        const res = await fetch(WITHDRAWALS_URL);
        const text = await res.text();
        const data = parseCSV(text);

        // 🔥 match logged-in user
        const userWithdrawals = data.filter(w => 
            w.Marketer_ID === userId
        );

        const table = document.getElementById("withdrawalsTable");
        table.innerHTML = "";

        if (userWithdrawals.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="5" style="padding:20px;text-align:center;color:#94a3b8">
                        No withdrawal history
                    </td>
                </tr>`;
            return;
        }

        // 🔥 latest first
        userWithdrawals.reverse().forEach(w => {

            const statusClass =
                w.Status.toLowerCase() === "success"
                    ? "green"
                    : "yellow";

            const row = `
                <tr style="border-bottom:1px solid #e5e7eb">
                    <td style="padding:14px">${w.Date}</td>
                    <td>₦${Number(w.Requested_Amount).toLocaleString()}</td>
                    <td>₦${Number(w.Gateway_Fee).toLocaleString()}</td>
                    <td>₦${Number(w.Net_Payout).toLocaleString()}</td>
                    <td>
                        <span class="badge ${statusClass}">
                            ${w.Status}
                        </span>
                    </td>
                </tr>
            `;

            table.innerHTML += row;
        });

    } catch (err) {
        console.error("Withdrawals error:", err);
        alert("Failed to load withdrawals");
    }
}


//end withdrawals


/* WALLET BALANCE CALCULATOR ALGORITHM
-------- Calculate balance --------
*/

async function calculateWallet() {
    const userId = getCookie("crUser");

    try {
        // 🔹 Fetch Orders
        const ordersRes = await fetch(ORDERS_URL);
        const ordersText = await ordersRes.text();
        const orders = parseCSV(ordersText);

        // 🔹 Fetch Withdrawals
        const wdRes = await fetch(WITHDRAWALS_URL);
        const wdText = await wdRes.text();
        const withdrawals = parseCSV(wdText);

        // 🔥 FILTER USER DATA
        const userOrders = orders.filter(o =>
            o.Marketer_ID === userId && o.Order_Status.toLowerCase() === "delivered"
        );

        const userWithdrawals = withdrawals.filter(w =>
            w.Marketer_ID === userId && w.Status.toLowerCase() === "success"
        );

        // 🔥 SUM COMMISSIONS
        const totalCommission = userOrders.reduce((sum, o) =>
            sum + Number(o.Commission || 0), 0
        );
        
//console.log(totalCommission)

        // 🔥 SUM WITHDRAWALS
        const totalWithdrawn = userWithdrawals.reduce((sum, w) =>
            sum + Number(w.Requested_Amount || 0), 0
        );

        // 🔥 FINAL WALLET
        const wallet = totalCommission - totalWithdrawn;

        // 🔥 UPDATE UI
        document.querySelectorAll(".card p")[3].textContent =
            formatMoney(wallet);
          
       //   console.log(totalWithdrawn);
            
document.querySelectorAll(".card p")[2].textContent = formatMoney(totalWithdrawn);

document.querySelectorAll(".card p")[1].textContent = formatMoney(totalCommission);

    } catch (err) {
        console.error("Wallet calc error:", err);
    }
}

// end Wallet balance


// /// Name Initial function
function getInitials(name) {
  if (!name) return "?";

  return name
    .trim()
    .split(/\s+/) // handles multiple spaces
    .slice(0, 2)  // first two names only
    .map(word => word[0].toUpperCase())
    .join("");
}
//end name initial function

// 🔥 Load dashboard
async function loadDashboard() {
    const userId = getCookie("crUser");

    if (!userId) {
        window.location.href = "index.html";
        return;
    }

    try {
        const res = await fetch(SHEET_URL);
        const text = await res.text();
        const users = parseCSV(text);

        // 🔥 match user (IMPORTANT: your ID is CRMKT0024 style)
        const user = users.find(u => u.UniqueID === userId);

        if (!user) {
            alert("User not found in database");
            return;
        }

        console.log("USER DATA:", user); // 🔍 debug (check console)

        // 🔥 Inject data into UI
        document.getElementById("marketerName").textContent = `Welcome, ${user.Full_Name}`;
        document.getElementById("marketerId").textContent = `ID: ${user.UniqueID}`;

     //   document.getElementById("profileIcon").textContent = user.Full_Name.charAt(0);

        // 🔥 Cards (aligned with your exact order)
        const cards = document.querySelectorAll(".card p");

        cards[0].textContent = user.Total_Sales;
       // cards[1].textContent = formatMoney(user.Total_Commission);
    
const profileIcon = document.getElementById("profileIcon");
    const profileCard = document.getElementById("profileCard");
    
    profileIcon.textContent = getInitials(user.Full_Name);
    
const pcardAppend = document.querySelectorAll("#profileCard small");
pcardAppend[0].innerHTML = "<b>Name:</b> " + user.Full_Name;
pcardAppend[1].innerHTML = "<b>UniqueID:</b> " + user.UniqueID;
pcardAppend[2].innerHTML = "<b>Date Joined:</b> " + user.Date_Joined;

    profileIcon.onclick = () => {
      profileCard.style.display = profileCard.style.display === 'block' ? 'none' : 'block';
    };    
    
    
    
      
      //  cards[3].textContent = formatMoney(user.Wallet_Balance);

//call load order function
await loadOrders();
//call loaf withdrawals function
await loadWithdrawals();
//call Wallet_Balance ALGORITHM
await calculateWallet();


        // 🔥 Status badge
        const status = user.Status.toLowerCase();
        const badge = document.querySelector(".badge");

        badge.textContent = status;
        badge.className = "badge " + (status === "active" ? "green" : "yellow");

    } catch (err) {
        console.error("FETCH ERROR:", err);
        alert("Dashboard failed to load");
    }
}

// 🚀 Run
loadDashboard();

    
    
    /*const marketerSession = { name: "Joseph", id: "CR-MKT-001" };

    document.getElementById("marketerName").textContent = `Welcome, ${marketerSession.name}`;
    document.getElementById("marketerId").textContent = `ID: ${marketerSession.id}`;

    const orders = [
      { id: "ORD-1001", product: "Digital Marketing Course", date: "2026-01-15", status: "Paid", commission: "₦5,000" },
      { id: "ORD-1002", product: "Sales Funnel Kit", date: "2026-01-17", status: "Pending", commission: "₦3,500" },
      { id: "ORD-1003", product: "Affiliate Blueprint", date: "2026-01-18", status: "Paid", commission: "₦7,000" }
    ];

    const table = document.getElementById("ordersTable");
    orders.forEach(o => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${o.id}</td>
        <td>${o.product}</td>
        <td>${o.date}</td>
        <td><span class="badge ${o.status === 'Paid' ? 'green' : 'yellow'}">${o.status}</span></td>
        <td>${o.commission}</td>`;
      table.appendChild(row);
    });
*/
    
    