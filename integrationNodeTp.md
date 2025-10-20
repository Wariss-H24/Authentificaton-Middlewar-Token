Parfait 👌
Je vais te générer **un projet complet Node.js + MongoDB + Front minimaliste (HTML/Fetch)** avec **inscription et connexion**, exactement comme un projet fil rouge d’intégration.

---

## 🌱 Structure du projet

```
mongo-node-auth/
│
├── backend/
│   ├── server.js
│   ├── .env
│   ├── package.json
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   └── User.js
│   ├── routes/
│   │   └── authRoutes.js
│   └── controllers/
│       └── authController.js
│
└── frontend/
    ├── index.html
    ├── register.html
    ├── login.html
    └── script.js
```

---

## 🧩 Étape 1 — Initialisation du backend

### **1️⃣ Installation**

```bash
mkdir mongo-node-auth
cd mongo-node-auth
mkdir backend frontend
cd backend
npm init -y
npm install express mongoose bcryptjs dotenv cors jsonwebtoken
```
## 🧩 `npm install express mongoose bcryptjs dotenv cors jsonwebtoken`

Cette commande installe **toutes les dépendances nécessaires** à ton projet Node.js :

| Package          | Rôle                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **express**      | Framework minimaliste pour créer un **serveur web** et gérer les routes (`app.get`, `app.post`, etc.).                                                        |
| **mongoose**     | Librairie pour **interagir avec MongoDB** facilement (définition de modèles, validation, requêtes CRUD).                                                      |
| **bcryptjs**     | Librairie pour **chiffrer les mots de passe** avant de les enregistrer dans la base. (⚠️ jamais stocker un mot de passe en clair !)                           |
| **dotenv**       | Permet de **charger les variables d’environnement** depuis un fichier `.env` (ex : `MONGO_URI`, `JWT_SECRET`), utile pour ne pas exposer les infos sensibles. |
| **cors**         | Middleware Express qui **autorise les requêtes provenant d’autres origines** (ex : ton frontend en localhost:3000 accédant à ton backend en localhost:5000).  |
| **jsonwebtoken** | Sert à **créer et vérifier les tokens JWT** pour l’authentification (quand un utilisateur se connecte).                                                       |

---
---

## 🧩 Étape 2 — Connexion à MongoDB

### **backend/config/db.js**

```js
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ MongoDB connecté");
  } catch (error) {
    console.error("Erreur de connexion MongoDB:", error.message);
    process.exit(1);
  }
};

export default connectDB;
```

---

## 🧩 Étape 3 — Modèle utilisateur

### **backend/models/User.js**

```js
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

// Hash du mot de passe avant sauvegarde
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
```

---
## 🧩 Le modèle `User.js` (Mongoose + bcryptjs)

Ce fichier définit la **structure d’un utilisateur** et son comportement avant d’être enregistré dans MongoDB.

### 🧠 a. Le schéma utilisateur

```js
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});
```

* **`mongoose.Schema`** → définit la structure du document dans MongoDB.
* Chaque champ a :

  * `type` → le type attendu (ici String),
  * `required` → obligatoire ou non,
  * `unique` → pas de doublon possible (ici pour l’email).

➡️ Cela correspond à une **table** en SQL, mais ici c’est une **collection** de documents JSON.

---

### 🔒 b. Le hook `pre("save")`

```js
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next(); // évite le re-hash si pas modifié
  const salt = await bcrypt.genSalt(10); // crée un "sel" aléatoire
  this.password = await bcrypt.hash(this.password, salt); // remplace le mot de passe par sa version chiffrée
  next(); // passe à la suite
});
```

🧩 Fonctionnement :

* Avant d’enregistrer (`save()`), Mongoose **intercepte** la requête.
* Il vérifie si le mot de passe a été modifié.
* Il **crée un "sel"** (suite aléatoire de caractères) pour renforcer le hash.
* Il **chiffre le mot de passe** avec `bcrypt.hash()` → ce qui rend impossible de retrouver le mot de passe d’origine.
* Il enregistre ensuite le document dans MongoDB avec ce mot de passe haché.

💡 Ainsi, même si un pirate accède à ta BDD, il ne pourra **pas lire les mots de passe**.

---

### 🔐 c. La méthode `comparePassword`

```js
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};
```

