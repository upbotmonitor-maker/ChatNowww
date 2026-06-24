const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http);
const path = require('path');
const { initializeApp } = require('firebase/app');
const { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword } = require('firebase/auth');
const { getFirestore, collection, addDoc, serverTimestamp } = require('firebase/firestore');

// 1. SENİN FİREBASE BİLGİLERİN 🚀
const firebaseConfig = {
  apiKey: "AIzaSyBeDrTigfSX__WET_iwHtGoyvtKA71aAsY",
  authDomain: "chatnow-f835f.firebaseapp.com",
  projectId: "chatnow-f835f",
  storageBucket: "chatnow-f835f.firebasestorage.app",
  messagingSenderId: "111773282949",
  appId: "1:111773282949:web:48e0f0d638f8d0ac39afec",
  measurementId: "G-7YSWNH4PR8"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(firebaseApp);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// 2. FIREBASE İLE KAYIT OLMA (REGISTER) ENDPOINT'I
app.post('/api/register', async (req, res) => {
  const { email, password } = req.body;
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    console.log(`Yeni kullanıcı Firebase'e kayıt oldu: ${email}`);
    res.json({ success: true, message: "Kayıt başarılı!" });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// 3. FIREBASE İLE GİRİŞ YAPMA (LOGIN) ENDPOINT'I
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    res.json({ success: true, message: "Giriş başarılı!", email });
  } catch (error) {
    res.status(400).json({ success: false, message: "Hatalı e-posta veya şifre!" });
  }
});

// 4. SOCKET.IO İLE CANLI MESAJLAŞMA VE FIRESTORE'A KAYDETME
io.on('connection', (socket) => {
  console.log('Bir kullanıcı canlı sohbete bağlandı 🟢');

  socket.on('chat message', async (data) => {
    try {
      // Mesajı Firebase Firestore veritabanına kalıcı olarak kaydediyoruz!
      await addDoc(collection(db, "messages"), {
        sender: data.sender,
        message: data.message,
        timestamp: serverTimestamp()
      });

      // Mesajı o an sitede olan herkese canlı olarak fırlatıyoruz
      io.emit('chat message', data);
    } catch (e) {
      console.error("Mesaj kaydedilirken hata oluştu: ", e);
    }
  });
});

http.listen(3000, () => {
  console.log('Sunucu 3000 portunda ve Firebase entegrasyonuyla canavar gibi çalışıyor... 🚀');
});
