import { auth, db } from "../shared/config.js";
import { signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.href = "./dashboard.html";
  }
});

const form = document.getElementById("login-form");
const errBox = document.getElementById("login-error");
const submitBtn = document.getElementById("login-submit-btn");

form.onsubmit = async (e) => {
  e.preventDefault();
  errBox.classList.add("hidden");
  submitBtn.disabled = true;
  submitBtn.textContent = "جاري التحقق...";

  const rawInput = document.getElementById("login-phone").value.trim();
  const password = document.getElementById("login-pass").value.trim();

  const candidates = new Set();

  if (rawInput.includes("@")) {
    candidates.add(rawInput);
  } else {
    const cleanPhone = rawInput.replace(/\D/g, "");
    try {
      const authSnap = await getDoc(doc(db, "settings", "admin_auth"));
      if (authSnap.exists()) {
        const data = authSnap.data();
        if (data.phone === cleanPhone && data.email) {
          candidates.add(data.email);
        }
      }
    } catch {
    }

    candidates.add(`${cleanPhone}@alkhalat.com`);
    candidates.add(`${cleanPhone}@alkhalat-juice.com`);
    candidates.add(`${cleanPhone}@alkhalat-menu.com`);
    candidates.add(`${cleanPhone}@alkhalatx.com`);
    candidates.add(`${cleanPhone}@alkhalat.app`);
    candidates.add(`${cleanPhone}@gmail.com`);
  }

  let loggedIn = false;
  for (const email of candidates) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      loggedIn = true;
      break;
    } catch {
    }
  }

  if (loggedIn) {
    window.location.href = "./dashboard.html";
  } else {
    errBox.textContent = "رقم الموبايل أو كلمة المرور غير صحيحة";
    errBox.classList.remove("hidden");
    submitBtn.disabled = false;
    submitBtn.textContent = "دخول إلى لوحة التحكم";
  }
};