* Lors de la connexion, on reçoit un mot de passe saisi (`enteredPassword`).
* On le **compare** au mot de passe chiffré stocké dans la base via `bcrypt.compare()`.
* Si ça correspond → l’utilisateur est authentifié ✅.

---

### 🧩 d. Export du modèle

```js
export default mongoose.model("User", userSchema);
```

* `mongoose.model("User", userSchema)` crée un **modèle Mongoose** basé sur ce schéma.
* Ce modèle correspond à la **collection “users”** dans MongoDB (Mongoose ajoute un “s” automatiquement au nom).

---

## 🧩 Étape 4 — Contrôleur Auth

### **backend/controllers/authController.js**

```js
import User from "../models/User.js";
import jwt from "jsonwebtoken";

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exist = await User.findOne({ email });
    if (exist) return res.status(400).json({ message: "Utilisateur déjà existant" });

    const user = await User.create({ name, email, password });
    res.status(201).json({ message: "Inscription réussie", user });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "Utilisateur non trouvé" });

    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(400).json({ message: "Mot de passe incorrect" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "1h" });
    res.json({ message: "Connexion réussie", token });
  } catch (err) {
    res.status(500).json({ message: "Erreur serveur", error: err.message });
  }
};
```

---

## 🧩 Étape 5 — Routes

### **backend/routes/authRoutes.js**

```js
import express from "express";
import { register, login } from "../controllers/authController.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);

export default router;
```

---

## 🧩 Étape 6 — Serveur principal

### **backend/server.js**

```js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);

const PORT = process.env.PORT || 5000;

// Connexion à MongoDB
connectDB();

app.listen(PORT, () => console.log(`🚀 Serveur lancé sur le port ${PORT}`));
```

---

### **backend/.env**

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/mongoAuthApp
JWT_SECRET=superSecretKey
```

---

## 🧩 Étape 7 — Frontend simple

### **frontend/index.html**

```html
<!DOCTYPE html>
<html lang="fr">
  <head>
    <meta charset="UTF-8" />
    <title>Accueil</title>
  </head>
  <body>
    <h1>Bienvenue sur l'application MongoDB + Node</h1>
    <a href="register.html">Inscription</a> |
    <a href="login.html">Connexion</a>
  </body>
</html>
```

---

### **frontend/register.html**

```html
<h2>Inscription</h2>
<form id="registerForm">
  <input type="text" id="name" placeholder="Nom" required />
  <input type="email" id="email" placeholder="Email" required />
  <input type="password" id="password" placeholder="Mot de passe" required />
  <button type="submit">S'inscrire</button>
</form>

<script src="script.js"></script>
```

---

### **frontend/login.html**

```html
<h2>Connexion</h2>
<form id="loginForm">
  <input type="email" id="email" placeholder="Email" required />
  <input type="password" id="password" placeholder="Mot de passe" required />
  <button type="submit">Se connecter</button>
</form>

<script src="script.js"></script>
```

---

### **frontend/script.js**

```js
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
        name: name.value,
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
```

---

## 🚀 Étape 8 — Lancer le projet

1️⃣ Lancer MongoDB :

```bash
mongod
```

2️⃣ Démarrer le backend :

```bash
cd backend
node server.js
```

3️⃣ Ouvrir les pages `register.html` et `login.html` dans ton navigateur.
Tu pourras t’inscrire puis te connecter (le token est stocké en local).

---
## 🧩 Pourquoi la base de données se crée automatiquement ?

Excellent réflexe de curiosité 👏

👉 En MongoDB, **tu n’as pas besoin de créer une base ou une collection à la main**.

### Voici ce qui se passe :

1. Dans ton fichier `.env`, tu as :

   ```
   MONGO_URI=mongodb://localhost:27017/mongoAuthApp
   ```

2. Mongoose se connecte avec :

   ```js
   mongoose.connect(process.env.MONGO_URI);
   ```

   * Si **`mongoAuthApp`** n’existe pas encore, MongoDB la crée automatiquement **au moment où tu insères le premier document**.

3. Ensuite, quand tu fais :

   ```js
   await User.create({ name, email, password });
   ```

   * MongoDB crée :

     * la base `mongoAuthApp` (si absente),
     * la collection `users` (si absente),
     * et y insère ton premier document.

💬 En résumé :

> MongoDB est **"schema-less" et auto-créatrice** : tant que tu fais une insertion, la base et la collection sont générées automatiquement.
