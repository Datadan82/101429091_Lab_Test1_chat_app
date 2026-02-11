const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static("views"));

/* ---------- Mongo ---------- */
mongoose.connect("mongodb://127.0.0.1:27017/chat_app_labtest1")
  .then(()=>console.log("Mongo connected"))
  .catch(e=>console.log("Mongo error", e.message));

/* ---------- Schemas (match lab spec) ---------- */
const User = mongoose.model("User", new mongoose.Schema({
  username: { type:String, unique:true, required:true },
  firstname: { type:String, required:true },
  lastname: { type:String, required:true },
  password: { type:String, required:true },
  createdon: { type:Date, default:Date.now }
}));

const GroupMessage = mongoose.model("GroupMessage", new mongoose.Schema({
  from_user: { type:String, required:true },
  room: { type:String, required:true },
  message: { type:String, required:true },
  date_sent: { type:Date, default:Date.now }
}));

const PrivateMessage = mongoose.model("PrivateMessage", new mongoose.Schema({
  from_user: { type:String, required:true },
  to_user: { type:String, required:true },
  message: { type:String, required:true },
  date_sent: { type:Date, default:Date.now }
}));

/* ---------- SIGNUP ---------- */
app.post("/api/signup", async (req,res)=>{
  try{
    const { username, firstname, lastname, password } = req.body;
    if(!username || !firstname || !lastname || !password)
      return res.status(400).send("missing");

    const hash = await bcrypt.hash(password, 10);
    await User.create({ username, firstname, lastname, password: hash });
    res.send("ok");
  }catch(e){
    res.status(400).send("exists_or_error");
  }
});

/* ---------- LOGIN ---------- */
app.post("/api/login", async (req,res)=>{
  const { username, password } = req.body;
  const u = await User.findOne({ username });
  if(!u) return res.status(401).send("bad");

  const ok = await bcrypt.compare(password, u.password);
  if(!ok) return res.status(401).send("bad");

  res.send("ok");
});

/* ---------- DEBUG ROUTES (for checking Mongo data) ---------- */

app.get("/api/debug/users", async (req,res)=>{
  const users = await User.find().select("username firstname lastname createdon");
  res.json(users);
});

app.get("/api/debug/groupmessages", async (req,res)=>{
  const msgs = await GroupMessage.find()
    .sort({ date_sent:-1 })
    .limit(50);
  res.json(msgs);
});

app.get("/api/debug/privatemessages", async (req,res)=>{
  const msgs = await PrivateMessage.find()
    .sort({ date_sent:-1 })
    .limit(50);
  res.json(msgs);
});

/* ---------- SOCKET.IO ---------- */

io.on("connection", (socket)=>{

  socket.on("join_room", async ({ room, username })=>{
    socket.join(room);
    socket.data.room = room;
    socket.data.username = username;

    // load history (allowed by spec: retrieval)
    const hist = await GroupMessage.find({ room })
      .sort({ date_sent:1 })
      .limit(50);

    socket.emit("room_history", hist);
  });

  socket.on("leave_room", ({ room })=>{
    socket.leave(room);
    socket.data.room = null;
  });

  socket.on("typing", ({ room, username })=>{
    socket.to(room).emit("typing", { username });
  });

  socket.on("send_group_message", async ({ room, from_user, message })=>{
    if(!room || !from_user || !message) return;

    const saved = await GroupMessage.create({
      room,
      from_user,
      message
    });

    io.to(room).emit("group_message", saved);
  });

  socket.on("send_private_message", async ({ from_user, to_user, message })=>{
    if(!from_user || !to_user || !message) return;

    const saved = await PrivateMessage.create({
      from_user,
      to_user,
      message
    });

    io.emit("private_message", saved);
  });

});

/* ---------- START ---------- */

server.listen(3000, ()=>{
  console.log("Server running at http://localhost:3000");
});
