// ====== LOGIN ======
function login() {
  const pass = document.getElementById("adminPass").value;
  if (pass === "1234") {
    document.getElementById("loginSection").style.display = "none";
    document.getElementById("mainSection").style.display = "block";
  } else alert("गलत पासवर्ड!");
}

// ====== HANDLE LOGO UPLOAD (store dataURL in localStorage) ======
const logoInput = document.getElementById("logoInput");
if (logoInput) {
  logoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function(ev) {
      try {
        localStorage.setItem("schoolLogoData", ev.target.result);
        alert("लोगो सेव हो गया ✅ (Reload कर के देखो)");
      } catch (err) {
        console.error(err);
        alert("लोगो सेव नहीं हो पाया — फ़ाइल छोटी रखकर दोबारा कोशिश करो");
      }
    };
    reader.readAsDataURL(file);
  });
}

// Remove logo
function removeLogo() {
  localStorage.removeItem("schoolLogoData");
  alert("लोगो हट गया ✅");
}

// Helper to get logo (data URL) or default
function getLogoDataURL() {
  const stored = localStorage.getItem("schoolLogoData");
  if (stored) return stored;
  // default logo (hosted) — तुम इसे बदल सकते हो
  return "https://i.ibb.co/0V7dG7s/book-logo.png";
}

// ====== SAVE DATA ======
function saveData() {
  let name = sName.value, sclass = sClass.value, subject = sSubject.value,
      month = sMonth.value, mobile = sMobile.value,
      total = totalFee.value, paid = paidFee.value, due = dueDate.value;

  if (!name || !total || !paid) return alert("कृपया सभी जरूरी जानकारी भरें!");

  let data = JSON.parse(localStorage.getItem("students")) || [];
  let rec = { id: Date.now(), name, sclass, subject, month, mobile,
              total, paid, due, remaining: total - paid };
  data.push(rec);
  localStorage.setItem("students", JSON.stringify(data));
  uploadToFirebase(rec);
  alert("डेटा सेव हो गया ✅");
  clearForm();
}
function clearForm(){ ["sName","sClass","sSubject","sMonth","sMobile",
"totalFee","paidFee","dueDate"].forEach(id=>document.getElementById(id).value=""); }

// ====== VIEW RECORDS ======
function viewRecords(){
  mainSection.style.display="none"; recordsSection.style.display="block";
  let data=JSON.parse(localStorage.getItem("students"))||[];
  let div=records; div.innerHTML="";
  data.forEach(r=>{
    div.innerHTML+=`
    <div>
      <strong>${r.name}</strong> (${r.sclass})<br>
      Subject: ${r.subject || "-"} | Month: ${r.month || "-"}<br>
      Total: ₹${r.total} | Paid: ₹${r.paid} | Remaining: ₹${r.remaining}<br>
      Due: ${r.due || "-"}<br>
      <button onclick="sendReminder('${r.name}', ${r.remaining}, '${r.due}')">Send Reminder</button>
    </div>`;
  });
}
function backToForm(){ mainSection.style.display="block"; recordsSection.style.display="none"; }

// ====== FIREBASE ======
function uploadToFirebase(r){ if(!window.firebase)return;
  firebase.database().ref("students/"+r.id).set(r);
}

// ====== REMINDER SYSTEM ======
function sendReminder(name, amount, due) {
  const msg = `प्रिय ${name}, आपकी फीस ₹${amount} बाकी है। कृपया ${due} तक जमा करें।`;
  alert("Reminder Sent: " + msg);

  fetch(`https://api.demo-notify.com/send?msg=${encodeURIComponent(msg)}`)
    .then(res => console.log("Reminder sent"))
    .catch(err => console.error(err));
}

