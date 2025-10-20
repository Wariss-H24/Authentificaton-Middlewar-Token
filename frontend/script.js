const baseURL = "http://localhost:5000/api/auth";

// Enregistrement
const registerForm = document.getElementById("registerForm");
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await fetch(`${baseURL}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: namee.value,
        email: email.value,
        password: password.value,
      }),
    });
    const data = await res.json();
    alert(data.message);
  });
}

// Connexion
const loginForm = document.getElementById("loginForm");
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await fetch(`${baseURL}/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
      }),
    });
    const data = await res.json();
    alert(data.message);
    if (data.token) localStorage.setItem("token", data.token);
  });
}