// ====== INVOICE STYLE RECEIPT (logo from localStorage, no cell borders) ======
function downloadReceipt(){
  let name=sName.value, sclass=sClass.value, subject=sSubject.value,
      month=sMonth.value, mobile=sMobile.value,
      total=totalFee.value, paid=paidFee.value, due=dueDate.value,
      remaining=total-paid;

  if(!name||!total||!paid) return alert("कृपया पहले जानकारी भरें!");

  let today=new Date().toLocaleDateString("hi-IN");
  const logoData = getLogoDataURL();

  let html=`<!DOCTYPE html><html><head><meta charset='UTF-8'>
  <title>${name} की रसीद</title>
  <style>
    @media print {
      button.print-hide { display: none; }
    }
    body{font-family:"Noto Sans Devanagari",sans-serif;background:#f5f7fa;padding:30px;}
    .invoice{max-width:750px;margin:auto;background:white;border:3px solid #004aad;
      border-radius:12px;box-shadow:0 0 15px rgba(0,0,0,.08);padding:20px 30px;color:#222;}
    .header{display:flex;align-items:center;justify-content:space-between;}
    .logo-box{flex:0 0 100px;}
    .logo-box img{width:90px;height:90px;object-fit:contain;border-radius:8px;}
    .header-text{text-align:center;flex:1;margin-left:10px;}
    .header-text h1{margin:0;font-size:20px;color:#004aad;}
    .header-text p{margin:2px 0;color:#555;font-size:13px;}
    hr{border:none;border-top:1px solid #eee;margin:16px 0;}
    .info{display:flex;justify-content:space-between;gap:20px;flex-wrap:wrap;}
    .info .left, .info .right{flex:1;min-width:200px;}
    .info p{margin:6px 0;font-size:15px;color:#333;}
    table{width:100%;margin-top:12px;border-collapse:collapse;}
    td{padding:10px 6px;font-size:15px;color:#333;vertical-align:top;border-bottom:none;}
    .label{color:#555;width:35%;}
    .value{font-weight:600;}
    .amount-box{background:#eaf2ff;padding:10px;border-radius:8px;margin-top:12px;font-weight:700;}
    .footer{text-align:center;margin-top:18px;font-weight:bold;color:#0078ff;}
    .print-btn{margin-top:18px;text-align:center;}
    .print-btn button{padding:10px 20px;background:#0078ff;color:#fff;border:none;border-radius:8px;font-weight:700;}
  </style></head><body>
  <div class='invoice'>
    <div class='header'>
      <div class='logo-box'><img src='${logoData}' alt='Logo'></div>
      <div class='header-text'>
        <h1>Sona Classes Center</h1>
        <p>कोचिंग फीस रसीद / Coaching Fee Receipt</p>
        <p style="font-size:13px;color:#666;margin-top:6px;">दिनांक: ${today}</p>
      </div>
      <div style="width:100px"></div>
    </div>
    <hr>
    <div class='info'>
      <div class='left'>
        <p><span class='label'>छात्र का नाम:</span> <span class='value'>${name}</span></p>
        <p><span class='label'>कक्षा:</span> <span class='value'>${sclass}</span></p>
        <p><span class='label'>विषय:</span> <span class='value'>${subject || "-"}</span></p>
      </div>
      <div class='right'>
        <p><span class='label'>माह:</span> <span class='value'>${month || "-"}</span></p>
        <p><span class='label'>मोबाइल:</span> <span class='value'>${mobile || "-"}</span></p>
        <p><span class='label'>अंतिम तिथि:</span> <span class='value'>${due || "-"}</span></p>
      </div>
    </div>

    <table>
      <tr><td class='label'>कुल फीस</td><td class='value'>₹${total}</td></tr>
      <tr><td class='label'>भरी गई फीस</td><td class='value'>₹${paid}</td></tr>
      <tr class='amount-box'><td class='label'>बाकी राशि</td><td class='value'>₹${remaining}</td></tr>
    </table>

    <div class='footer'>🙏 धन्यवाद — Sona Classes</div>

    <div class='print-btn'>
      <button class='print-hide' onclick='window.print()'>🖨️ Print / Save as PDF</button>
    </div>
  </div></body></html>`;

  let win=window.open("","_blank");
  win.document.write(html); win.document.close();
  alert("✅ रसीद तैयार — नई विंडो में Print दबाकर PDF सेव करें।");
}